import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  WorkflowDefinition,
  PipelineStep,
  AgentRole,
  WorkspaceType,
} from '../types';
import { StatusBadge } from './StatusBadge';
import { DeployButtonWithTip } from './WorkflowTipTooltip';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Save,
  Zap,
  Bot,
  UserCheck,
  ShieldAlert,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Layers,
  Sliders,
  X,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  Wand2,
  Move,
  Eye,
  Activity,
  AlertTriangle,
  FileCheck2,
  ArrowRight,
  Unlink,
  Radio,
} from 'lucide-react';

export interface CanvasNode {
  id: string;
  type: 'trigger' | 'ai_agent' | 'human_approval' | 'condition' | 'action' | 'verification';
  title: string;
  subtitle: string;
  role: AgentRole;
  status: 'pending' | 'running' | 'completed' | 'awaiting_approval' | 'failed';
  x: number;
  y: number;
  input?: string;
  output?: string;
  confidenceScore?: number;
  reasoning?: string;
}

export interface CanvasWire {
  id: string;
  fromNodeId: string;
  toNodeId: string;
}

interface WorkflowCanvasBuilderProps {
  workflow?: WorkflowDefinition;
  activeWorkspace: WorkspaceType;
  onSaveWorkflow?: (updatedWf: WorkflowDefinition) => void;
  onSimulateRun?: (wfId: string) => void;
}

const NODE_WIDTH = 250;
const NODE_HEIGHT = 125;

export const WorkflowCanvasBuilder: React.FC<WorkflowCanvasBuilderProps> = ({
  workflow,
  activeWorkspace,
  onSaveWorkflow,
  onSimulateRun,
}) => {
  // Active workflow template name
  const [selectedTemplate, setSelectedTemplate] = useState<string>(
    workflow?.name || 'Customer Support Refund Automation'
  );

  // Simulation playback states
  type SimStatus = 'idle' | 'running' | 'paused' | 'gate_paused' | 'completed';
  const [simStatus, setSimStatus] = useState<SimStatus>('idle');
  const [simStepIndex, setSimStepIndex] = useState<number>(-1);
  const [simSpeed, setSimSpeed] = useState<number>(1); // 0.5x, 1x, 2x

  // Viewport Transform: Zoom & Pan
  const [zoom, setZoom] = useState<number>(0.85);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 40, y: 80 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const startPanRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Node Dragging State
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Interactive Port Wiring State
  const [activePortFrom, setActivePortFrom] = useState<string | null>(null);
  const [mouseCanvasPos, setMouseCanvasPos] = useState<{ x: number; y: number } | null>(null);

  // UI Panels State
  const [isLeftPaletteOpen, setIsLeftPaletteOpen] = useState<boolean>(true);
  const [isRightInspectorOpen, setIsRightInspectorOpen] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showMinimap, setShowMinimap] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Simulation Refs
  const simStatusRef = useRef<SimStatus>('idle');
  const simStepRef = useRef<number>(-1);
  const simSpeedRef = useRef<number>(1);
  const nodesRef = useRef<CanvasNode[]>([]);
  const simTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Build clean layout from Workflow definition
  const buildNodesFromWorkflow = (wf?: WorkflowDefinition): { nodes: CanvasNode[]; wires: CanvasWire[] } => {
    if (!wf || !wf.pipeline || wf.pipeline.length === 0) {
      // Default Support Pipeline layout
      const defaultNodes: CanvasNode[] = [
        {
          id: 'node-1',
          type: 'trigger',
          title: 'Inbound Dispute Webhook',
          subtitle: 'Receives customer ticket & billing payload',
          role: 'analyst',
          status: 'completed',
          x: 60,
          y: 160,
          input: 'Payload: { customerId: "usr_elena_2024", amount: $249.00 }',
          output: 'Validated duplicate charge payload extracted.',
          confidenceScore: 99,
          reasoning: 'Parsed dispute intent: DUPLICATE_BILLING.',
        },
        {
          id: 'node-2',
          type: 'ai_agent',
          title: 'Context Memory Retrieval',
          subtitle: 'Synthesizes tenure, lifetime value & disputes',
          role: 'memory',
          status: 'completed',
          x: 380,
          y: 160,
          input: 'Customer ID: usr_elena_2024',
          output: '24-month VIP enterprise customer. 0 prior disputes.',
          confidenceScore: 98,
          reasoning: 'Loyal enterprise account. Low churn risk profile.',
        },
        {
          id: 'node-3',
          type: 'condition',
          title: 'Fraud & Velocity Sentinel',
          subtitle: 'Evaluates transaction velocity & device risk',
          role: 'fraud_sentinel',
          status: 'completed',
          x: 700,
          y: 160,
          input: 'Velocity check across 30-day window',
          output: 'Anomaly Risk Score: 18 / 100 (LOW). Safe to proceed.',
          confidenceScore: 96,
          reasoning: 'IP address matches billing address. Zero velocity spikes.',
        },
        {
          id: 'node-4',
          type: 'ai_agent',
          title: 'Policy & Guardrail Planner',
          subtitle: 'Calculates DAG path and deterministic limits',
          role: 'planner',
          status: 'completed',
          x: 1020,
          y: 160,
          input: 'Amount: $249.00 USD | Auto-Cap: $100.00 USD',
          output: 'Policy limit exceeded ($249 > $100). Routed to Human Gate.',
          confidenceScore: 95,
          reasoning: 'Release Guardian policy enforces mandatory approval.',
        },
        {
          id: 'node-5',
          type: 'human_approval',
          title: 'Release Guardian Human Gate',
          subtitle: 'Mandatory operator sign-off for amounts > $100',
          role: 'release_guardian',
          status: 'awaiting_approval',
          x: 1340,
          y: 160,
          input: 'Human sign-off required: $249.00 duplicate charge',
          output: 'Awaiting Operations Lead approval in Command Center.',
          confidenceScore: 92,
          reasoning: 'Immutable barrier: zero database mutation without signature.',
        },
        {
          id: 'node-6',
          type: 'action',
          title: 'Stripe Gateway Payout Action',
          subtitle: 'Executes payment reversal API call',
          role: 'executor',
          status: 'pending',
          x: 1660,
          y: 160,
          input: 'Target adapter: Stripe Refund API (Idempotency Key)',
          output: 'Dispatches refund transaction to customer credit card.',
          confidenceScore: 99,
          reasoning: 'Pending verified cryptographic human authorization.',
        },
        {
          id: 'node-7',
          type: 'verification',
          title: 'Verify Invariants & Seal Audit',
          subtitle: 'Asserts ledger reconciliation & SHA-256 seal',
          role: 'tester',
          status: 'pending',
          x: 1980,
          y: 160,
          input: 'Post-execution ledger balance verification',
          output: 'Asserts invariant: Account ledger matches charge reversal.',
          confidenceScore: 100,
          reasoning: 'Generates immutable cryptographic audit certificate.',
        },
      ];
      const defaultWires: CanvasWire[] = [
        { id: 'w1', fromNodeId: 'node-1', toNodeId: 'node-2' },
        { id: 'w2', fromNodeId: 'node-2', toNodeId: 'node-3' },
        { id: 'w3', fromNodeId: 'node-3', toNodeId: 'node-4' },
        { id: 'w4', fromNodeId: 'node-4', toNodeId: 'node-5' },
        { id: 'w5', fromNodeId: 'node-5', toNodeId: 'node-6' },
        { id: 'w6', fromNodeId: 'node-6', toNodeId: 'node-7' },
      ];
      return { nodes: defaultNodes, wires: defaultWires };
    }

    const generatedNodes: CanvasNode[] = wf.pipeline.map((step, index) => {
      let nodeType: CanvasNode['type'] = 'ai_agent';
      if (index === 0) {
        nodeType = 'trigger';
      } else if (
        step.agentRole === 'release_guardian' ||
        step.stepName.toLowerCase().includes('approval') ||
        step.stepName.toLowerCase().includes('signoff') ||
        step.stepName.toLowerCase().includes('gate')
      ) {
        nodeType = 'human_approval';
      } else if (
        step.stepName.toLowerCase().includes('check') ||
        step.stepName.toLowerCase().includes('condition') ||
        step.stepName.toLowerCase().includes('risk')
      ) {
        nodeType = 'condition';
      } else if (step.agentRole === 'tester' || step.stepName.toLowerCase().includes('invariant') || step.stepName.toLowerCase().includes('seal')) {
        nodeType = 'verification';
      } else if (step.agentRole === 'executor' || index === wf.pipeline.length - 1) {
        nodeType = 'action';
      }

      // Linear spaced coordinates (320px interval for clean flowchart layout)
      const x = 60 + index * 320;
      const y = 160;

      return {
        id: `node-${step.id || index + 1}`,
        type: nodeType,
        title: step.stepName,
        subtitle: step.output || `Agent role: ${step.agentName}`,
        role: step.agentRole,
        status: step.status,
        x,
        y,
        input: step.input || `Initial payload parameters for step ${index + 1}`,
        output: step.output || `Computed output from ${step.agentName}`,
        confidenceScore: step.confidenceScore || 92 + (index % 7),
        reasoning: step.reasoning || 'Evaluated against operational policy invariants.',
      };
    });

    const generatedWires: CanvasWire[] = [];
    for (let i = 0; i < generatedNodes.length - 1; i++) {
      generatedWires.push({
        id: `wire-${i + 1}`,
        fromNodeId: generatedNodes[i].id,
        toNodeId: generatedNodes[i + 1].id,
      });
    }

    return { nodes: generatedNodes, wires: generatedWires };
  };

  const initialData = buildNodesFromWorkflow(workflow);
  const [nodes, setNodes] = useState<CanvasNode[]>(initialData.nodes);
  const [wires, setWires] = useState<CanvasWire[]>(initialData.wires);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    initialData.nodes[0]?.id || null
  );

  // Keep nodesRef in sync
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // Keep speedRef in sync
  useEffect(() => {
    simSpeedRef.current = simSpeed;
  }, [simSpeed]);

  // Auto-fit calculation function
  const fitView = useCallback((customNodes?: CanvasNode[]) => {
    const targetNodes = customNodes || nodesRef.current;
    if (!targetNodes || targetNodes.length === 0 || !canvasContainerRef.current) return;

    const rect = canvasContainerRef.current.getBoundingClientRect();
    const containerW = rect.width || 1000;
    const containerH = rect.height || 600;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    targetNodes.forEach((n) => {
      if (n.x < minX) minX = n.x;
      if (n.x + NODE_WIDTH > maxX) maxX = n.x + NODE_WIDTH;
      if (n.y < minY) minY = n.y;
      if (n.y + NODE_HEIGHT > maxY) maxY = n.y + NODE_HEIGHT;
    });

    const graphWidth = Math.max(300, maxX - minX);
    const graphHeight = Math.max(200, maxY - minY);

    // Padding margins
    const paddingX = 80;
    const paddingY = 80;

    const scaleX = (containerW - paddingX * 2) / graphWidth;
    const scaleY = (containerH - paddingY * 2) / graphHeight;

    // Constrain scale between 0.4x and 1.05x
    const targetZoom = Math.min(1.0, Math.max(0.38, Math.min(scaleX, scaleY)));

    const graphCenterX = minX + graphWidth / 2;
    const graphCenterY = minY + graphHeight / 2;

    const targetPanX = containerW / 2 - graphCenterX * targetZoom;
    const targetPanY = containerH / 2 - graphCenterY * targetZoom;

    setZoom(Number(targetZoom.toFixed(2)));
    setPan({ x: Math.round(targetPanX), y: Math.round(targetPanY) });
  }, []);

  // Run initial fitView on mount and whenever workflow changes
  useEffect(() => {
    if (workflow) {
      setSelectedTemplate(workflow.name);
      const data = buildNodesFromWorkflow(workflow);
      setNodes(data.nodes);
      setWires(data.wires);
      setSelectedNodeId(data.nodes[0]?.id || null);
      if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
      setSimStatus('idle');
      simStatusRef.current = 'idle';
      setSimStepIndex(-1);
      simStepRef.current = -1;

      // Small delay to allow container layout calculation
      setTimeout(() => {
        fitView(data.nodes);
      }, 50);
    } else {
      setTimeout(() => {
        fitView(nodes);
      }, 50);
    }
  }, [workflow?.id, fitView]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
    };
  }, []);

  // Template switching handler
  const handleTemplateChange = (templateName: string) => {
    setSelectedTemplate(templateName);
    if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
    setSimStatus('idle');
    simStatusRef.current = 'idle';
    setSimStepIndex(-1);
    simStepRef.current = -1;

    let newNodes: CanvasNode[] = [];
    let newWires: CanvasWire[] = [];

    if (templateName.includes('Support')) {
      const data = buildNodesFromWorkflow();
      newNodes = data.nodes;
      newWires = data.wires;
    } else if (templateName.includes('Finance')) {
      newNodes = [
        {
          id: 'fin-1',
          type: 'trigger',
          title: 'Invoice PDF Ingest',
          subtitle: 'Webhook receives vendor invoice upload',
          role: 'analyst',
          status: 'completed',
          x: 60,
          y: 160,
          input: 'File: invoice_apex_8821.pdf ($4,250.00)',
          output: 'Extracted vendor ID: Apex Cloud, PO #PO-8820',
          confidenceScore: 99,
        },
        {
          id: 'fin-2',
          type: 'ai_agent',
          title: 'ERP PO Line Matching',
          subtitle: 'Cross-checks line items & tax formulas',
          role: 'planner',
          status: 'completed',
          x: 380,
          y: 160,
          input: 'PO #PO-8820 in SAP ERP',
          output: 'Match found. Minor shipping variance +$350 approved in Slack.',
          confidenceScore: 97,
        },
        {
          id: 'fin-3',
          type: 'condition',
          title: 'High-Value Wire Check',
          subtitle: 'Tests against $1,000 disbursement threshold',
          role: 'planner',
          status: 'completed',
          x: 700,
          y: 160,
          input: 'Invoice Total: $4,250.00 (Threshold: $1,000.00)',
          output: 'Exceeds autonomous wire cap. Enforcing Release Guardian.',
          confidenceScore: 99,
        },
        {
          id: 'fin-4',
          type: 'human_approval',
          title: 'Finance Director Signoff',
          subtitle: 'Mandatory authorization for wire releases > $1,000',
          role: 'release_guardian',
          status: 'awaiting_approval',
          x: 1020,
          y: 160,
          input: 'Vendor Wire: Apex Cloud Solutions ($4,250.00)',
          output: 'Awaiting signature from Finance Director.',
          confidenceScore: 94,
        },
        {
          id: 'fin-5',
          type: 'action',
          title: 'Queue Automated Wire',
          subtitle: 'Submits payment batch to JPMorgan Treasury API',
          role: 'executor',
          status: 'pending',
          x: 1340,
          y: 160,
          input: 'ACH Routing: 021000021, Account: ****8912',
          output: 'Queued for morning wire batch.',
          confidenceScore: 99,
        },
        {
          id: 'fin-6',
          type: 'verification',
          title: 'General Ledger Balancing',
          subtitle: 'Asserts AP account reconciliation & audit stamp',
          role: 'tester',
          status: 'pending',
          x: 1660,
          y: 160,
          input: 'ERP General Ledger Post ID: gl_99214',
          output: 'Ledger debits and credits balanced to $0.00 delta.',
          confidenceScore: 100,
        },
      ];
      newWires = [
        { id: 'fw-1', fromNodeId: 'fin-1', toNodeId: 'fin-2' },
        { id: 'fw-2', fromNodeId: 'fin-2', toNodeId: 'fin-3' },
        { id: 'fw-3', fromNodeId: 'fin-3', toNodeId: 'fin-4' },
        { id: 'fw-4', fromNodeId: 'fin-4', toNodeId: 'fin-5' },
        { id: 'fw-5', fromNodeId: 'fin-5', toNodeId: 'fin-6' },
      ];
    } else if (templateName.includes('HR')) {
      newNodes = [
        {
          id: 'hr-1',
          type: 'trigger',
          title: 'Workday HR Event',
          subtitle: 'New employee offer letter accepted',
          role: 'analyst',
          status: 'completed',
          x: 60,
          y: 160,
          input: 'Employee: Sofia Karim, Role: Staff SRE',
          output: 'Offer letter signed. Start date: Monday.',
          confidenceScore: 99,
        },
        {
          id: 'hr-2',
          type: 'ai_agent',
          title: 'SSO Role Provisioner',
          subtitle: 'Calculates required IAM roles and group memberships',
          role: 'planner',
          status: 'completed',
          x: 380,
          y: 160,
          input: 'Department: Infrastructure Engineering',
          output: 'Identified privileged roles: aws:prod:admin, github:org:owner',
          confidenceScore: 98,
        },
        {
          id: 'hr-3',
          type: 'human_approval',
          title: 'Security Officer Signoff',
          subtitle: 'Mandatory for AWS Prod / GitHub Admin privileges',
          role: 'release_guardian',
          status: 'awaiting_approval',
          x: 700,
          y: 160,
          input: 'Elevated production IAM credential request',
          output: 'Awaiting CISO delegate security signoff.',
          confidenceScore: 97,
        },
        {
          id: 'hr-4',
          type: 'action',
          title: 'Dispatch Okta Provisioning',
          subtitle: 'Creates corporate email & SSO credentials',
          role: 'executor',
          status: 'pending',
          x: 1020,
          y: 160,
          input: 'Provisioning payload sent to Okta API',
          output: 'Account created: sofia.karim@enterprise-corp.com',
          confidenceScore: 99,
        },
        {
          id: 'hr-5',
          type: 'verification',
          title: 'SOC2 Access Audit Seal',
          subtitle: 'Asserts MFA enrollment & logs credential digest',
          role: 'tester',
          status: 'pending',
          x: 1340,
          y: 160,
          input: 'Okta MFA Enforcement Policy v2',
          output: 'MFA verified. SOC2 audit trail sealed.',
          confidenceScore: 100,
        },
      ];
      newWires = [
        { id: 'hw-1', fromNodeId: 'hr-1', toNodeId: 'hr-2' },
        { id: 'hw-2', fromNodeId: 'hr-2', toNodeId: 'hr-3' },
        { id: 'hw-3', fromNodeId: 'hr-3', toNodeId: 'hr-4' },
        { id: 'hw-4', fromNodeId: 'hr-4', toNodeId: 'hr-5' },
      ];
    }

    setNodes(newNodes);
    setWires(newWires);
    setSelectedNodeId(newNodes[0]?.id || null);
    setTimeout(() => fitView(newNodes), 40);
    showToast(`Loaded "${templateName}" blueprint.`);
  };

  // Auto-arrange / Tidy DAG Layout
  const handleAutoArrangeDAG = () => {
    const arrangedNodes = nodes.map((node, index) => ({
      ...node,
      x: 60 + index * 320,
      y: 160,
    }));
    setNodes(arrangedNodes);
    setTimeout(() => fitView(arrangedNodes), 40);
    showToast('Auto-arranged pipeline into clean sequential DAG.');
  };

  // Convert mouse screen coordinates to canvas space
  const screenToCanvasCoords = (screenX: number, screenY: number) => {
    if (!canvasContainerRef.current) return { x: 0, y: 0 };
    const rect = canvasContainerRef.current.getBoundingClientRect();
    const x = (screenX - rect.left - pan.x) / zoom;
    const y = (screenY - rect.top - pan.y) / zoom;
    return { x, y };
  };

  // Canvas Mouse Down: Start Pan or Node Drag
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Only pan if clicking empty canvas
    if (e.target === canvasContainerRef.current || (e.target as HTMLElement).tagName === 'svg') {
      setIsPanning(true);
      startPanRef.current = {
        x: e.clientX - pan.x,
        y: e.clientY - pan.y,
      };
      if (activePortFrom) {
        setActivePortFrom(null);
      }
    }
  };

  // Node Mouse Down: Select & Start Drag
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    if (!isRightInspectorOpen) setIsRightInspectorOpen(true);

    const node = nodes.find((n) => n.id === nodeId);
    if (node) {
      setDraggingNodeId(nodeId);
      const canvasCoords = screenToCanvasCoords(e.clientX, e.clientY);
      dragOffsetRef.current = {
        x: canvasCoords.x - node.x,
        y: canvasCoords.y - node.y,
      };
    }
  };

  // Canvas Mouse Move: Handle Pan, Node Drag, and Wire Preview
  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    const canvasCoords = screenToCanvasCoords(e.clientX, e.clientY);
    setMouseCanvasPos(canvasCoords);

    if (isPanning) {
      setPan({
        x: e.clientX - startPanRef.current.x,
        y: e.clientY - startPanRef.current.y,
      });
    } else if (draggingNodeId) {
      const newX = canvasCoords.x - dragOffsetRef.current.x;
      const newY = canvasCoords.y - dragOffsetRef.current.y;

      setNodes((prev) =>
        prev.map((n) =>
          n.id === draggingNodeId
            ? { ...n, x: Math.round(newX), y: Math.round(newY) }
            : n
        )
      );
    }
  };

  // Canvas Mouse Up: Stop Pan and Drag
  const handleCanvasMouseUp = () => {
    setIsPanning(false);
    setDraggingNodeId(null);
  };

  // Mouse Wheel: Smooth Zoom towards Cursor
  const handleCanvasWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!canvasContainerRef.current) return;

    const zoomFactor = -e.deltaY * 0.0012;
    const newZoom = Math.min(2.0, Math.max(0.35, zoom + zoomFactor));

    const rect = canvasContainerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const scaleRatio = newZoom / zoom;
    const newPanX = mouseX - (mouseX - pan.x) * scaleRatio;
    const newPanY = mouseY - (mouseY - pan.y) * scaleRatio;

    setZoom(Number(newZoom.toFixed(3)));
    setPan({ x: Math.round(newPanX), y: Math.round(newPanY) });
  };

  // Port Click: Connect Wires
  const handlePortClick = (e: React.MouseEvent, nodeId: string, portType: 'in' | 'out') => {
    e.stopPropagation();

    if (!activePortFrom) {
      // Start wire from this node
      setActivePortFrom(nodeId);
      showToast('Click input port (left dot) on destination node to link.');
    } else {
      // Connect to target node
      if (activePortFrom !== nodeId) {
        const wireExists = wires.some(
          (w) => w.fromNodeId === activePortFrom && w.toNodeId === nodeId
        );
        if (!wireExists) {
          const newWire: CanvasWire = {
            id: `wire-${Date.now()}`,
            fromNodeId: activePortFrom,
            toNodeId: nodeId,
          };
          setWires((prev) => [...prev, newWire]);
          showToast('Nodes connected.');
        }
      }
      setActivePortFrom(null);
    }
  };

  // Delete specific wire
  const handleDeleteWire = (wireId: string) => {
    setWires((prev) => prev.filter((w) => w.id !== wireId));
    showToast('Wire disconnected.');
  };

  // Add new node from palette
  const handleAddNodeFromPalette = (
    type: 'trigger' | 'ai_agent' | 'human_approval' | 'condition' | 'action' | 'verification'
  ) => {
    const newId = `node-${Date.now()}`;
    const titles = {
      trigger: 'Webhook Event Trigger',
      ai_agent: 'AI Reasoning Operator',
      human_approval: 'Release Guardian Human Gate',
      condition: 'Risk & Threshold Evaluator',
      action: 'API State Mutation Adapter',
      verification: 'Post-Execution Invariant Tester',
    };
    const subtitles = {
      trigger: 'Receives external API payload or event',
      ai_agent: 'Synthesizes context & executes prompts',
      human_approval: 'Hard compliance gate requiring supervisor approval',
      condition: 'Branching logic based on policy rules',
      action: 'Mutates external gateway, DB, or CRM state',
      verification: 'Asserts post-commit invariants & seals audit log',
    };
    const roles: Record<string, AgentRole> = {
      trigger: 'analyst',
      ai_agent: 'planner',
      human_approval: 'release_guardian',
      condition: 'fraud_sentinel',
      action: 'executor',
      verification: 'tester',
    };

    // Calculate position: right of last node
    let newX = 100;
    let newY = 160;
    if (nodes.length > 0) {
      const lastNode = nodes[nodes.length - 1];
      newX = lastNode.x + 320;
      newY = lastNode.y;
    }

    const newNode: CanvasNode = {
      id: newId,
      type,
      title: titles[type],
      subtitle: subtitles[type],
      role: roles[type],
      status: 'pending',
      x: newX,
      y: newY,
      input: 'Configured parameters for step',
      output: 'Pending execution run',
      confidenceScore: 95,
      reasoning: 'Configured according to enterprise security invariants.',
    };

    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newId);

    // Auto connect from previous last node
    if (nodes.length > 0) {
      const lastNode = nodes[nodes.length - 1];
      setWires((prev) => [
        ...prev,
        { id: `wire-${Date.now()}`, fromNodeId: lastNode.id, toNodeId: newId },
      ]);
    }

    showToast(`Added ${titles[type]} to flowchart.`);
  };

  // Delete node
  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setWires((prev) => prev.filter((w) => w.fromNodeId !== nodeId && w.toNodeId !== nodeId));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(nodes.find((n) => n.id !== nodeId)?.id || null);
    }
    showToast('Node removed from graph.');
  };

  // Core Simulation Execution Loop
  const executeStep = useCallback((stepIdx: number, currentNodes: CanvasNode[]) => {
    if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);

    if (stepIdx >= currentNodes.length) {
      // Completed full pipeline
      setSimStatus('completed');
      simStatusRef.current = 'completed';
      setSimStepIndex(currentNodes.length);
      simStepRef.current = currentNodes.length;
      showToast('Simulation complete: All invariants verified!');
      return;
    }

    const node = currentNodes[stepIdx];
    setSelectedNodeId(node.id);
    setSimStepIndex(stepIdx);
    simStepRef.current = stepIdx;

    // Set running
    setNodes((prev) =>
      prev.map((n, idx) => (idx === stepIdx ? { ...n, status: 'running' } : n))
    );

    const baseDelay = Math.max(400, 1100 / (simSpeedRef.current || 1));

    simTimeoutRef.current = setTimeout(() => {
      if (simStatusRef.current !== 'running') return;

      // If Release Guardian human approval gate reached, pause and request sign-off
      if (node.type === 'human_approval' || node.role === 'release_guardian') {
        setNodes((prev) =>
          prev.map((n, idx) =>
            idx === stepIdx
              ? {
                  ...n,
                  status: 'awaiting_approval',
                  output: `Approval Gate Reached: Waiting for operator sign-off...`,
                  confidenceScore: n.confidenceScore || 94,
                }
              : n
          )
        );
        setSimStatus('gate_paused');
        simStatusRef.current = 'gate_paused';
        return;
      }

      // Mark step completed
      setNodes((prev) =>
        prev.map((n, idx) =>
          idx === stepIdx
            ? {
                ...n,
                status: 'completed',
                output: `Simulated execution completed (${new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })})`,
                confidenceScore: Math.min(99, 93 + (idx % 6)),
              }
            : n
        )
      );

      // Advance
      const nextIndex = stepIdx + 1;
      setSimStepIndex(nextIndex);
      simStepRef.current = nextIndex;

      if (simStatusRef.current === 'running') {
        executeStep(nextIndex, nodesRef.current);
      }
    }, baseDelay);
  }, []);

  // Play / Pause Toggle
  const handleTogglePlayPause = () => {
    if (simStatusRef.current === 'running') {
      // Pause
      if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
      simStatusRef.current = 'paused';
      setSimStatus('paused');
    } else if (simStatusRef.current === 'paused') {
      // Resume
      simStatusRef.current = 'running';
      setSimStatus('running');
      const startIdx = simStepRef.current >= 0 && simStepRef.current < nodes.length ? simStepRef.current : 0;
      executeStep(startIdx, nodesRef.current);
    } else if (simStatusRef.current === 'gate_paused') {
      // Approve gate & continue
      handleApproveGate();
    } else {
      // Start fresh
      if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
      const resetNodes = nodes.map((n) => ({ ...n, status: 'pending' as const }));
      setNodes(resetNodes);
      nodesRef.current = resetNodes;
      simStatusRef.current = 'running';
      setSimStatus('running');
      simStepRef.current = 0;
      setSimStepIndex(0);
      executeStep(0, resetNodes);
    }
  };

  // Step Forward
  const handleStepForward = () => {
    if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
    const startIdx = simStepIndex < 0 || simStepIndex >= nodes.length ? 0 : simStepIndex;

    simStatusRef.current = 'paused';
    setSimStatus('paused');
    const node = nodes[startIdx];
    if (!node) return;

    setSelectedNodeId(node.id);

    setNodes((prev) =>
      prev.map((n, idx) =>
        idx === startIdx
          ? {
              ...n,
              status: n.type === 'human_approval' ? 'awaiting_approval' : 'completed',
              output: `Manual step ${idx + 1} verified.`,
              confidenceScore: Math.min(99, 93 + idx),
            }
          : n
      )
    );

    const nextIdx = startIdx + 1;
    simStepRef.current = nextIdx;
    setSimStepIndex(nextIdx);
    if (nextIdx >= nodes.length) {
      simStatusRef.current = 'completed';
      setSimStatus('completed');
    }
  };

  // Reset Simulation
  const handleResetSimulation = () => {
    if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
    simStatusRef.current = 'idle';
    setSimStatus('idle');
    simStepRef.current = -1;
    setSimStepIndex(-1);
    setNodes((prev) => prev.map((n) => ({ ...n, status: 'pending' })));
    showToast('Simulation reset.');
  };

  // Approve Human Gate in simulation
  const handleApproveGate = () => {
    if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
    const currentIdx = simStepRef.current >= 0 ? simStepRef.current : 0;

    const updatedNodes = nodesRef.current.map((n, idx) =>
      idx === currentIdx
        ? {
            ...n,
            status: 'completed' as const,
            output: `Human sign-off granted by Operator at ${new Date().toLocaleTimeString()}.`,
          }
        : n
    );

    setNodes(updatedNodes);
    nodesRef.current = updatedNodes;

    simStatusRef.current = 'running';
    setSimStatus('running');

    const nextIdx = currentIdx + 1;
    simStepRef.current = nextIdx;
    setSimStepIndex(nextIdx);
    executeStep(nextIdx, updatedNodes);
    showToast('Human sign-off recorded. Resumed autonomous execution.');
  };

  // Run from specific node
  const handleRunFromNode = (nodeId: string) => {
    if (simTimeoutRef.current) clearTimeout(simTimeoutRef.current);
    const targetIdx = nodes.findIndex((n) => n.id === nodeId);
    if (targetIdx === -1) return;

    const updatedNodes = nodes.map((n, idx) => ({
      ...n,
      status: (idx < targetIdx ? 'completed' : 'pending') as CanvasNode['status'],
    }));

    setNodes(updatedNodes);
    nodesRef.current = updatedNodes;

    simStatusRef.current = 'running';
    setSimStatus('running');
    simStepRef.current = targetIdx;
    setSimStepIndex(targetIdx);
    executeStep(targetIdx, updatedNodes);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  // Helper for Node Theming
  const getNodeBorderAndColor = (type: CanvasNode['type']) => {
    switch (type) {
      case 'trigger':
        return {
          border: 'border-sky-500/40 hover:border-sky-400',
          bg: 'bg-[#0E1015]',
          accent: 'text-sky-400',
          badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
          icon: Zap,
        };
      case 'ai_agent':
        return {
          border: 'border-indigo-500/40 hover:border-indigo-400',
          bg: 'bg-[#0E1015]',
          accent: 'text-indigo-400',
          badgeBg: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
          icon: Bot,
        };
      case 'human_approval':
        return {
          border: 'border-[#FFB000]/60 hover:border-[#FFB000]',
          bg: 'bg-[#0E1015]',
          accent: 'text-[#FFB000]',
          badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          icon: UserCheck,
        };
      case 'condition':
        return {
          border: 'border-amber-400/40 hover:border-amber-300',
          bg: 'bg-[#0E1015]',
          accent: 'text-amber-300',
          badgeBg: 'bg-amber-400/15 text-amber-200 border-amber-400/30',
          icon: Sliders,
        };
      case 'action':
        return {
          border: 'border-emerald-500/40 hover:border-emerald-400',
          bg: 'bg-[#0E1015]',
          accent: 'text-[#22D3A7]',
          badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
          icon: Zap,
        };
      case 'verification':
        return {
          border: 'border-teal-500/40 hover:border-teal-400',
          bg: 'bg-[#0E1015]',
          accent: 'text-teal-300',
          badgeBg: 'bg-teal-500/15 text-teal-200 border-teal-500/30',
          icon: FileCheck2,
        };
      default:
        return {
          border: 'border-white/[0.1] hover:border-white/[0.2]',
          bg: 'bg-[#0E1015]',
          accent: 'text-white/60',
          badgeBg: 'bg-white/[0.06] text-white/70 border-white/[0.1]',
          icon: Layers,
        };
    }
  };

  return (
    <div
      id="workflow-canvas-builder-container"
      className={`flex flex-col bg-[#08090D] border border-white/[0.08] rounded-[24px] overflow-hidden shadow-2xl relative select-none font-sans transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none w-screen h-screen' : 'h-full w-full'
      }`}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#16191F] border border-[#FFB000]/40 text-white px-4 py-2 rounded-xl text-xs font-mono shadow-2xl flex items-center space-x-2 animate-in fade-in slide-in-from-top-2">
          <Sparkles className="w-3.5 h-3.5 text-[#FFB000]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER CONTROLS BAR */}
      <div className="bg-[#0E1015] border-b border-white/[0.08] px-4 py-3 flex flex-wrap items-center justify-between gap-3 z-30 shrink-0">
        {/* Left: Template Selector & Info */}
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-white/[0.06] border border-white/[0.08] text-[#FFB000]">
            <Layers className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-sm font-semibold text-white tracking-tight truncate max-w-[240px] md:max-w-[320px]">
                {selectedTemplate}
              </h2>
              <span className="text-[10px] font-mono uppercase bg-white/[0.06] text-white/60 px-2 py-0.5 rounded-full border border-white/[0.08]">
                {nodes.length} Nodes
              </span>
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-2 text-xs font-mono text-white/40 pl-2 border-l border-white/[0.08]">
            <span>Preset:</span>
            <div className="relative">
              <select
                value={selectedTemplate}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-1 text-xs text-[#FFB000] font-semibold focus:outline-none focus:border-[#FFB000]/60 cursor-pointer appearance-none pr-8"
              >
                <option value="Customer Support Refund Automation" className="bg-[#0E1015]">
                  Customer Support Refund Automation
                </option>
                <option value="Finance Invoice Processing" className="bg-[#0E1015]">
                  Finance Invoice Processing
                </option>
                <option value="HR Onboarding & SSO Provisioning" className="bg-[#0E1015]">
                  HR Onboarding & SSO Provisioning
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#FFB000] absolute right-2.5 top-2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* CENTER & RIGHT CONTROLS: SIMULATION + ACTIONS */}
        <div className="flex items-center space-x-2">
          {/* SIMULATION CONTROL CLUSTER */}
          <div className="flex items-center bg-white/[0.04] p-1 rounded-2xl border border-white/[0.08] space-x-1">
            {/* PLAY / PAUSE BUTTON */}
            <button
              id="simulate-graph-play-pause-btn"
              onClick={handleTogglePlayPause}
              title={
                simStatus === 'running'
                  ? 'Pause Graph Simulation'
                  : simStatus === 'paused'
                  ? 'Resume Graph Simulation'
                  : simStatus === 'gate_paused'
                  ? 'Approve Gate & Continue Simulation'
                  : simStatus === 'completed'
                  ? 'Re-Simulate Execution Graph'
                  : 'Simulate Execution Graph'
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all flex items-center space-x-2 cursor-pointer ${
                simStatus === 'running'
                  ? 'bg-[#FFB000] text-[#08090D] shadow-sm animate-pulse'
                  : simStatus === 'gate_paused'
                  ? 'bg-[#FFB000] hover:bg-amber-300 text-[#08090D] shadow-sm animate-bounce'
                  : simStatus === 'paused'
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : simStatus === 'completed'
                  ? 'bg-[#22D3A7] hover:bg-emerald-300 text-[#08090D] shadow-sm'
                  : 'btn-primary'
              }`}
            >
              {simStatus === 'running' ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : simStatus === 'gate_paused' ? (
                <>
                  <ShieldAlert className="w-3.5 h-3.5 fill-current" />
                  <span>Approve Gate</span>
                </>
              ) : simStatus === 'paused' ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden sm:inline">Resume</span>
                </>
              ) : simStatus === 'completed' ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Re-Simulate</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Simulate Flow</span>
                </>
              )}
            </button>

            {/* STEP FORWARD */}
            <button
              id="simulate-graph-step-forward-btn"
              onClick={handleStepForward}
              disabled={simStatus === 'running'}
              title="Step forward one node"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-all disabled:opacity-40 cursor-pointer"
            >
              <StepForward className="w-3.5 h-3.5" />
            </button>

            {/* RESET */}
            <button
              id="simulate-graph-reset-btn"
              onClick={handleResetSimulation}
              title="Reset simulation"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* SPEED MULTIPLIER */}
            <div className="flex items-center space-x-0.5 px-1 border-l border-white/[0.08] text-[10px] font-mono">
              {[0.5, 1, 2].map((speed) => (
                <button
                  key={`spd-${speed}`}
                  onClick={() => setSimSpeed(speed)}
                  className={`px-1.5 py-1 rounded-md transition-colors cursor-pointer ${
                    simSpeed === speed
                      ? 'bg-[#FFB000]/20 text-[#FFB000] font-bold border border-[#FFB000]/30'
                      : 'text-white/40 hover:text-white'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* SAVE DRAFT */}
          <button
            onClick={() => {
              if (onSaveWorkflow && workflow) {
                onSaveWorkflow(workflow);
              }
              showToast('Workflow blueprint draft saved.');
            }}
            className="btn-secondary text-xs h-9 px-3"
            title="Save workflow layout"
          >
            <Save className="w-3.5 h-3.5 text-white/50" />
            <span className="hidden sm:inline">Save</span>
          </button>

          {/* DEPLOY WORKFLOW */}
          <DeployButtonWithTip workspace={workflow?.workspace || 'support'} align="end">
            <button
              id="deploy-workflow-canvas-btn"
              onClick={() => {
                if (onSaveWorkflow && workflow) {
                  onSaveWorkflow({ ...workflow, status: 'active' });
                }
                if (onSimulateRun && workflow) {
                  onSimulateRun(workflow.id);
                }
                showToast('Workflow deployed to active runtime engine!');
              }}
              className="btn-primary text-xs h-9 px-3.5"
              title="Deploy workflow pipeline to active operational runtime"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Deploy</span>
            </button>
          </DeployButtonWithTip>
        </div>
      </div>

      {/* MAIN BUILDER WORKSPACE: LEFT PALETTE + CANVAS + RIGHT INSPECTOR */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* LEFT PALETTE: ADD WORKFLOW NODE */}
        {isLeftPaletteOpen ? (
          <div className="w-60 md:w-64 bg-[#0E1015] border-r border-white/[0.08] p-3.5 space-y-3.5 flex flex-col shrink-0 z-20 transition-all">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                  Node Palette
                </h3>
                <p className="text-[10px] text-white/40">Click to add step</p>
              </div>
              <button
                onClick={() => setIsLeftPaletteOpen(false)}
                className="p-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/40 hover:text-white transition-colors cursor-pointer"
                title="Collapse Palette"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2 flex-1 overflow-y-auto pr-0.5">
              {/* Trigger */}
              <button
                onClick={() => handleAddNodeFromPalette('trigger')}
                className="w-full text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-sky-500/40 p-2.5 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/25">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Trigger</h4>
                    <p className="text-[9px] text-white/40 font-mono">Event Starter</p>
                  </div>
                </div>
              </button>

              {/* AI Agent */}
              <button
                onClick={() => handleAddNodeFromPalette('ai_agent')}
                className="w-full text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-indigo-500/40 p-2.5 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/25">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">AI Agent</h4>
                    <p className="text-[9px] text-white/40 font-mono">Smart Reasoning</p>
                  </div>
                </div>
              </button>

              {/* Human Approval */}
              <button
                onClick={() => handleAddNodeFromPalette('human_approval')}
                className="w-full text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-[#FFB000]/40 p-2.5 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-500/15 text-[#FFB000] border border-amber-500/25">
                    <UserCheck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Human Gate</h4>
                    <p className="text-[9px] text-[#FFB000] font-mono">Release Guardian</p>
                  </div>
                </div>
              </button>

              {/* Condition */}
              <button
                onClick={() => handleAddNodeFromPalette('condition')}
                className="w-full text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-amber-400/40 p-2.5 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/25">
                    <Sliders className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Condition</h4>
                    <p className="text-[9px] text-white/40 font-mono">Branch Logic</p>
                  </div>
                </div>
              </button>

              {/* Action */}
              <button
                onClick={() => handleAddNodeFromPalette('action')}
                className="w-full text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-emerald-500/40 p-2.5 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/15 text-[#22D3A7] border border-emerald-500/25">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Action</h4>
                    <p className="text-[9px] text-white/40 font-mono">API Execution</p>
                  </div>
                </div>
              </button>

              {/* Verification */}
              <button
                onClick={() => handleAddNodeFromPalette('verification')}
                className="w-full text-left bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-teal-500/40 p-2.5 rounded-xl transition-all group cursor-pointer"
              >
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-500/25">
                    <FileCheck2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">Invariant Seal</h4>
                    <p className="text-[9px] text-white/40 font-mono">Audit Verifier</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Quick DAG Action */}
            <div className="pt-2 border-t border-white/[0.08] space-y-2">
              <button
                onClick={handleAutoArrangeDAG}
                className="w-full py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white text-[10px] font-mono font-semibold flex items-center justify-center space-x-1.5 transition-all cursor-pointer border border-white/[0.06]"
                title="Automatically arrange nodes into a clean flowchart"
              >
                <Wand2 className="w-3 h-3 text-[#FFB000]" />
                <span>Auto-Arrange DAG</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="w-12 bg-[#0E1015] border-r border-white/[0.08] p-2 flex flex-col items-center justify-between shrink-0 z-20">
            <button
              onClick={() => setIsLeftPaletteOpen(true)}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white transition-colors cursor-pointer"
              title="Expand Node Palette"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={handleAutoArrangeDAG}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#FFB000] hover:bg-[#FFB000]/10 transition-colors cursor-pointer"
              title="Auto-Arrange Layout"
            >
              <Wand2 className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* CENTER INTERACTIVE GRAPH CANVAS */}
        <div
          ref={canvasContainerRef}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onWheel={handleCanvasWheel}
          className={`flex-1 relative overflow-hidden bg-[#08090D] select-none ${
            isPanning ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{
            backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        >
          {/* FLOATING CANVAS NAVIGATION HUD (ZOOM, FIT, RE-CENTER, FULLSCREEN) */}
          <div className="absolute top-4 right-4 z-40 flex items-center bg-[#0E1015]/90 backdrop-blur-md border border-white/[0.1] rounded-2xl p-1 shadow-2xl space-x-1">
            {/* Zoom In */}
            <button
              onClick={() => {
                const newZ = Math.min(2.0, zoom + 0.15);
                setZoom(Number(newZ.toFixed(2)));
              }}
              title="Zoom In"
              className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>

            {/* Zoom Out */}
            <button
              onClick={() => {
                const newZ = Math.max(0.35, zoom - 0.15);
                setZoom(Number(newZ.toFixed(2)));
              }}
              title="Zoom Out"
              className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            {/* Zoom Percentage / Reset to 100% */}
            <button
              onClick={() => {
                setZoom(1.0);
                fitView();
              }}
              title="Reset Zoom & Center View"
              className="px-2 py-1 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[10px] font-mono text-white/80 hover:text-white font-semibold transition-colors cursor-pointer"
            >
              {Math.round(zoom * 100)}%
            </button>

            {/* FIT VIEW / CENTER ALL */}
            <button
              onClick={() => fitView()}
              title="Fit Entire Pipeline to Screen"
              className="p-1.5 rounded-xl bg-[#FFB000]/15 hover:bg-[#FFB000]/25 text-[#FFB000] border border-[#FFB000]/30 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>

            {/* TIDY DAG */}
            <button
              onClick={handleAutoArrangeDAG}
              title="Auto-Arrange Pipeline Flow"
              className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
            </button>

            {/* FULLSCREEN TOGGLE */}
            <button
              onClick={() => {
                setIsFullscreen(!isFullscreen);
                setTimeout(() => fitView(), 100);
              }}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
              className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* ACTIVE WIRE CONNECTION NOTICE */}
          {activePortFrom && (
            <div className="absolute top-4 left-4 z-40 bg-amber-500/20 border border-amber-500/50 text-[#FFB000] px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold shadow-lg flex items-center space-x-2 animate-bounce">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>Click an input port (left dot) on destination node to wire</span>
              <button
                onClick={() => setActivePortFrom(null)}
                className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white cursor-pointer ml-2"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* SIMULATION STATUS FLOATING BANNER */}
          {simStatus === 'running' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-[#0E1015]/95 backdrop-blur-md border border-[#FFB000]/60 px-4 py-2 rounded-2xl flex items-center space-x-2 text-xs font-mono text-[#FFB000] shadow-2xl animate-pulse">
              <Sparkles className="w-4 h-4 text-[#FFB000]" />
              <span>Simulating Step {simStepIndex + 1} of {nodes.length}: {nodes[simStepIndex]?.title}...</span>
            </div>
          )}

          {simStatus === 'gate_paused' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-[#0E1015]/95 backdrop-blur-md border border-amber-500/70 px-5 py-2.5 rounded-2xl flex items-center space-x-3 text-xs font-mono text-[#FFB000] shadow-2xl animate-bounce">
              <ShieldAlert className="w-4 h-4 text-[#FFB000]" />
              <div>
                <span className="font-bold">Human Gate Safeguard:</span>
                <span className="text-white/80 ml-1.5">Sign-off required to mutate production ledger</span>
              </div>
              <button
                onClick={handleApproveGate}
                className="px-3.5 py-1 rounded-xl bg-[#FFB000] hover:bg-amber-300 text-[#08090D] font-bold text-[10px] uppercase tracking-wider cursor-pointer shadow-md transition-all active:scale-95"
              >
                Approve &amp; Continue
              </button>
            </div>
          )}

          {simStatus === 'completed' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-[#0E1015]/95 backdrop-blur-md border border-emerald-500/50 px-5 py-2 rounded-2xl flex items-center space-x-3 text-xs font-mono text-[#22D3A7] shadow-2xl">
              <CheckCircle2 className="w-4 h-4 text-[#22D3A7]" />
              <span className="font-semibold">Pipeline Simulation Finished (All Invariants Verified)</span>
              <button
                onClick={handleResetSimulation}
                className="px-2.5 py-1 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white font-semibold text-[10px] uppercase tracking-wider cursor-pointer border border-white/[0.08]"
              >
                Reset
              </button>
            </div>
          )}

          {/* MAIN TRANSFORMED CANVAS CONTAINER (NODES + SVG WIRES) */}
          <div
            className="w-full h-full transform-gpu origin-top-left"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            }}
          >
            {/* SVG WIRES LAYER */}
            <svg
              className="absolute inset-0 pointer-events-none z-0"
              style={{ width: '4000px', height: '4000px' }}
            >
              <defs>
                <marker
                  id="arrow-completed"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#22D3A7" />
                </marker>
                <marker
                  id="arrow-running"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#FFB000" />
                </marker>
                <marker
                  id="arrow-default"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#475569" />
                </marker>
              </defs>

              {/* Render existing wires */}
              {wires.map((wire) => {
                const fromNode = nodes.find((n) => n.id === wire.fromNodeId);
                const toNode = nodes.find((n) => n.id === wire.toNodeId);
                if (!fromNode || !toNode) return null;

                const x1 = fromNode.x + NODE_WIDTH;
                const y1 = fromNode.y + 55;
                const x2 = toNode.x;
                const y2 = toNode.y + 55;

                const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);
                const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                const isCompleted = fromNode.status === 'completed';
                const isRunning = fromNode.status === 'running' || toNode.status === 'running';

                const markerId = isRunning
                  ? 'arrow-running'
                  : isCompleted
                  ? 'arrow-completed'
                  : 'arrow-default';

                return (
                  <g key={wire.id} className="group pointer-events-auto">
                    {/* Invisible thicker path for easier hover/click to disconnect */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth="16"
                      className="cursor-pointer"
                      onClick={() => handleDeleteWire(wire.id)}
                    />
                    {/* Background line */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={isRunning ? '#FFB000' : isCompleted ? '#22D3A7' : '#334155'}
                      strokeWidth={isRunning ? '3' : '2'}
                      strokeOpacity={isRunning ? '0.9' : isCompleted ? '0.7' : '0.4'}
                      strokeDasharray={isRunning ? '6 4' : 'none'}
                      markerEnd={`url(#${markerId})`}
                    />
                    {/* Animated glowing particle during execution */}
                    {isRunning && (
                      <circle r="4" fill="#FFB000">
                        <animateMotion path={pathD} dur="1.2s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Wire preview while drawing from a port */}
              {activePortFrom && mouseCanvasPos && (
                (() => {
                  const fromNode = nodes.find((n) => n.id === activePortFrom);
                  if (!fromNode) return null;
                  const x1 = fromNode.x + NODE_WIDTH;
                  const y1 = fromNode.y + 55;
                  const x2 = mouseCanvasPos.x;
                  const y2 = mouseCanvasPos.y;
                  const dx = Math.max(40, Math.abs(x2 - x1) * 0.45);
                  const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                  return (
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#FFB000"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      className="animate-pulse"
                    />
                  );
                })()
              )}
            </svg>

            {/* CANVAS NODES */}
            {nodes.map((node, idx) => {
              const styling = getNodeBorderAndColor(node.type);
              const isSelected = selectedNodeId === node.id;
              const isRunning = node.status === 'running';
              const isCurrentSimNode = simStepIndex === idx;
              const isAwaiting = node.status === 'awaiting_approval';
              const NodeIcon = styling.icon;

              return (
                <div
                  key={node.id}
                  onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                  style={{
                    left: `${node.x}px`,
                    top: `${node.y}px`,
                    width: `${NODE_WIDTH}px`,
                  }}
                  className={`absolute rounded-2xl p-3 border transition-all cursor-grab active:cursor-grabbing z-10 select-none ${
                    styling.bg
                  } ${styling.border} ${
                    isSelected
                      ? 'ring-2 ring-[#FFB000] shadow-[0_0_24px_rgba(255,176,0,0.25)]'
                      : 'shadow-xl'
                  } ${
                    isRunning || (isCurrentSimNode && simStatus === 'running')
                      ? 'animate-pulse ring-2 ring-[#FFB000]'
                      : isAwaiting
                      ? 'ring-2 ring-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.3)]'
                      : ''
                  }`}
                >
                  {/* Left Input Port (Click to Connect Wire) */}
                  <button
                    onClick={(e) => handlePortClick(e, node.id, 'in')}
                    className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#16191F] border-2 border-white/40 hover:border-[#FFB000] hover:bg-[#FFB000] hover:scale-125 transition-all cursor-pointer shadow-lg z-20 flex items-center justify-center"
                    title="Input Port (Connect incoming wire)"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  </button>

                  {/* Right Output Port (Click to Connect Wire) */}
                  <button
                    onClick={(e) => handlePortClick(e, node.id, 'out')}
                    className="absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#16191F] border-2 border-white/40 hover:border-[#FFB000] hover:bg-[#FFB000] hover:scale-125 transition-all cursor-pointer shadow-lg z-20 flex items-center justify-center"
                    title="Output Port (Connect outgoing wire)"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  </button>

                  {/* Header Pill & Step Number */}
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center space-x-1.5">
                      <div className={`p-1 rounded-md ${styling.badgeBg}`}>
                        <NodeIcon className="w-3 h-3" />
                      </div>
                      <span
                        className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.5 rounded border ${styling.badgeBg}`}
                      >
                        {node.type.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRunFromNode(node.id);
                        }}
                        title="Simulate starting from this step"
                        className="p-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-[#FFB000] transition-colors cursor-pointer"
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                      </button>
                      <StatusBadge status={node.status} size="xs" />
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <h4 className="text-xs font-semibold text-white tracking-tight leading-snug truncate">
                    {node.title}
                  </h4>
                  <p className="text-[10px] text-white/50 leading-tight mt-0.5 font-sans line-clamp-2">
                    {node.subtitle}
                  </p>

                  {/* Inline Human Gate Action if awaiting approval */}
                  {isAwaiting && (
                    <div className="mt-2 pt-2 border-t border-amber-500/30">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApproveGate();
                        }}
                        className="w-full py-1 rounded-lg bg-[#FFB000] hover:bg-amber-300 text-[#08090D] font-bold text-[9px] uppercase tracking-wider transition-all flex items-center justify-center space-x-1 cursor-pointer shadow-md"
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Approve Release Gate</span>
                      </button>
                    </div>
                  )}

                  {/* Confidence & Output footer snippet */}
                  {node.output && !isAwaiting && (
                    <div className="mt-1.5 p-1 rounded bg-black/40 border border-white/[0.04] font-mono text-[9px] text-white/60 truncate">
                      {node.output}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* FLOATING MINIMAP RADAR */}
          {showMinimap && (
            <div className="absolute bottom-4 right-4 z-40 bg-[#0E1015]/90 backdrop-blur-md border border-white/[0.1] rounded-2xl p-2 shadow-2xl hidden md:block">
              <div className="flex items-center justify-between pb-1 border-b border-white/[0.06] mb-1">
                <span className="text-[9px] font-mono uppercase text-white/40">Radar Overview</span>
                <button
                  onClick={() => setShowMinimap(false)}
                  className="text-white/40 hover:text-white p-0.5 cursor-pointer"
                  title="Hide Minimap"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
              <div
                className="w-36 h-24 bg-black/40 rounded-lg relative overflow-hidden border border-white/[0.04] cursor-pointer"
                onClick={() => fitView()}
                title="Click to reset camera to full view"
              >
                {/* Minimap node dots */}
                {nodes.map((n) => (
                  <div
                    key={`mini-${n.id}`}
                    style={{
                      left: `${Math.max(2, Math.min(130, (n.x / 2400) * 140))}px`,
                      top: `${Math.max(2, Math.min(80, (n.y / 600) * 80))}px`,
                    }}
                    className={`absolute w-3 h-2 rounded-sm ${
                      n.status === 'completed'
                        ? 'bg-[#22D3A7]'
                        : n.status === 'running' || n.status === 'awaiting_approval'
                        ? 'bg-[#FFB000]'
                        : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT DRAWER: SELECTED NODE INSPECTOR */}
        {selectedNode && isRightInspectorOpen && (
          <div className="w-64 md:w-72 bg-[#0E1015] border-l border-white/[0.08] p-3.5 space-y-3.5 flex flex-col z-20 shadow-2xl shrink-0 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
              <div className="flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#FFB000]" />
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-white">
                  Node Inspector
                </h3>
              </div>
              <button
                onClick={() => setIsRightInspectorOpen(false)}
                className="p-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] text-white/40 hover:text-white transition-colors cursor-pointer"
                title="Close Inspector"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Type & Status pills */}
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[9px] font-mono font-semibold uppercase px-2 py-0.5 rounded-md bg-white/[0.06] text-white/70 border border-white/[0.08]">
                {selectedNode.type.replace('_', ' ')}
              </span>
              <StatusBadge status={selectedNode.status} size="xs" />
            </div>

            {/* Form Editor */}
            <div className="space-y-3 flex-1 overflow-y-auto pr-0.5">
              {/* Title */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-white/50 block tracking-wider">
                  Step Title
                </label>
                <input
                  type="text"
                  value={selectedNode.title}
                  onChange={(e) =>
                    setNodes((prev) =>
                      prev.map((n) => (n.id === selectedNode.id ? { ...n, title: e.target.value } : n))
                    )
                  }
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-[11px] text-white font-mono focus:outline-none focus:border-[#FFB000]/60 transition-colors"
                />
              </div>

              {/* Subtitle */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-white/50 block tracking-wider">
                  Description / Logic
                </label>
                <textarea
                  rows={2}
                  value={selectedNode.subtitle}
                  onChange={(e) =>
                    setNodes((prev) =>
                      prev.map((n) =>
                        n.id === selectedNode.id ? { ...n, subtitle: e.target.value } : n
                      )
                    )
                  }
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-[10px] text-white/80 font-mono focus:outline-none focus:border-[#FFB000]/60 resize-none transition-colors leading-normal"
                />
              </div>

              {/* Role */}
              <div className="space-y-1">
                <label className="text-[9px] font-mono uppercase font-bold text-white/50 block tracking-wider">
                  Assigned Agent Role
                </label>
                <select
                  value={selectedNode.role}
                  onChange={(e) =>
                    setNodes((prev) =>
                      prev.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, role: e.target.value as AgentRole }
                          : n
                      )
                    )
                  }
                  className="w-full bg-[#0E1015] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-[11px] text-[#FFB000] font-mono focus:outline-none focus:border-[#FFB000]/60 cursor-pointer"
                >
                  <option value="analyst" className="bg-[#0E1015]">Intent Analyst</option>
                  <option value="memory" className="bg-[#0E1015]">Context Memory</option>
                  <option value="fraud_sentinel" className="bg-[#0E1015]">Fraud Sentinel</option>
                  <option value="planner" className="bg-[#0E1015]">Workflow Planner</option>
                  <option value="release_guardian" className="bg-[#0E1015]">Release Guardian</option>
                  <option value="executor" className="bg-[#0E1015]">Task Executor</option>
                  <option value="tester" className="bg-[#0E1015]">Validation Tester</option>
                  <option value="reviewer" className="bg-[#0E1015]">Quality Reviewer</option>
                </select>
              </div>

              {/* Input config */}
              {selectedNode.input && (
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-white/50 block tracking-wider">
                    Input Parameters
                  </label>
                  <div className="p-2 rounded-lg bg-black/40 border border-white/[0.06] text-[10px] font-mono text-white/70 leading-tight">
                    {selectedNode.input}
                  </div>
                </div>
              )}

              {/* Output Payload */}
              {selectedNode.output && (
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase font-bold text-white/50 block tracking-wider">
                    Step Output Payload
                  </label>
                  <div className="p-2 rounded-lg bg-black/40 border border-emerald-500/20 text-[10px] font-mono text-[#22D3A7] leading-relaxed max-h-24 overflow-y-auto break-words">
                    {selectedNode.output}
                  </div>
                </div>
              )}

              {/* Simulate from node */}
              <button
                onClick={() => handleRunFromNode(selectedNode.id)}
                className="w-full py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-white/80 border border-white/[0.08] font-semibold text-[10px] uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Simulate From This Step</span>
              </button>
            </div>

            {/* Footer Delete */}
            <div className="pt-2.5 border-t border-white/[0.08]">
              <button
                onClick={() => handleDeleteNode(selectedNode.id)}
                className="w-full py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 font-semibold text-[10px] uppercase tracking-wider transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                <span>Delete Node</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
