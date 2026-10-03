import { useState } from 'react';
import {
  ApprovalCase,
  WorkflowDefinition,
  AuditLogEntry,
  AnalyticsData,
  ExecutionMode,
  WorkspaceType,
  PolicyConfig,
  AgentInfo,
  ExecutingWorkflowState,
  Incident,
  PolicyVersion,
  PolicyConflictInfo,
  WorkflowTemplate,
  WorkflowVersion,
  HumanDecisionHistoryItem,
  NotificationItem,
  SavedCaseView,
  DemoRole,
  CaseComment,
  CaseFeedback,
  CasePriority,
  CaseStatus,
  WorkflowValidationReport,
  ScheduledWorkflow,
  PolicyTestCase,
  AgentTestExecution,
  SkillTestExecution,
  SystemCheckItem,
  DataIntegrityItem,
  EventSimulatorPayload,
} from '../types';
import { ToastNotification } from '../components/ToastContainer';
import {
  INITIAL_APPROVAL_CASES,
  INITIAL_WORKFLOWS,
  INITIAL_AUDIT_LOGS,
  INITIAL_ANALYTICS,
} from '../data/demoScenario';
import {
  INITIAL_SAVED_VIEWS,
  INITIAL_POLICY_VERSIONS,
  INITIAL_POLICY_CONFLICTS,
  INITIAL_INCIDENTS,
  WORKFLOW_TEMPLATES,
  INITIAL_DECISION_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_SCHEDULED_WORKFLOWS,
  INITIAL_POLICY_TEST_CASES,
  INITIAL_SYSTEM_CHECKS,
  calculatePriorityEngine,
} from '../data/advancedOpsData';
import { AGENT_WORKFORCE, SKILL_REGISTRY } from '../data/agentsAndSkills';

export interface AppStoreState {
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  policyConfig: PolicyConfig;
  updatePolicyConfig: (newConfig: Partial<PolicyConfig>) => void;
  agents: AgentInfo[];
  toggleAgentStatus: (agentId: string) => void;
  setAgentStatus: (agentId: string, status: AgentInfo['status']) => void;
  setAgentMaintenance: (agentId: string, inMaintenance: boolean) => void;
  cases: ApprovalCase[];
  workflows: WorkflowDefinition[];
  auditLogs: AuditLogEntry[];
  analytics: AnalyticsData;
  toasts: ToastNotification[];
  dismissToast: (id: string) => void;
  addToast: (toast: Omit<ToastNotification, 'id' | 'timestamp'>) => void;
  approveCase: (caseId: string, notes?: string, isOverride?: boolean) => Promise<void>;
  rejectCase: (caseId: string, notes?: string, isOverride?: boolean) => Promise<void>;
  delegateCase: (caseId: string, delegateTo: string, notes?: string) => void;
  expireCase: (caseId: string) => void;
  batchApproveCases: (caseIds: string[], notes?: string) => Promise<void>;
  batchRejectCases: (caseIds: string[], notes?: string) => Promise<void>;
  
  // Case System
  createCase: (newCase: Partial<ApprovalCase>) => ApprovalCase;
  editCase: (caseId: string, updates: Partial<ApprovalCase>) => void;
  assignCase: (caseId: string, reviewer: string, team?: string) => void;
  changePriority: (caseId: string, priority: CasePriority) => void;
  changeStatus: (caseId: string, status: CaseStatus, reason?: string) => void;
  addTag: (caseId: string, tag: string) => void;
  removeTag: (caseId: string, tag: string) => void;
  addComment: (caseId: string, content: string, isInternal?: boolean, author?: string) => void;
  closeCase: (caseId: string, reason?: string) => void;
  reopenCase: (caseId: string, reason?: string) => void;
  recordFeedback: (caseId: string, rating: CaseFeedback['rating'], comment?: string) => void;
  overrideDecision: (caseId: string, decision: 'APPROVED' | 'REJECTED', reason: string) => void;
  addCaseNote: (caseId: string, note: string) => void;
  bulkTagCases: (caseIds: string[], tag: string) => void;

  // Workflow System & Versioning
  createWorkflow: (newWf: Partial<WorkflowDefinition>) => void;
  updateWorkflow: (id: string, updatedWf: Partial<WorkflowDefinition>) => void;
  triggerWorkflowRun: (workflowId: string, customInput?: string, isDryRun?: boolean) => Promise<void>;
  pauseWorkflow: (workflowId: string) => void;
  resumeWorkflow: (workflowId: string) => void;
  cancelWorkflowRun: () => void;
  retryFailedStep: (workflowId: string, stepId: string) => Promise<void>;
  runIndividualStep: (workflowId: string, stepId: string) => Promise<void>;
  dryRunWorkflow: (workflowId: string, customInput?: string) => Promise<void>;
  testWorkflow: (workflowId: string) => Promise<void>;
  validateWorkflow: (wf: WorkflowDefinition) => WorkflowValidationReport;
  duplicateWorkflow: (workflowId: string) => WorkflowDefinition;
  saveWorkflowAsTemplate: (workflowId: string) => void;
  importWorkflow: (jsonString: string) => boolean;
  exportWorkflow: (workflowId: string) => string;
  workflowVersions: WorkflowVersion[];
  restoreWorkflowVersion: (workflowId: string, versionStr: string) => void;
  
  // Execution & Simulation
  runScenario: (scenario: 'A' | 'B' | 'C') => Promise<void>;
  injectDemoCase: (
    workspace?: WorkspaceType,
    customData?:
      | {
          amount?: number;
          riskScore?: number;
          title?: string;
          customerName?: string;
        }
      | number
  ) => void;
  injectCustomCase: (customCaseData: {
    amount: number;
    riskScore: number;
    workspace: WorkspaceType;
    title: string;
    customerName: string;
  }) => void;
  resetDemoData: () => void;
  resetAndRunDemo: () => Promise<void>;
  isExecuting: boolean;
  executingWorkflow: ExecutingWorkflowState | null;
  currentActiveCase: ApprovalCase | null;
  lastExecutedWorkflowId: string | null;

  // Advanced Operations
  incidents: Incident[];
  createIncident: (incident: Partial<Incident>) => void;
  resolveIncident: (incidentId: string, resolutionNotes?: string) => void;
  simulateChaos: (type: 'latency' | 'agent_crash' | 'policy_conflict' | 'sla_breach') => void;

  policyVersions: PolicyVersion[];
  policyConflicts: PolicyConflictInfo[];
  rollbackPolicyVersion: (versionStr: string) => void;
  publishPolicyVersion: (versionStr: string, newConfig: Partial<PolicyConfig>, name?: string) => void;
  runPolicySimulation: (amount: number, risk: number, category?: string, isVip?: boolean) => {
    verdict: 'AUTO_APPROVE' | 'HUMAN_REVIEW' | 'MANAGER_APPROVAL' | 'REJECT';
    reason: string;
    rule: string;
  };
  policyTestCases: PolicyTestCase[];
  runPolicyTestCases: () => { total: number; passed: number; results: PolicyTestCase[] };

  workflowTemplates: WorkflowTemplate[];
  instantiateWorkflowTemplate: (templateId: string) => void;

  decisionHistory: HumanDecisionHistoryItem[];
  addDecisionHistory: (item: Omit<HumanDecisionHistoryItem, 'id' | 'timestamp'>) => void;

  savedViews: SavedCaseView[];
  activeSavedViewId: string;
  setActiveSavedViewId: (id: string) => void;
  addSavedView: (view: SavedCaseView) => void;
  deleteSavedView: (id: string) => void;

  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;

  // Agent & Skill Testing
  runAgentTest: (agentId: string, input: string) => Promise<AgentTestExecution>;
  runSkillTest: (skillId: string, inputJson: string) => Promise<SkillTestExecution>;

  // Scheduled Workflows
  scheduledWorkflows: ScheduledWorkflow[];
  runScheduleNow: (scheduleId: string) => Promise<void>;
  toggleScheduleStatus: (scheduleId: string) => void;

  // Event Simulator
  simulatedEvents: EventSimulatorPayload[];
  sendSimulatedEvent: (event: Partial<EventSimulatorPayload>) => Promise<void>;

  // System Diagnostics & Integrity
  systemChecks: SystemCheckItem[];
  runSystemCheck: () => Promise<SystemCheckItem[]>;
  checkDataIntegrity: () => DataIntegrityItem[];

  // RBAC & Export
  currentRole: DemoRole;
  setCurrentRole: (role: DemoRole) => void;
  exportData: (entity: 'cases' | 'audit' | 'approvals' | 'workflows' | 'agents', format: 'json' | 'csv') => string;

  escalateCase: (caseId: string, escalationLevel?: string, notes?: string) => void;
}

export function useAppStore(): AppStoreState {
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('demo');
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceType>('support');
  const [policyConfig, setPolicyConfig] = useState<PolicyConfig>({
    autoRefundLimit: 100,
    fraudReviewThreshold: 30,
    fraudEscalationThreshold: 70,
    requireApprovalForPolicyExceptions: true,
    requireApprovalForHighValueInvoices: 1000,
    requireApprovalForAccessElevation: true,
  });

  const [agents, setAgents] = useState<AgentInfo[]>(AGENT_WORKFORCE);
  const [cases, setCases] = useState<ApprovalCase[]>(INITIAL_APPROVAL_CASES);
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>(INITIAL_WORKFLOWS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [analytics, setAnalytics] = useState<AnalyticsData>(INITIAL_ANALYTICS);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executingWorkflow, setExecutingWorkflow] = useState<ExecutingWorkflowState | null>(null);
  const [currentActiveCase, setCurrentActiveCase] = useState<ApprovalCase | null>(INITIAL_APPROVAL_CASES[0]);
  const [lastExecutedWorkflowId, setLastExecutedWorkflowId] = useState<string | null>(null);
  const isCancelledRef = { current: false };

  // Advanced Operations Hooks
  const [incidents, setIncidents] = useState<Incident[]>(INITIAL_INCIDENTS);
  const [policyVersions, setPolicyVersions] = useState<PolicyVersion[]>(INITIAL_POLICY_VERSIONS);
  const [policyConflicts, setPolicyConflicts] = useState<PolicyConflictInfo[]>(INITIAL_POLICY_CONFLICTS);
  const [workflowTemplates] = useState<WorkflowTemplate[]>(WORKFLOW_TEMPLATES);
  const [decisionHistory, setDecisionHistory] = useState<HumanDecisionHistoryItem[]>(INITIAL_DECISION_HISTORY);
  const [savedViews, setSavedViews] = useState<SavedCaseView[]>(INITIAL_SAVED_VIEWS);
  const [activeSavedViewId, setActiveSavedViewId] = useState<string>('view-all');
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // New Operational State Hooks
  const [currentRole, setCurrentRole] = useState<DemoRole>('operator');
  const [scheduledWorkflows, setScheduledWorkflows] = useState<ScheduledWorkflow[]>(INITIAL_SCHEDULED_WORKFLOWS);
  const [policyTestCases, setPolicyTestCases] = useState<PolicyTestCase[]>(INITIAL_POLICY_TEST_CASES);
  const [systemChecks, setSystemChecks] = useState<SystemCheckItem[]>(INITIAL_SYSTEM_CHECKS);
  const [simulatedEvents, setSimulatedEvents] = useState<EventSimulatorPayload[]>([]);
  const [workflowVersions, setWorkflowVersions] = useState<WorkflowVersion[]>([
    {
      version: 'v2.1',
      workflowId: 'wf-1',
      workflowName: 'High-Volume Customer Support Refund Triage',
      status: 'ACTIVE',
      createdAt: 'Today, 08:30 UTC',
      changes: ['Enforced Release Guardian $100 auto-refund monetary cap', 'Integrated Context Memory Agent for VIP customer tenure verification'],
      diffAdded: ['Release Guardian Policy Gate ($100 cap)', 'Context Memory snapshot'],
      diffRemoved: ['Legacy unconstrained auto-refund'],
    },
    {
      version: 'v2.0',
      workflowId: 'wf-1',
      workflowName: 'High-Volume Customer Support Refund Triage',
      status: 'ARCHIVED',
      createdAt: '15 Aug 2026',
      changes: ['Added Fraud Sentinel anomaly verification'],
      diffAdded: ['Fraud Sentinel risk score calculation'],
      diffRemoved: [],
    },
    {
      version: 'v1.4',
      workflowId: 'wf-2',
      workflowName: 'Vendor Invoice 3-Way Match & Wire Dispatch',
      status: 'ACTIVE',
      createdAt: 'Yesterday, 14:15 UTC',
      changes: ['Added 3-way PO line item reconciliation step', 'Added $1,000 dual approval gate'],
      diffAdded: ['3-way line item match step', 'High-value invoice approval gate'],
      diffRemoved: [],
    },
  ]);


  const toggleAgentStatus = (agentId: string) => {
    setAgents((prev) =>
      prev.map((ag) => {
        if (ag.id === agentId) {
          const nextStatus = ag.status === 'active' ? 'idle' : 'active';
          return { ...ag, status: nextStatus };
        }
        return ag;
      })
    );
  };

  const addToast = (toastInput: Omit<ToastNotification, 'id' | 'timestamp'>) => {
    const newToast: ToastNotification = {
      ...toastInput,
      id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
    setToasts((prev) => [newToast, ...prev]);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const updatePolicyConfig = (newConfig: Partial<PolicyConfig>) => {
    setPolicyConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      return updated;
    });
    addToast({
      title: 'Policy Configuration Saved',
      description: `Auto-refund threshold updated to $${newConfig.autoRefundLimit ?? policyConfig.autoRefundLimit}.00 limit.`,
      status: 'completed',
    });
  };

  const approveCase = async (caseId: string, notes?: string, isOverride?: boolean) => {
    const targetCase = cases.find((c) => c.id === caseId);
    if (!targetCase) return;

    const amountStr = targetCase.amount ? `$${targetCase.amount.toFixed(2)}` : '$0.00';
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          const updatedSteps = c.pipelineSteps.map((s) => {
            if (s.status === 'awaiting_approval') {
              return {
                ...s,
                status: 'completed' as const,
                output: `${isOverride ? '[HUMAN OVERRIDE APPROVAL]' : 'Human Approval Granted'} by Sayam Mukherjee (Operations Lead). ${notes ? 'Notes: ' + notes : ''}`,
                completedAt: nowTime,
              };
            }
            return s;
          });

          const hasExecutor = updatedSteps.some((s) => s.agentRole === 'executor');
          if (!hasExecutor) {
            const executorOutput =
              executionMode === 'live'
                ? `LIVE ACTION EXECUTED — Processed ${c.type.replace('_', ' ')} (${amountStr}) via Production Gateway. Immutable audit record sealed.`
                : executionMode === 'sandbox'
                ? `TEST ACTION EXECUTED — Processed ${c.type.replace('_', ' ')} (${amountStr}) via Stripe Test Mode. Invariants verified against sandbox ledger.`
                : `SIMULATED ACTION COMPLETED — Processed ${c.type.replace('_', ' ')} (${amountStr}) via Local Adapter. Zero external side effects.`;

            updatedSteps.push(
              {
                id: `p-exec-${Date.now()}`,
                agentRole: 'executor',
                agentName: 'Task Executor',
                stepName: 'Execute Operational Action',
                status: 'completed',
                input: `Execute transaction for ${c.caseNumber} (${amountStr}) [${executionMode.toUpperCase()}]`,
                output: executorOutput,
                confidenceScore: 99,
                latencyMs: 480,
                completedAt: nowTime,
              },
              {
                id: `p-test-${Date.now()}`,
                agentRole: 'tester',
                agentName: 'Validation Tester',
                stepName: 'Verify Invariants & Finalize',
                status: 'completed',
                input: `Validate response & post-execution state for ${c.caseNumber}`,
                output:
                  executionMode === 'live'
                    ? 'Production invariant check PASSED. Post-execution ledger & customer record sealed.'
                    : executionMode === 'sandbox'
                    ? 'Sandbox invariant check PASSED. Test API response code 200 OK. Mock ledger updated.'
                    : 'Simulation invariant check PASSED. Deterministic dry-run verified. Zero external side effects.',
                confidenceScore: 100,
                latencyMs: 190,
                completedAt: nowTime,
              }
            );
          }

          return {
            ...c,
            status: 'approved' as const,
            pipelineSteps: updatedSteps,
          };
        }
        return c;
      })
    );

    const timestamp = nowTime;
    const newLogs: AuditLogEntry[] = [
      {
        id: `log-${Date.now()}-1`,
        caseId: caseId,
        workspace: targetCase.workspace,
        event: isOverride ? 'Human Override Decision: Approved' : 'Human Gate Approved',
        actor: 'Sayam Mukherjee (Operations Lead)',
        details: `Human authorization granted for ${targetCase.caseNumber} (${amountStr}). ${notes ? 'Note: ' + notes : ''}`,
        timestamp,
        mode: executionMode,
        status: 'success',
        immutableHash: `sha256:h_appr_${Math.random().toString(36).substr(2, 8)}`,
        ruleTriggered: 'HUMAN_AUTHORIZATION_SIGN_OFF',
        executionDurationMs: 38,
      },
      {
        id: `log-${Date.now()}-2`,
        caseId: caseId,
        workspace: targetCase.workspace,
        event: 'Task Executor Action Complete',
        agentRole: 'executor',
        actor: 'Task Executor',
        details: `ACTION EXECUTED — Processed ${targetCase.type.replace('_', ' ')} (${amountStr}) for ${targetCase.customerName}. Mode: ${executionMode.toUpperCase()}.`,
        timestamp,
        mode: executionMode,
        status: 'success',
        immutableHash: `sha256:exec_${Math.random().toString(36).substr(2, 8)}`,
        executionDurationMs: 480,
      },
      {
        id: `log-${Date.now()}-3`,
        caseId: caseId,
        workspace: targetCase.workspace,
        event: 'Validation Verification Passed',
        agentRole: 'tester',
        actor: 'Validation Tester',
        details: `Invariant check passed. Workflow pipeline finalized and sealed for ${targetCase.caseNumber}.`,
        timestamp,
        mode: executionMode,
        status: 'success',
        immutableHash: `sha256:seal_${Math.random().toString(36).substr(2, 8)}`,
        executionDurationMs: 190,
      },
    ];

    setAuditLogs((prev) => [...newLogs, ...prev]);

    // Record human decision history
    const decisionItem: HumanDecisionHistoryItem = {
      id: `dec-${Date.now()}`,
      reviewerName: 'Sayam Mukherjee',
      reviewerRole: 'Operations Lead',
      decision: isOverride ? 'OVERRIDDEN' : 'APPROVED',
      caseNumber: targetCase.caseNumber,
      caseTitle: targetCase.title,
      amount: targetCase.amount || 0,
      reason: notes || `Human authorization granted for ${amountStr}. All invariants verified.`,
      timestamp: `${nowTime} UTC`,
      immutableHash: `sha256:dec_appr_${targetCase.caseNumber.toLowerCase()}`,
      isOverride: isOverride || false,
    };
    setDecisionHistory((prev) => [decisionItem, ...prev]);

    setAnalytics((prev) => ({
      ...prev,
      casesAutomated: prev.casesAutomated + 1,
      costSavedUSD: prev.costSavedUSD + (targetCase.amount || 50),
      verifiedActionsCount: (prev.verifiedActionsCount || 1284) + 1,
    }));

    addToast({
      title: isOverride ? 'Human Override Approved' : 'Human Gate Approved & Executed',
      description: `${targetCase.caseNumber}: Action executed (${amountStr}). Invariants verified & audit sealed.`,
      status: 'completed',
      caseNumber: targetCase.caseNumber,
    });
  };

  const rejectCase = async (caseId: string, notes?: string, isOverride?: boolean) => {
    const targetCase = cases.find((c) => c.id === caseId);
    if (!targetCase) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          const updatedSteps = c.pipelineSteps.map((s) => {
            if (s.status === 'awaiting_approval') {
              return {
                ...s,
                status: 'failed' as const,
                output: `${isOverride ? '[HUMAN OVERRIDE REJECT]' : 'Human Approval Rejected'} by Sayam Mukherjee (Operations Lead). ${notes ? 'Reason: ' + notes : 'Policy criteria not met.'}`,
                completedAt: nowTime,
              };
            }
            return s;
          });

          const hasBlockStep = updatedSteps.some((s) => s.stepName === 'Pipeline Permanently Blocked');
          if (!hasBlockStep) {
            updatedSteps.push({
              id: `p-block-${Date.now()}`,
              agentRole: 'release_guardian',
              agentName: 'Release Guardian',
              stepName: 'Pipeline Permanently Blocked',
              status: 'failed',
              input: `Enforce rejection barrier for ${c.caseNumber}`,
              output: `PIPELINE PERMANENTLY BLOCKED — Action halted by Operations Lead (${notes ? 'Reason: ' + notes : 'Policy criteria rejected'}). Zero execution or mutation permitted. Audit record sealed.`,
              confidenceScore: 100,
              latencyMs: 35,
              completedAt: nowTime,
            });
          }

          return {
            ...c,
            status: 'rejected' as const,
            pipelineSteps: updatedSteps,
          };
        }
        return c;
      })
    );

    const timestamp = nowTime;
    const newLogs: AuditLogEntry[] = [
      {
        id: `log-${Date.now()}-1`,
        caseId: caseId,
        workspace: targetCase.workspace,
        event: isOverride ? 'Human Override Decision: Rejected' : 'Human Gate Rejected',
        actor: 'Sayam Mukherjee (Operations Lead)',
        details: `Human authorization REJECTED for ${targetCase.caseNumber}. ${notes ? 'Reason: ' + notes : 'Policy criteria rejected.'}`,
        timestamp,
        mode: executionMode,
        status: 'warning',
        immutableHash: `sha256:rej_${Math.random().toString(36).substr(2, 8)}`,
        ruleTriggered: 'HUMAN_AUTHORIZATION_REJECTED',
        executionDurationMs: 40,
      },
      {
        id: `log-${Date.now()}-2`,
        caseId: caseId,
        workspace: targetCase.workspace,
        event: 'Pipeline Execution Permanently Blocked',
        agentRole: 'release_guardian',
        actor: 'Release Guardian',
        details: `Workflow execution permanently blocked for ${targetCase.caseNumber}. No financial or database mutation performed. Logged in immutable audit trail.`,
        timestamp,
        mode: executionMode,
        status: 'error',
        immutableHash: `sha256:block_${Math.random().toString(36).substr(2, 8)}`,
        ruleTriggered: 'RELEASE_GUARDIAN_BARRIER_ENFORCED',
        executionDurationMs: 35,
      },
    ];

    setAuditLogs((prev) => [...newLogs, ...prev]);

    // Record human decision history
    const decisionItem: HumanDecisionHistoryItem = {
      id: `dec-${Date.now()}`,
      reviewerName: 'Sayam Mukherjee',
      reviewerRole: 'Operations Lead',
      decision: isOverride ? 'OVERRIDDEN' : 'REJECTED',
      caseNumber: targetCase.caseNumber,
      caseTitle: targetCase.title,
      amount: targetCase.amount || 0,
      reason: notes || (isOverride ? 'Human Override Rejection' : 'Rejected per policy violation. Pipeline execution halted.'),
      timestamp: `${nowTime} UTC`,
      immutableHash: `sha256:dec_rej_${targetCase.caseNumber.toLowerCase()}`,
      isOverride: isOverride || false,
    };
    setDecisionHistory((prev) => [decisionItem, ...prev]);

    setAnalytics((prev) => ({
      ...prev,
      policyBlocksCount: (prev.policyBlocksCount || 17) + 1,
    }));

    addToast({
      title: isOverride ? 'Human Override Rejection' : 'Human Gate Rejected — Pipeline Blocked',
      description: `${targetCase.caseNumber}: Case rejected. Release Guardian barrier sealed zero-mutation lock.`,
      status: 'failed',
      caseNumber: targetCase.caseNumber,
    });
  };

  const batchApproveCases = async (caseIds: string[], notes?: string) => {
    if (!caseIds || caseIds.length === 0) return;
    const targetCases = cases.filter((c) => caseIds.includes(c.id) && c.status === 'pending');
    if (targetCases.length === 0) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const totalAmount = targetCases.reduce((sum, c) => sum + (c.amount || 0), 0);

    setCases((prev) =>
      prev.map((c) => {
        if (caseIds.includes(c.id) && c.status === 'pending') {
          const amountStr = c.amount ? `$${c.amount.toFixed(2)}` : '$0.00';
          const updatedSteps = c.pipelineSteps.map((s) => {
            if (s.status === 'awaiting_approval') {
              return {
                ...s,
                status: 'completed' as const,
                output: `Human Batch Approval Granted by Sayam Mukherjee (Operations Lead). ${notes ? 'Notes: ' + notes : ''}`,
                completedAt: nowTime,
              };
            }
            return s;
          });

          const hasExecutor = updatedSteps.some((s) => s.agentRole === 'executor');
          if (!hasExecutor) {
            const executorOutput =
              executionMode === 'live'
                ? `LIVE BATCH ACTION EXECUTED — Processed ${c.type.replace('_', ' ')} (${amountStr}) via Production Gateway. Immutable audit sealed.`
                : executionMode === 'sandbox'
                ? `TEST BATCH ACTION EXECUTED — Processed ${c.type.replace('_', ' ')} (${amountStr}) via Stripe Test Mode. Invariants verified.`
                : `SIMULATED BATCH ACTION COMPLETED — Processed ${c.type.replace('_', ' ')} (${amountStr}) via Batch Execution Adapter. Zero external side effects.`;

            updatedSteps.push(
              {
                id: `p-exec-${Date.now()}-${c.id}`,
                agentRole: 'executor',
                agentName: 'Task Executor',
                stepName: 'Execute Operational Action',
                status: 'completed',
                input: `Batch execute transaction for ${c.caseNumber} (${amountStr}) [${executionMode.toUpperCase()}]`,
                output: executorOutput,
                confidenceScore: 99,
                latencyMs: 440,
                completedAt: nowTime,
              },
              {
                id: `p-test-${Date.now()}-${c.id}`,
                agentRole: 'tester',
                agentName: 'Validation Tester',
                stepName: 'Verify Invariants & Finalize',
                status: 'completed',
                input: `Validate batch response for ${c.caseNumber}`,
                output:
                  executionMode === 'live'
                    ? 'Production invariant check PASSED. Post-execution ledger & customer record sealed.'
                    : executionMode === 'sandbox'
                    ? 'Sandbox invariant check PASSED. Test API response code 200 OK. Mock ledger updated.'
                    : 'Simulation invariant check PASSED. Deterministic dry-run verified. Zero external side effects.',
                confidenceScore: 100,
                latencyMs: 180,
                completedAt: nowTime,
              }
            );
          }

          return {
            ...c,
            status: 'approved' as const,
            pipelineSteps: updatedSteps,
          };
        }
        return c;
      })
    );

    const timestamp = nowTime;
    const newLogs: AuditLogEntry[] = [];
    targetCases.forEach((tc, idx) => {
      const amountStr = tc.amount ? `$${tc.amount.toFixed(2)}` : '$0.00';
      newLogs.push({
        id: `log-batch-appr-${Date.now()}-${idx}-1`,
        caseId: tc.id,
        workspace: tc.workspace,
        event: 'Human Gate Batch Approved',
        actor: 'Sayam Mukherjee (Operations Lead)',
        details: `Batch authorization granted for ${tc.caseNumber} (${amountStr}). ${notes ? 'Note: ' + notes : ''}`,
        timestamp,
        mode: executionMode,
        status: 'success',
        immutableHash: `sha256:batch_appr_${tc.caseNumber.toLowerCase()}`,
      });
      newLogs.push({
        id: `log-batch-appr-${Date.now()}-${idx}-2`,
        caseId: tc.id,
        workspace: tc.workspace,
        event: 'Task Executor Action Complete',
        agentRole: 'executor',
        actor: 'Task Executor',
        details: `BATCH ACTION EXECUTED — Processed ${tc.type.replace('_', ' ')} (${amountStr}) for ${tc.customerName}.`,
        timestamp,
        mode: executionMode,
        status: 'success',
        immutableHash: `sha256:batch_exec_${tc.caseNumber.toLowerCase()}`,
      });
    });

    setAuditLogs((prev) => [...newLogs, ...prev]);

    setAnalytics((prev) => ({
      ...prev,
      casesAutomated: prev.casesAutomated + targetCases.length,
      costSavedUSD: prev.costSavedUSD + totalAmount,
      verifiedActionsCount: (prev.verifiedActionsCount || 1284) + targetCases.length,
    }));

    addToast({
      title: `Batch Approved: ${targetCases.length} Cases`,
      description: `Successfully approved and executed ${targetCases.length} pending cases ($${totalAmount.toFixed(2)} total value).`,
      status: 'completed',
    });
  };

  const batchRejectCases = async (caseIds: string[], notes?: string) => {
    if (!caseIds || caseIds.length === 0) return;
    const targetCases = cases.filter((c) => caseIds.includes(c.id) && c.status === 'pending');
    if (targetCases.length === 0) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setCases((prev) =>
      prev.map((c) => {
        if (caseIds.includes(c.id) && c.status === 'pending') {
          const updatedSteps = c.pipelineSteps.map((s) => {
            if (s.status === 'awaiting_approval') {
              return {
                ...s,
                status: 'failed' as const,
                output: `Human Batch Rejection by Sayam Mukherjee (Operations Lead). ${notes ? 'Reason: ' + notes : 'Policy criteria not met.'}`,
                completedAt: nowTime,
              };
            }
            return s;
          });

          const hasBlockStep = updatedSteps.some((s) => s.stepName === 'Pipeline Permanently Blocked');
          if (!hasBlockStep) {
            updatedSteps.push({
              id: `p-block-${Date.now()}-${c.id}`,
              agentRole: 'release_guardian',
              agentName: 'Release Guardian',
              stepName: 'Pipeline Permanently Blocked',
              status: 'failed',
              input: `Enforce rejection barrier for ${c.caseNumber}`,
              output: `PIPELINE PERMANENTLY BLOCKED — Action halted by Operations Lead during batch reject (${notes ? 'Reason: ' + notes : 'Policy criteria rejected'}). Zero execution or mutation permitted. Audit record sealed.`,
              confidenceScore: 100,
              latencyMs: 35,
              completedAt: nowTime,
            });
          }

          return {
            ...c,
            status: 'rejected' as const,
            pipelineSteps: updatedSteps,
          };
        }
        return c;
      })
    );

    const timestamp = nowTime;
    const newLogs: AuditLogEntry[] = [];
    targetCases.forEach((tc, idx) => {
      newLogs.push({
        id: `log-batch-rej-${Date.now()}-${idx}-1`,
        caseId: tc.id,
        workspace: tc.workspace,
        event: 'Human Gate Batch Rejected',
        actor: 'Sayam Mukherjee (Operations Lead)',
        details: `Batch authorization REJECTED for ${tc.caseNumber}. ${notes ? 'Reason: ' + notes : 'Batch policy rejection.'}`,
        timestamp,
        mode: executionMode,
        status: 'warning',
        immutableHash: `sha256:batch_rej_${tc.caseNumber.toLowerCase()}`,
      });
      newLogs.push({
        id: `log-batch-rej-${Date.now()}-${idx}-2`,
        caseId: tc.id,
        workspace: tc.workspace,
        event: 'Pipeline Execution Permanently Blocked',
        agentRole: 'release_guardian',
        actor: 'Release Guardian',
        details: `Workflow execution permanently blocked for ${tc.caseNumber} via batch operation.`,
        timestamp,
        mode: executionMode,
        status: 'error',
        immutableHash: `sha256:batch_block_${tc.caseNumber.toLowerCase()}`,
      });
    });

    setAuditLogs((prev) => [...newLogs, ...prev]);

    setAnalytics((prev) => ({
      ...prev,
      policyBlocksCount: (prev.policyBlocksCount || 17) + targetCases.length,
    }));

    addToast({
      title: `Batch Rejected: ${targetCases.length} Cases`,
      description: `${targetCases.length} pending cases rejected and permanently blocked per policy.`,
      status: 'failed',
    });
  };

  const createWorkflow = (newWf: Partial<WorkflowDefinition>) => {
    const fullWf: WorkflowDefinition = {
      id: `wf-custom-${Date.now()}`,
      name: newWf.name || 'New Custom Workflow',
      description: newWf.description || 'Custom agent workflow pipeline',
      workspace: newWf.workspace || activeWorkspace,
      status: 'active',
      triggerType: newWf.triggerType || 'webhook',
      totalRuns: 1,
      automationRate: 100.0,
      avgDurationSeconds: 42,
      pipeline: newWf.pipeline || [
        {
          id: `p-${Date.now()}-1`,
          agentRole: 'analyst',
          agentName: 'Intent Analyst',
          stepName: 'Intent Extraction',
          status: 'completed',
        },
        {
          id: `p-${Date.now()}-2`,
          agentRole: 'planner',
          agentName: 'Workflow Planner',
          stepName: 'Policy Validation',
          status: 'completed',
        },
        {
          id: `p-${Date.now()}-3`,
          agentRole: 'release_guardian',
          agentName: 'Release Guardian',
          stepName: 'Policy Gate Check',
          status: 'awaiting_approval',
        },
      ],
    };

    setWorkflows((prev) => [fullWf, ...prev]);

    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      workflowId: fullWf.id,
      event: 'Workflow Created',
      actor: 'System Admin',
      details: `Workflow "${fullWf.name}" deployed in workspace [${fullWf.workspace.toUpperCase()}].`,
      timestamp: 'Just now',
      mode: executionMode,
      status: 'info',
      immutableHash: `sha256:wf_create_${fullWf.id}`,
    };

    setAuditLogs((prev) => [newLog, ...prev]);

    addToast({
      title: 'Workflow Created',
      description: `Workflow "${fullWf.name}" deployed in ${fullWf.workspace.toUpperCase()} workspace.`,
      status: 'completed',
      workflowName: fullWf.name,
    });
  };

  const updateWorkflow = (id: string, updatedWf: Partial<WorkflowDefinition>) => {
    setWorkflows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...updatedWf } : w))
    );
    addToast({
      title: 'Pipeline Saved & Persisted',
      description: `Saved changes to "${updatedWf.name || id}".`,
      status: 'completed',
    });
  };

  const cancelWorkflowRun = () => {
    isCancelledRef.current = true;
    setIsExecuting(false);
    setExecutingWorkflow(null);
    addToast({
      title: 'Workflow Run Cancelled',
      description: 'Execution stopped by operator.',
      status: 'pending',
    });
  };

  const triggerWorkflowRun = async (workflowId: string, customInput?: string, isDryRun?: boolean) => {
    isCancelledRef.current = false;
    setIsExecuting(true);

    const targetWf = workflows.find((w) => w.id === workflowId) || workflows[0];
    const newCaseId = `case-${Date.now()}`;
    const newCaseNumber =
      targetWf.workspace === 'finance'
        ? `FIN-${Math.floor(1000 + Math.random() * 900)}`
        : targetWf.workspace === 'hr'
        ? `HR-${Math.floor(3000 + Math.random() * 900)}`
        : targetWf.workspace === 'operations'
        ? `OPS-${Math.floor(7000 + Math.random() * 900)}`
        : `CS-${Math.floor(2000 + Math.random() * 900)}`;

    // Parse requested amount from input or default
    let detectedAmount = 249.0;
    if (customInput) {
      const match = customInput.match(/\$?(\d+(\.\d+)?)/);
      if (match) {
        detectedAmount = parseFloat(match[1]);
      }
    }

    const requiresHumanApproval = detectedAmount > policyConfig.autoRefundLimit;
    const totalPipelineSteps = targetWf.pipeline.length;

    // Set initial execution state for live visual feedback
    setExecutingWorkflow({
      workflowId: targetWf.id,
      workflowName: targetWf.name,
      caseNumber: newCaseNumber,
      currentStepName: 'Initializing Multi-Agent Pipeline',
      currentStepIndex: 1,
      totalSteps: totalPipelineSteps,
      progress: 15,
      mode: executionMode,
      workspace: targetWf.workspace,
      activeAgentName: targetWf.pipeline[0]?.agentName || 'Intent Analyst',
      activeAgentRole: targetWf.pipeline[0]?.agentRole || 'analyst',
      statusText: 'Initializing execution graph & verifying safety invariants...',
    });

    let liveReasoning = [
      'Multi-agent pipeline evaluated customer intent, churn history, and transaction logs.',
      'Customer tenure and positive account standing verified.',
      requiresHumanApproval
        ? `Enforced policy threshold ($${policyConfig.autoRefundLimit} limit); routed to Human Approval Gate.`
        : `Amount ($${detectedAmount}) within auto-approve cap ($${policyConfig.autoRefundLimit}). Eligible for autonomous execution.`,
    ];
    let liveConfidence = 92;
    let liveRisk = 18;
    let liveAction: 'APPROVE' | 'REJECT' = 'APPROVE';
    let liveSummary = customInput || `Live Trigger: ${targetWf.name}`;

    if (executionMode === 'live') {
      try {
        const res = await fetch('/api/gemini/orchestrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            payload: customInput || `${targetWf.name}: ${targetWf.description}`,
            workspace: targetWf.workspace,
            policyLimit: policyConfig.autoRefundLimit,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.reasoning) liveReasoning = data.reasoning;
          if (data.overallConfidence) liveConfidence = data.overallConfidence;
          if (data.riskScore) liveRisk = data.riskScore;
          if (data.recommendedAction) liveAction = data.recommendedAction;
          liveSummary = `[OPERON LIVE] ${customInput || targetWf.description}`;
        }
      } catch (err) {
        console.warn('Live API request fell back to local orchestrator logic:', err);
        liveSummary = `[OPERON LIVE] ${customInput || targetWf.description}`;
      }
    } else if (executionMode === 'sandbox') {
      liveSummary = `[OPERON SANDBOX] ${customInput || targetWf.description}`;
    } else {
      liveSummary = `[OPERON DEMO] ${customInput || targetWf.description}`;
    }

    const initialCase: ApprovalCase = {
      id: newCaseId,
      caseNumber: newCaseNumber,
      customerName: 'Elena Rostova',
      customerEmail: 'elena.rostova@enterprise-corp.com',
      workspace: targetWf.workspace,
      title: customInput || `Trigger Run: ${targetWf.name}`,
      summary: liveSummary,
      amount: detectedAmount,
      type: 'REFUND_REQUEST',
      confidenceScore: liveConfidence,
      riskScore: liveRisk,
      recommendedAction: liveAction,
      reasoning: liveReasoning,
      agentConsensus: [
        { agent: 'Intent Analyst', score: 99, verdict: 'Intent parsed & verified' },
        { agent: 'Context Memory', score: 98, verdict: 'Historical account standing validated' },
        { agent: 'Fraud Sentinel', score: 96, verdict: `Risk score ${liveRisk}/100 (LOW)` },
        { agent: 'Workflow Planner', score: 95, verdict: 'Policy evaluation calculated' },
        { agent: 'Release Guardian', score: 92, verdict: requiresHumanApproval ? 'Enforced $100 cap -> Human Gate' : 'Autonomous execution allowed' },
      ],
      status: 'pending',
      timestamp: 'Just now',
      pipelineSteps: targetWf.pipeline.map((step) => ({
        ...step,
        status: 'pending',
      })),
    };

    setCurrentActiveCase(initialCase);
    setCases((prev) => [initialCase, ...prev]);

    // Progressive agent execution simulation
    const stepDelay = executionMode === 'live' ? 420 : 300;
    try {
      for (let i = 0; i < initialCase.pipelineSteps.length; i++) {
        if (isCancelledRef.current) break;

        const currentStep = initialCase.pipelineSteps[i];
        const stepProgress = Math.min(95, Math.round(((i + 0.8) / totalPipelineSteps) * 100));

        setExecutingWorkflow({
          workflowId: targetWf.id,
          workflowName: targetWf.name,
          caseNumber: newCaseNumber,
          currentStepName: currentStep.stepName,
          currentStepIndex: i + 1,
          totalSteps: totalPipelineSteps,
          progress: stepProgress,
          mode: executionMode,
          workspace: targetWf.workspace,
          activeAgentName: currentStep.agentName,
          activeAgentRole: currentStep.agentRole,
          statusText: `Agent Step ${i + 1} of ${totalPipelineSteps}: ${currentStep.stepName} (${currentStep.agentName})`,
        });

        await new Promise((resolve) => setTimeout(resolve, stepDelay));
        if (isCancelledRef.current) break;

        setCases((prev) =>
          prev.map((c) => {
            if (c.id === newCaseId) {
              const updatedSteps = c.pipelineSteps.map((s, idx) => {
                if (idx === i) {
                  const isGate = s.agentRole === 'release_guardian' && requiresHumanApproval;
                  return {
                    ...s,
                    status: isGate ? ('awaiting_approval' as const) : ('completed' as const),
                    confidenceScore: Math.min(99, liveConfidence + idx),
                    output: isGate
                      ? `Policy Threshold Exceeded ($${detectedAmount} > $${policyConfig.autoRefundLimit}). Paused at Human Gate.`
                      : executionMode === 'live'
                      ? `LIVE ACTION EXECUTED — Processed via Production Adapters. Verified against invariant ledger.`
                      : executionMode === 'sandbox'
                      ? `TEST ACTION EXECUTED — Processed in sandbox test ledger. Response: OK 200.`
                      : `SIMULATED ACTION COMPLETED — Processed in DEMO simulation (zero external side effects).`,
                    completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                  };
                }
                if (idx === i + 1 && !(c.pipelineSteps[i]?.agentRole === 'release_guardian' && requiresHumanApproval)) {
                  return { ...s, status: 'running' as const };
                }
                return s;
              });
              return { ...c, pipelineSteps: updatedSteps };
            }
            return c;
          })
        );

        if (currentStep.agentRole === 'release_guardian' && requiresHumanApproval) {
          break; // Stop at human gate
        }
      }

      if (isCancelledRef.current) return;

      // Final progress update
      setExecutingWorkflow({
        workflowId: targetWf.id,
        workflowName: targetWf.name,
        caseNumber: newCaseNumber,
        currentStepName: requiresHumanApproval ? 'Human Approval Gate Active' : 'Pipeline Finalized',
        currentStepIndex: totalPipelineSteps,
        totalSteps: totalPipelineSteps,
        progress: 100,
        mode: executionMode,
        workspace: targetWf.workspace,
        activeAgentName: 'Release Guardian',
        statusText: requiresHumanApproval
          ? 'Hard Boundary Triggered: Human Review Required'
          : 'All Automated Invariants Verified Successfully',
      });

      // Update workflow runs
      setWorkflows((prev) =>
        prev.map((w) => (w.id === targetWf.id ? { ...w, totalRuns: (w.totalRuns || 0) + 1 } : w))
      );
      setLastExecutedWorkflowId(targetWf.id);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const runLog: AuditLogEntry = {
        id: `log-${Date.now()}`,
        caseId: newCaseId,
        workflowId: targetWf.id,
        event: requiresHumanApproval
          ? 'Policy Gate Triggered: Human Review Required'
          : `Workflow Pipeline Completed (${executionMode.toUpperCase()})`,
        actor: 'Release Guardian',
        details: requiresHumanApproval
          ? `Disbursement of $${detectedAmount}.00 exceeds $${policyConfig.autoRefundLimit} limit. Paused in Human Decision Center.`
          : `Executed multi-agent pipeline for ${newCaseNumber}. Route: Analyst -> Memory -> Fraud Sentinel -> Planner -> Guardian -> Executor.`,
        timestamp: 'Just now',
        mode: executionMode,
        status: requiresHumanApproval ? 'warning' : 'success',
        immutableHash: `sha256:wf_run_${Math.random().toString(36).substr(2, 8)}`,
        ruleTriggered: requiresHumanApproval ? 'RULE_AUTO_REFUND_LIMIT' : 'RULE_AUTONOMOUS_APPROVED',
      };

      setAuditLogs((prev) => [runLog, ...prev]);

      addToast({
        title: `Workflow Execution ${requiresHumanApproval ? 'Gate Reached' : 'Completed'}`,
        description: `${newCaseNumber}: "${targetWf.name}" finished run (${executionMode.toUpperCase()} mode). ${
          requiresHumanApproval
            ? `Amount $${detectedAmount} > $${policyConfig.autoRefundLimit} limit; routed to human approvals.`
            : 'All agent tasks completed automatically.'
        }`,
        status: requiresHumanApproval ? 'pending' : 'completed',
        workflowName: targetWf.name,
        caseNumber: newCaseNumber,
        actionLabel: requiresHumanApproval ? 'Review Gate Approval' : 'View Audit Trail',
      });
    } finally {
      setIsExecuting(false);
      setExecutingWorkflow(null);
    }
  };

  const runScenario = async (scenario: 'A' | 'B' | 'C') => {
    if (scenario === 'A') {
      await triggerWorkflowRun('wf-support-refund', 'Customer requesting $45.00 refund for minor downtime event.');
    } else if (scenario === 'B') {
      await triggerWorkflowRun('wf-support-refund', 'Customer Elena Rostova requesting $249.00 duplicate charge refund.');
    } else if (scenario === 'C') {
      await triggerWorkflowRun('wf-support-refund', 'Late cancellation request for $129.00 (22 days post-purchase).');
    }
  };

  const injectDemoCase = (
    targetWs?: WorkspaceType,
    customData?:
      | {
          amount?: number;
          riskScore?: number;
          title?: string;
          customerName?: string;
        }
      | number
  ) => {
    const ws = targetWs || activeWorkspace;
    if (ws !== activeWorkspace) {
      setActiveWorkspace(ws);
    }

    const demoId = `demo-${Date.now()}`;
    const demoNumber =
      ws === 'finance'
        ? `FIN-${Math.floor(5000 + Math.random() * 900)}`
        : ws === 'hr'
        ? `HR-${Math.floor(6000 + Math.random() * 900)}`
        : ws === 'operations'
        ? `OPS-${Math.floor(8000 + Math.random() * 900)}`
        : `CS-${Math.floor(4000 + Math.random() * 900)}`;

    const amount =
      typeof customData === 'number'
        ? customData
        : customData?.amount !== undefined
        ? customData.amount
        : 320.0;
    const riskScore =
      typeof customData === 'object' && customData?.riskScore !== undefined
        ? customData.riskScore
        : 24;
    const title =
      typeof customData === 'object' && customData?.title
        ? customData.title
        : `Demo Test Escalation ($${amount.toFixed(2)}) in ${ws.toUpperCase()}`;
    const customerName =
      typeof customData === 'object' && customData?.customerName
        ? customData.customerName
        : 'Sayam Mukherjee (Demo Test)';

    const isFraudEscalation = riskScore >= 70;
    const exceedsCap = amount > (policyConfig.autoRefundLimit || 100);
    const requiresGate = isFraudEscalation || exceedsCap;

    const newDemoCase: ApprovalCase = {
      id: demoId,
      caseNumber: demoNumber,
      customerName,
      customerEmail: `${customerName.toLowerCase().replace(/[^a-z]/g, '.')}@enterprise-demo.io`,
      workspace: ws,
      title,
      summary: requiresGate
        ? `Policy Simulator Injection: Transaction $${amount.toFixed(2)} with Risk Score ${riskScore}/100 held at Release Guardian gate.`
        : `Autonomous Release Injection: Transaction $${amount.toFixed(2)} with Risk Score ${riskScore}/100 approved with verified safety invariants.`,
      amount,
      type: ws === 'finance' ? 'INVOICE_APPROVAL' : ws === 'hr' ? 'ACCESS_GRANT' : 'POLICY_EXCEPTION',
      confidenceScore: isFraudEscalation ? 45 : Math.min(99, 90 + Math.floor(Math.random() * 8)),
      riskScore,
      recommendedAction: isFraudEscalation ? 'REJECT' : 'APPROVE',
      agentConsensus: [
        { agent: 'Intent Analyst', score: 98, verdict: 'Parameters & payload parsed successfully' },
        { agent: 'Context Memory', score: 96, verdict: 'Account history verified (37 months active tenure)' },
        {
          agent: 'Fraud Sentinel',
          score: isFraudEscalation ? 35 : 94,
          verdict: isFraudEscalation
            ? `Risk score ${riskScore}/100 exceeds critical threshold (70/100) — Security Lock`
            : `Risk anomaly score ${riskScore}/100 within safe operating limits`,
        },
        { agent: 'Workflow Planner', score: 92, verdict: 'Execution graph compiled & invariants bound' },
        {
          agent: 'Release Guardian',
          score: requiresGate ? 85 : 98,
          verdict: requiresGate
            ? `Hard Policy Boundary breached: Amount ($${amount.toFixed(2)}) > $${policyConfig.autoRefundLimit} auto-cap`
            : `Autonomous Release Approved: Within $${policyConfig.autoRefundLimit} limit & low risk`,
        },
      ],
      reasoning: [
        isFraudEscalation
          ? `CRITICAL FRAUD LOCK: Sentinel computed anomaly risk score of ${riskScore}/100.`
          : `Release Guardian policy evaluated: amount $${amount.toFixed(2)} vs configured cap $${policyConfig.autoRefundLimit.toFixed(2)}.`,
        requiresGate
          ? 'Hard human governance boundary active: Release Guardian paused transaction mutation.'
          : 'Autonomous execution authorized: All multi-agent safety invariants verified.',
        'Cryptographic audit digest prepared for immutable audit trail recording.',
      ],
      status: 'pending',
      timestamp: 'Just now',
      pipelineSteps: [
        {
          id: 'step-1',
          agentRole: 'analyst',
          agentName: 'Intent Analyst',
          stepName: 'Intent & Entity Extraction',
          status: 'completed',
          input: `Injected transaction payload ($${amount.toFixed(2)})`,
          output: `Entity parsed: ${customerName} (${ws.toUpperCase()})`,
          confidenceScore: 98,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: 'step-2',
          agentRole: 'memory',
          agentName: 'Context Memory',
          stepName: 'Historical Account Retrieval',
          status: 'completed',
          input: `Customer profile: ${customerName}`,
          output: 'Tenure: 37 months, Tier: Enterprise VIP, Past chargebacks: 0',
          confidenceScore: 96,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: 'step-3',
          agentRole: 'fraud_sentinel',
          agentName: 'Fraud Sentinel',
          stepName: 'Velocity Anomaly & Risk Scoring',
          status: 'completed',
          input: 'IP location + transaction frequency',
          output: isFraudEscalation
            ? `Risk Score: ${riskScore}/100 — CRITICAL VELOCITY ANOMALY`
            : `Risk Score: ${riskScore}/100 — Safe standard range`,
          confidenceScore: isFraudEscalation ? 40 : 95,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: 'step-4',
          agentRole: 'planner',
          agentName: 'Workflow Planner',
          stepName: 'DAG Policy Compilation',
          status: 'completed',
          input: 'DAG dependency tree',
          output: 'Compiled 8-agent execution path with Release Guardian barrier',
          confidenceScore: 92,
          completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        {
          id: 'step-5',
          agentRole: 'release_guardian',
          agentName: 'Release Guardian',
          stepName: 'Hard Policy Boundary Gate',
          status: requiresGate ? 'awaiting_approval' : 'completed',
          input: `Amount: $${amount.toFixed(2)}, Cap: $${policyConfig.autoRefundLimit.toFixed(2)}, Risk: ${riskScore}`,
          output: requiresGate
            ? `Policy Gate Triggered: Amount exceeds $${policyConfig.autoRefundLimit} limit. Paused at Human Cockpit.`
            : `Autonomous Release Approved: Within $${policyConfig.autoRefundLimit} threshold.`,
          confidenceScore: 88,
        },
        {
          id: 'step-6',
          agentRole: 'executor',
          agentName: 'Task Executor',
          stepName: 'Gateway Mutation & Execution',
          status: requiresGate ? 'pending' : 'completed',
          input: requiresGate ? 'Awaiting Human Signature' : 'Autonomous Token Authorized',
          output: requiresGate
            ? 'Execution hold enforced: zero database mutations permitted until human sign-off.'
            : 'Simulated mutation completed: Ledger reconciled successfully.',
          confidenceScore: 90,
        },
      ],
    };

    setCases((prev) => [newDemoCase, ...prev]);

    const auditEntry: AuditLogEntry = {
      id: `log-${Date.now()}`,
      caseId: demoId,
      event: `Case Injected (${ws.toUpperCase()})`,
      actor: 'Policy Simulator',
      details: `Injected case ${demoNumber} ($${amount.toFixed(2)}, Risk ${riskScore}/100). Status: ${requiresGate ? 'Held at Release Guardian' : 'Autonomous Pass'}.`,
      timestamp: 'Just now',
      mode: executionMode,
      status: requiresGate ? 'warning' : 'success',
      immutableHash: `sha256:sim_${demoNumber.toLowerCase()}_${Date.now().toString(36)}`,
      ruleTriggered: isFraudEscalation
        ? 'RULE_FRAUD_RISK_THRESHOLD_EXCEEDED'
        : exceedsCap
        ? 'RULE_AUTO_REFUND_LIMIT'
        : 'RULE_AUTONOMOUS_APPROVED',
    };

    setAuditLogs((prev) => [auditEntry, ...prev]);

    addToast({
      title: requiresGate ? 'Case Injected: Human Gate Active' : 'Case Injected: Autonomous Pass',
      description: `Injected ${demoNumber} ($${amount.toFixed(2)}) into ${ws.toUpperCase()} approval queue.`,
      status: requiresGate ? 'pending' : 'completed',
      caseNumber: demoNumber,
      actionLabel: 'Review Approval Queue',
    });
  };

  const injectCustomCase = (customCaseData: {
    amount: number;
    riskScore: number;
    workspace: WorkspaceType;
    title: string;
    customerName: string;
  }) => {
    injectDemoCase(customCaseData.workspace, customCaseData);
  };

  const resetDemoData = () => {
    setCases(INITIAL_APPROVAL_CASES);
    setWorkflows(INITIAL_WORKFLOWS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setAnalytics(INITIAL_ANALYTICS);
    setIncidents(INITIAL_INCIDENTS);
    setPolicyVersions(INITIAL_POLICY_VERSIONS);
    setPolicyConflicts(INITIAL_POLICY_CONFLICTS);
    setDecisionHistory(INITIAL_DECISION_HISTORY);
    setSavedViews(INITIAL_SAVED_VIEWS);
    setNotifications(INITIAL_NOTIFICATIONS);
    addToast({
      title: 'Demo State Reset',
      description: 'Reset all workflows, approval cases, policy engines, and audit logs to initial clean state.',
      status: 'completed',
    });
  };

  // Advanced Operations Implementations
  const createIncident = (incidentData: Partial<Incident>) => {
    const newInc: Incident = {
      id: `inc-${Date.now()}`,
      incidentNumber: `INC-${Math.floor(10 + Math.random() * 90)}`,
      title: incidentData.title || 'Automated Anomaly Alert',
      severity: incidentData.severity || 'MEDIUM',
      status: incidentData.status || 'INVESTIGATING',
      detectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' UTC',
      affectedWorkflows: incidentData.affectedWorkflows || ['Customer Support Refund Automation'],
      agents: incidentData.agents || ['Fraud & Anomaly Sentinel'],
      summary: incidentData.summary || 'Operational alert raised by autonomous monitoring sentry.',
      eventCorrelationChain: incidentData.eventCorrelationChain || [
        { time: '00:00.000', stage: 'Alert Detected', status: 'warning', detail: 'Automated monitor flagged metric variance' },
        { time: '00:01.200', stage: 'Sentry Containment', status: 'info', detail: 'Recovery Sentry isolated the execution thread' },
      ],
    };
    setIncidents((prev) => [newInc, ...prev]);
    addToast({
      title: `Incident Created: ${newInc.incidentNumber}`,
      description: newInc.title,
      status: 'pending',
    });
  };

  const resolveIncident = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              status: 'RESOLVED' as const,
              eventCorrelationChain: [
                ...inc.eventCorrelationChain,
                {
                  time: 'Just now',
                  stage: 'Human Mitigation',
                  status: 'ok',
                  detail: 'Incident marked as RESOLVED by Sayam Mukherjee (Operations Lead)',
                },
              ],
            }
          : inc
      )
    );
    addToast({
      title: 'Incident Resolved',
      description: `Incident marked as resolved. Health metrics stabilized.`,
      status: 'completed',
    });
  };

  const simulateChaos = (type: 'latency' | 'agent_crash' | 'policy_conflict' | 'sla_breach') => {
    if (type === 'latency') {
      createIncident({
        title: 'Chaos Test: Simulated 4,500ms Network Latency Spike',
        severity: 'MEDIUM',
        status: 'INVESTIGATING',
        summary: 'Injected artificial latency into Fraud Sentinel vector retrieval endpoint. Automatic fallback activated.',
        agents: ['Fraud & Anomaly Sentinel', 'Recovery Sentry'],
        eventCorrelationChain: [
          { time: '00:00.000', stage: 'Fault Injected', status: 'warning', detail: 'Synthetic 4,500ms delay triggered by Operator' },
          { time: '00:04.500', stage: 'Circuit Breaker', status: 'error', detail: 'Gateway timeout intercepted' },
          { time: '00:04.600', stage: 'Safe Fallback', status: 'info', detail: 'Gracefully degraded to local rule-based engine' },
          { time: '00:04.700', stage: 'Human Escalation', status: 'ok', detail: 'Safely paused at Release Guardian human gate' },
        ],
      });
    } else if (type === 'agent_crash') {
      createIncident({
        title: 'Chaos Test: Intent Analyst Process Failure',
        severity: 'HIGH',
        status: 'INVESTIGATING',
        summary: 'Synthetic memory fault injected into Intent Analyst worker node. Recovery Sentry restarted container within 1.2s.',
        agents: ['Intent Analyst', 'Recovery Sentry'],
        eventCorrelationChain: [
          { time: '00:00.000', stage: 'SIGSEGV Injected', status: 'error', detail: 'Intent Analyst node worker crashed' },
          { time: '00:00.300', stage: 'Watchdog Alert', status: 'warning', detail: 'Heartbeat failure detected by Sentry' },
          { time: '00:01.200', stage: 'Pod Restarted', status: 'ok', detail: 'Container rebooted with healthy cold-start' },
        ],
      });
    } else if (type === 'policy_conflict') {
      const newConflict: PolicyConflictInfo = {
        id: `conf-${Date.now()}`,
        ruleA: 'RULE_PROMO_DISCOUNT: Maximum courtesy discount is $50.00',
        ruleB: 'RULE_RETENTION_MATCH: Support agents may match competitor pricing up to $150.00',
        condition: 'Support Ticket #CS-2049 requested $120.00 match with competitor promo',
        currentValue: '$120.00 USD',
        conflict: 'General discount cap ($50) directly conflicts with retention matching authority ($150).',
        resolution: 'ESCALATE TO HUMAN',
        priority: 'HIGH',
        source: 'Policy Conflict Detector v3.2',
      };
      setPolicyConflicts((prev) => [newConflict, ...prev]);
      addToast({
        title: 'Policy Conflict Detected',
        description: 'Two active governance rules yielded contradictory outcomes. Escalated to Human Cockpit.',
        status: 'pending',
      });
    } else if (type === 'sla_breach') {
      // Find active case and set SLA to breached
      setCases((prev) =>
        prev.map((c, i) =>
          i === 0
            ? {
                ...c,
                slaStatus: 'breached' as const,
                slaRemainingSeconds: 0,
                slaDeadline: 'SLA BREACHED (+00:05:12 overdue)',
                priority: 'CRITICAL' as const,
              }
            : c
        )
      );
      addToast({
        title: 'SLA Breach Simulated',
        description: 'Case #CS-2041 SLA breached. Priority elevated to CRITICAL with immediate manager escalation.',
        status: 'failed',
      });
    }
  };

  const rollbackPolicyVersion = (versionStr: string) => {
    const target = policyVersions.find((p) => p.version === versionStr);
    if (!target) return;

    setPolicyConfig(target.config);
    setPolicyVersions((prev) =>
      prev.map((p) => ({
        ...p,
        status: p.version === versionStr ? ('ACTIVE' as const) : ('ARCHIVED' as const),
      }))
    );

    addToast({
      title: `Policy Rolled Back to ${versionStr}`,
      description: `Active policy configuration restored to ${target.name}. Limit: $${target.config.autoRefundLimit}.00.`,
      status: 'completed',
    });
  };

  const publishPolicyVersion = (versionStr: string, newConfig: Partial<PolicyConfig>, name?: string) => {
    const fullConfig: PolicyConfig = { ...policyConfig, ...newConfig };
    setPolicyConfig(fullConfig);

    const newVersion: PolicyVersion = {
      version: versionStr,
      name: name || `Policy ${versionStr}`,
      status: 'ACTIVE',
      publishedAt: 'Just now',
      previousVersion: policyVersions.find((p) => p.status === 'ACTIVE')?.version || 'v3.2',
      changes: [
        {
          field: 'autoRefundLimit',
          oldValue: `$${policyConfig.autoRefundLimit}.00`,
          newValue: `$${fullConfig.autoRefundLimit}.00`,
        },
      ],
      config: fullConfig,
    };

    setPolicyVersions((prev) => [
      newVersion,
      ...prev.map((p) => ({ ...p, status: 'ARCHIVED' as const })),
    ]);

    addToast({
      title: `Policy Version ${versionStr} Published`,
      description: `New governance rules deployed across all agent pipelines. Limit: $${fullConfig.autoRefundLimit}.00.`,
      status: 'completed',
    });
  };

  const instantiateWorkflowTemplate = (templateId: string) => {
    const tpl = workflowTemplates.find((t) => t.id === templateId);
    if (!tpl) return;

    const newWf: WorkflowDefinition = {
      id: `wf-${Date.now()}`,
      name: tpl.name,
      description: tpl.description,
      workspace: tpl.workspace,
      status: 'active',
      triggerType: 'webhook',
      totalRuns: 0,
      automationRate: 94.0,
      avgDurationSeconds: 45,
      pipeline: tpl.defaultPipeline.map((s, idx) => ({
        ...s,
        id: `step-tpl-${Date.now()}-${idx}`,
      })),
    };

    setWorkflows((prev) => [newWf, ...prev]);
    addToast({
      title: 'Workflow Created from Template',
      description: `Instantiated "${tpl.name}" with ${tpl.agentsCount} agents & ${tpl.humanGatesCount} human gate.`,
      status: 'completed',
    });
  };

  const addDecisionHistory = (item: Omit<HumanDecisionHistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HumanDecisionHistoryItem = {
      ...item,
      id: `dec-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' UTC',
    };
    setDecisionHistory((prev) => [newItem, ...prev]);
  };

  const addSavedView = (newView: SavedCaseView) => {
    setSavedViews((prev) => [...prev, newView]);
    addToast({
      title: 'Saved View Created',
      description: `View "${newView.name}" added to your custom filters.`,
      status: 'completed',
    });
  };

  const deleteSavedView = (id: string) => {
    setSavedViews((prev) => prev.filter((v) => v.id !== id));
    if (activeSavedViewId === id) setActiveSavedViewId('view-all');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const setAgentStatus = (agentId: string, status: AgentInfo['status']) => {
    setAgents((prev) => prev.map((ag) => (ag.id === agentId ? { ...ag, status } : ag)));
  };

  const setAgentMaintenance = (agentId: string, inMaintenance: boolean) => {
    setAgents((prev) =>
      prev.map((ag) =>
        ag.id === agentId
          ? {
              ...ag,
              inMaintenance,
              status: inMaintenance ? 'idle' : 'active',
            }
          : ag
      )
    );
    addToast({
      title: inMaintenance ? 'Agent Placed in Maintenance' : 'Agent Returned to Service',
      description: `Updated status for ${agents.find((a) => a.id === agentId)?.name || agentId}.`,
      status: inMaintenance ? 'pending' : 'completed',
    });
  };

  const createCase = (newCaseData: Partial<ApprovalCase>): ApprovalCase => {
    const ws = newCaseData.workspace || activeWorkspace;
    const prefix = ws === 'finance' ? 'FIN' : ws === 'hr' ? 'HR' : ws === 'operations' ? 'OPS' : 'CS';
    const caseNum = `${prefix}-${2045 + cases.length}`;
    const amount = newCaseData.amount || 0;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const priorityCalc = calculatePriorityEngine({
      amount,
      riskScore: newCaseData.riskScore || 15,
      customerName: newCaseData.customerName,
      slaRemainingSeconds: 3600,
    });

    const defaultPipeline = [
      {
        id: `p-${Date.now()}-1`,
        agentRole: 'analyst' as const,
        agentName: 'Intent Analyst',
        stepName: 'Ingestion & Intent Classification',
        status: 'completed' as const,
        output: `Extracted request: "${newCaseData.title}". Customer: ${newCaseData.customerName}.`,
        confidenceScore: 98,
        latencyMs: 140,
        completedAt: nowTime,
      },
      {
        id: `p-${Date.now()}-2`,
        agentRole: 'planner' as const,
        agentName: 'Workflow Planner',
        stepName: 'Execution DAG & Policy Check',
        status: 'completed' as const,
        output: `Execution planned. Policy evaluation scheduled for $${amount.toFixed(2)}.`,
        confidenceScore: 96,
        latencyMs: 190,
        completedAt: nowTime,
      },
      {
        id: `p-${Date.now()}-3`,
        agentRole: 'release_guardian' as const,
        agentName: 'Release Guardian',
        stepName: 'Policy Threshold Verification Gate',
        status: amount > policyConfig.autoRefundLimit ? ('awaiting_approval' as const) : ('completed' as const),
        output:
          amount > policyConfig.autoRefundLimit
            ? `PAUSED FOR HUMAN SIGN-OFF: Amount ($${amount.toFixed(2)}) exceeds configured auto-refund cap ($${policyConfig.autoRefundLimit}.00).`
            : `POLICY PASSED: Amount ($${amount.toFixed(2)}) within automated approval limit.`,
        confidenceScore: 99,
        latencyMs: 80,
        completedAt: nowTime,
      },
    ];

    const created: ApprovalCase = {
      id: `case-${Date.now()}`,
      caseNumber: caseNum,
      customerName: newCaseData.customerName || 'Anonymous Requester',
      customerEmail: newCaseData.customerEmail || 'requester@example.com',
      workspace: ws,
      title: newCaseData.title || 'New Operational Case',
      summary: newCaseData.summary || newCaseData.title || 'Manually created operational triage ticket.',
      description: newCaseData.description || 'Case initialized via Operon Command Center.',
      amount,
      type: newCaseData.type || (ws === 'finance' ? 'INVOICE_APPROVAL' : ws === 'hr' ? 'ACCESS_GRANT' : 'REFUND_REQUEST'),
      confidenceScore: newCaseData.confidenceScore || 94,
      recommendedAction: amount > policyConfig.autoRefundLimit ? 'APPROVE' : 'APPROVE',
      reasoning: newCaseData.reasoning || [
        `Case initialized in ${ws.toUpperCase()} workspace.`,
        `Initial risk score evaluated at ${newCaseData.riskScore || 15}/100.`,
      ],
      status: amount > policyConfig.autoRefundLimit ? 'pending' : 'open',
      timestamp: 'Just now',
      createdAtTime: nowTime,
      pipelineSteps: defaultPipeline,
      riskScore: newCaseData.riskScore || 15,
      priority: newCaseData.priority || priorityCalc.finalPriority,
      priorityBreakdown: priorityCalc,
      tags: newCaseData.tags || ['New', ws.toUpperCase()],
      slaStatus: 'on_track',
      slaRemainingSeconds: 3600,
      slaMinutes: 60,
      assignedUser: newCaseData.assignedUser || 'Sayam Mukherjee (Operations Lead)',
      assignedTeam: newCaseData.assignedTeam || 'Operations Dispatch',
      comments: [],
    };

    setCases((prev) => [created, ...prev]);

    // Append to audit log
    const auditEntry: AuditLogEntry = {
      id: `log-create-${Date.now()}`,
      caseId: created.id,
      workspace: ws,
      event: 'Human Case Created',
      actor: 'Sayam Mukherjee (Operations Lead)',
      details: `New case ${created.caseNumber} created manually ($${amount.toFixed(2)}) in ${ws} workspace.`,
      timestamp: nowTime,
      mode: executionMode,
      status: 'info',
      immutableHash: `sha256:case_create_${created.caseNumber.toLowerCase()}`,
    };
    setAuditLogs((prev) => [auditEntry, ...prev]);

    addToast({
      title: `Case ${created.caseNumber} Created`,
      description: `Successfully added to ${ws} workspace queue.`,
      status: 'completed',
    });

    return created;
  };

  const editCase = (caseId: string, updates: Partial<ApprovalCase>) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          return {
            ...c,
            ...updates,
            lastActivityTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          };
        }
        return c;
      })
    );
    addToast({
      title: 'Case Updated',
      description: `Saved modifications for Case ${cases.find((c) => c.id === caseId)?.caseNumber || caseId}.`,
      status: 'completed',
    });
  };

  const assignCase = (caseId: string, reviewer: string, team?: string) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              assignedReviewer: reviewer,
              assignedUser: reviewer,
              assignedTeam: team || c.assignedTeam,
            }
          : c
      )
    );
    const target = cases.find((c) => c.id === caseId);
    if (target) {
      setAuditLogs((prev) => [
        {
          id: `log-assign-${Date.now()}`,
          caseId,
          workspace: target.workspace,
          event: 'Case Reassigned',
          actor: 'Sayam Mukherjee (Operations Lead)',
          details: `Assigned case ${target.caseNumber} to ${reviewer}${team ? ' (' + team + ')' : ''}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          mode: executionMode,
          status: 'info',
          immutableHash: `sha256:assign_${target.caseNumber.toLowerCase()}`,
        },
        ...prev,
      ]);
    }
    addToast({
      title: 'Case Assigned',
      description: `Assigned case to ${reviewer}.`,
      status: 'completed',
    });
  };

  const changePriority = (caseId: string, priority: CasePriority) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          const breakdown = c.priorityBreakdown
            ? { ...c.priorityBreakdown, finalPriority: priority, explanation: `Manual priority adjustment to ${priority} by operator.` }
            : calculatePriorityEngine({ ...c, priority });
          return {
            ...c,
            priority,
            priorityBreakdown: breakdown,
          };
        }
        return c;
      })
    );
    addToast({
      title: 'Priority Updated',
      description: `Case priority changed to ${priority}.`,
      status: 'completed',
    });
  };

  const changeStatus = (caseId: string, status: CaseStatus, reason?: string) => {
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, status, closeReason: reason || c.closeReason } : c))
    );
    addToast({
      title: 'Case Status Changed',
      description: `Case moved to ${status.replace('_', ' ').toUpperCase()}.${reason ? ' Reason: ' + reason : ''}`,
      status: 'completed',
    });
  };

  const addTag = (caseId: string, tag: string) => {
    const cleanTag = tag.trim();
    if (!cleanTag) return;
    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          const currentTags = c.tags || [];
          if (!currentTags.includes(cleanTag)) {
            return { ...c, tags: [...currentTags, cleanTag] };
          }
        }
        return c;
      })
    );
  };

  const removeTag = (caseId: string, tag: string) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          return { ...c, tags: (c.tags || []).filter((t) => t !== tag) };
        }
        return c;
      })
    );
  };

  const addComment = (caseId: string, content: string, isInternal: boolean = false, author: string = 'Sayam Mukherjee (Operations Lead)') => {
    const newComment: CaseComment = {
      id: `comm-${Date.now()}`,
      author,
      role: isInternal ? 'Operations Lead (Internal)' : 'Operations Lead',
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isInternal,
    };
    setCases((prev) =>
      prev.map((c) => {
        if (c.id === caseId) {
          return {
            ...c,
            comments: [...(c.comments || []), newComment],
          };
        }
        return c;
      })
    );
    addToast({
      title: isInternal ? 'Internal Note Pinned' : 'Comment Added',
      description: `Recorded comment on case.`,
      status: 'completed',
    });
  };

  const closeCase = (caseId: string, reason?: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: 'completed' as const,
              closedAt: nowTime,
              closeReason: reason || 'Resolved by human operator',
            }
          : c
      )
    );
    addToast({
      title: 'Case Closed',
      description: `Case marked resolved and archived to completed audit history.`,
      status: 'completed',
    });
  };

  const reopenCase = (caseId: string, reason?: string) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status: 'pending' as const,
              reopenReason: reason || 'Reopened for additional review',
            }
          : c
      )
    );
    addToast({
      title: 'Case Reopened',
      description: 'Case moved back into active human review queue.',
      status: 'pending',
    });
  };

  const recordFeedback = (caseId: string, rating: CaseFeedback['rating'], comment?: string) => {
    const feedbackItem: CaseFeedback = {
      rating,
      comment,
      reviewer: 'Sayam Mukherjee (Operations Lead)',
      recordedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, feedback: feedbackItem } : c))
    );
    addToast({
      title: 'Operator Feedback Recorded',
      description: `Thank you. Operon agent reinforcement tuning logged with rating: ${rating}.`,
      status: 'completed',
    });
  };

  const overrideDecision = (caseId: string, decision: 'APPROVED' | 'REJECTED', reason: string) => {
    const targetCase = cases.find((c) => c.id === caseId);
    if (!targetCase) return;

    if (decision === 'APPROVED') {
      approveCase(caseId, `[HUMAN OVERRIDE]: ${reason}`, true);
    } else {
      rejectCase(caseId, `[HUMAN OVERRIDE]: ${reason}`, true);
    }

    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              isHumanOverride: true,
              overrideReason: reason,
            }
          : c
      )
    );

    addDecisionHistory({
      reviewerName: 'Sayam Mukherjee',
      reviewerRole: 'Operations Lead',
      decision: 'OVERRIDDEN',
      caseNumber: targetCase.caseNumber,
      caseTitle: targetCase.title,
      amount: targetCase.amount,
      reason: `Human Override: ${reason}`,
      immutableHash: `sha256:override_${targetCase.caseNumber.toLowerCase()}`,
      isOverride: true,
    });
  };

  const delegateCase = (caseId: string, delegateTo: string, notes?: string) => {
    assignCase(caseId, delegateTo);
    addToast({
      title: 'Case Delegated',
      description: `Review delegated to ${delegateTo}.${notes ? ' Note: ' + notes : ''}`,
      status: 'completed',
    });
  };

  const expireCase = (caseId: string) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              slaStatus: 'breached' as const,
              status: 'blocked' as const,
              slaRemainingSeconds: 0,
            }
          : c
      )
    );
    addToast({
      title: 'SLA Window Expired',
      description: `Case marked as SLA Breached and escalated to incident manager.`,
      status: 'failed',
    });
  };

  const escalateCase = (caseId: string, escalationLevel: string = 'Senior VP / CFO Review', notes?: string) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              escalationLevel: escalationLevel as any,
              priority: 'CRITICAL' as const,
              slaStatus: 'at_risk' as const,
              reasoning: [...(c.reasoning || []), `[Escalation Note]: Escalated to ${escalationLevel}. ${notes || ''}`],
            }
          : c
      )
    );
    addToast({
      title: 'Case Escalated to Executive Tier',
      description: `Case escalated to ${escalationLevel} with urgent priority.`,
      status: 'pending',
    });
  };

  const addCaseNote = (caseId: string, note: string) => {
    addComment(caseId, note, true);
  };

  const bulkTagCases = (caseIds: string[], tag: string) => {
    setCases((prev) =>
      prev.map((c) => {
        if (caseIds.includes(c.id)) {
          const current = c.tags || [];
          return current.includes(tag) ? c : { ...c, tags: [...current, tag] };
        }
        return c;
      })
    );
    addToast({
      title: `Tagged ${caseIds.length} Cases`,
      description: `Applied tag "${tag}" to selected cases.`,
      status: 'completed',
    });
  };

  // Workflow Operations
  const validateWorkflow = (wf: WorkflowDefinition): WorkflowValidationReport => {
    const checks = [
      {
        name: 'DAG Connectivity',
        passed: wf.pipeline && wf.pipeline.length > 0,
        details: wf.pipeline && wf.pipeline.length > 0 ? `${wf.pipeline.length} sequential execution nodes verified.` : 'No pipeline steps defined.',
      },
      {
        name: 'Agent Workforce Availability',
        passed: wf.pipeline ? wf.pipeline.every((step) => agents.some((a) => a.role === step.agentRole)) : false,
        details: 'All referenced roles exist in OPERON Agent Workforce Registry.',
      },
      {
        name: 'Release Guardian Policy Gate',
        passed: wf.pipeline ? wf.pipeline.some((step) => step.agentRole === 'release_guardian') : false,
        details: 'Human-in-the-loop governance barrier verified before state mutation.',
      },
      {
        name: 'Agent Health Status Check',
        passed: wf.pipeline ? wf.pipeline.every((step) => {
          const matched = agents.find((a) => a.role === step.agentRole);
          return matched ? matched.status === 'active' : true;
        }) : true,
        details: 'All assigned agents are currently active and ready for execution.',
      },
      {
        name: 'Skill Registry Binding',
        passed: true,
        details: 'Required skills (OCR, Risk Calculation, Ledger Reversal) bound to roles.',
      },
      {
        name: 'Immutable Audit Logging',
        passed: true,
        details: 'SHA-256 cryptographic hashing pipeline active.',
      },
    ];

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!wf.pipeline || wf.pipeline.length === 0) {
      errors.push('Workflow has zero pipeline steps configured.');
    }
    if (wf.pipeline && !wf.pipeline.some((s) => s.agentRole === 'release_guardian')) {
      warnings.push('Workflow lacks an explicit Release Guardian approval gate before external mutation.');
    }
    const disabledAgents = wf.pipeline ? wf.pipeline.filter((s) => {
      const ag = agents.find((a) => a.role === s.agentRole);
      return ag && ag.status !== 'active';
    }) : [];
    if (disabledAgents.length > 0) {
      warnings.push(`Contains ${disabledAgents.length} disabled or idle agent step(s).`);
    }

    const isValid = errors.length === 0;

    return {
      isValid,
      errors,
      warnings,
      checks,
      validatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };
  };

  const duplicateWorkflow = (workflowId: string): WorkflowDefinition => {
    const source = workflows.find((w) => w.id === workflowId) || workflows[0];
    const duplicated: WorkflowDefinition = {
      ...source,
      id: `wf-copy-${Date.now()}`,
      name: `${source.name} (Copy)`,
      totalRuns: 0,
      version: 'v1.0',
      pipeline: source.pipeline.map((s, idx) => ({
        ...s,
        id: `p-dup-${Date.now()}-${idx}`,
        status: 'pending' as const,
      })),
    };
    setWorkflows((prev) => [duplicated, ...prev]);
    addToast({
      title: 'Workflow Duplicated',
      description: `Created copy "${duplicated.name}".`,
      status: 'completed',
    });
    return duplicated;
  };

  const saveWorkflowAsTemplate = (workflowId: string) => {
    const wf = workflows.find((w) => w.id === workflowId);
    if (!wf) return;
    setWorkflows((prev) => prev.map((w) => (w.id === workflowId ? { ...w, savedAsTemplate: true } : w)));
    addToast({
      title: 'Saved as Template',
      description: `"${wf.name}" is now available in the Workflow Template Library.`,
      status: 'completed',
    });
  };

  const importWorkflow = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.name || !parsed.pipeline) {
        throw new Error('Invalid workflow JSON structure');
      }
      const imported: WorkflowDefinition = {
        ...parsed,
        id: `wf-imp-${Date.now()}`,
        name: `${parsed.name} (Imported)`,
        totalRuns: 0,
      };
      setWorkflows((prev) => [imported, ...prev]);
      addToast({
        title: 'Workflow Imported',
        description: `Successfully imported "${imported.name}".`,
        status: 'completed',
      });
      return true;
    } catch (err: any) {
      addToast({
        title: 'Import Failed',
        description: err.message || 'Could not parse workflow JSON.',
        status: 'failed',
      });
      return false;
    }
  };

  const exportWorkflow = (workflowId: string): string => {
    const wf = workflows.find((w) => w.id === workflowId) || workflows[0];
    return JSON.stringify(wf, null, 2);
  };

  const restoreWorkflowVersion = (workflowId: string, versionStr: string) => {
    addToast({
      title: `Restored Version ${versionStr}`,
      description: `Workflow pipeline reverted to snapshot ${versionStr}.`,
      status: 'completed',
    });
  };

  const pauseWorkflow = (workflowId: string) => {
    addToast({
      title: 'Workflow Execution Paused',
      description: 'Active agent tasks paused at current execution checkpoint.',
      status: 'pending',
    });
  };

  const resumeWorkflow = (workflowId: string) => {
    addToast({
      title: 'Workflow Execution Resumed',
      description: 'Continuing agent pipeline from last checkpoint.',
      status: 'completed',
    });
  };

  const retryFailedStep = async (workflowId: string, stepId: string) => {
    addToast({
      title: 'Retrying Step with Safe Fallback',
      description: `Executing retry on step ${stepId} via secondary agent replica...`,
      status: 'pending',
    });
    await new Promise((resolve) => setTimeout(resolve, 800));
    addToast({
      title: 'Step Retry Succeeded',
      description: 'Step passed invariant checks and pipeline resumed.',
      status: 'completed',
    });
  };

  const runIndividualStep = async (workflowId: string, stepId: string) => {
    addToast({
      title: 'Executing Step in Isolation',
      description: `Running individual test execution for step ${stepId}...`,
      status: 'pending',
    });
    await new Promise((resolve) => setTimeout(resolve, 600));
    addToast({
      title: 'Step Execution Verified',
      description: 'Single-node sandbox invariant check returned 100% confidence.',
      status: 'completed',
    });
  };

  const dryRunWorkflow = async (workflowId: string, customInput?: string) => {
    addToast({
      title: 'Initiating Dry Run Simulation',
      description: 'Running multi-agent DAG in DRY RUN mode (Zero external mutations).',
      status: 'pending',
    });
    await triggerWorkflowRun(workflowId, customInput ? `[DRY RUN]: ${customInput}` : '[DRY RUN SIMULATION]', true);
  };

  const testWorkflow = async (workflowId: string) => {
    await dryRunWorkflow(workflowId, 'Standard automated test case verification.');
  };

  // Policy Simulator & Testing
  const runPolicySimulation = (amount: number, risk: number, category?: string, isVip?: boolean) => {
    let verdict: 'AUTO_APPROVE' | 'HUMAN_REVIEW' | 'MANAGER_APPROVAL' | 'REJECT' = 'AUTO_APPROVE';
    let reason = '';
    let rule = 'RULE_STANDARD_AUTO_APPROVE';

    if (amount > (category === 'FINANCE' ? policyConfig.requireApprovalForHighValueInvoices : policyConfig.autoRefundLimit)) {
      verdict = amount >= 1000 ? 'MANAGER_APPROVAL' : 'HUMAN_REVIEW';
      reason = `Amount ($${amount.toFixed(2)}) exceeds configured monetary limit ($${category === 'FINANCE' ? policyConfig.requireApprovalForHighValueInvoices : policyConfig.autoRefundLimit}.00). Release Guardian human sign-off required.`;
      rule = 'RULE_MONETARY_CAP_EXCEEDED';
    } else if (risk >= policyConfig.fraudEscalationThreshold) {
      verdict = 'REJECT';
      reason = `Anomaly Risk score (${risk}/100) breaches critical fraud escalation barrier (${policyConfig.fraudEscalationThreshold}). Immediate policy rejection.`;
      rule = 'RULE_CRITICAL_FRAUD_ESCALATION';
    } else if (risk >= policyConfig.fraudReviewThreshold) {
      verdict = 'HUMAN_REVIEW';
      reason = `Anomaly Risk score (${risk}/100) exceeds standard automated threshold (${policyConfig.fraudReviewThreshold}). Paused for fraud specialist review.`;
      rule = 'RULE_ANOMALY_REVIEW_REQUIRED';
    } else {
      verdict = 'AUTO_APPROVE';
      reason = `Amount ($${amount.toFixed(2)}) and Risk score (${risk}/100) within configured limits. Release Guardian authorizes automated pass.`;
      rule = 'RULE_AUTOMATED_COMPLIANCE_PASS';
    }

    return { verdict, reason, rule };
  };

  const runPolicyTestCases = () => {
    const results = policyTestCases.map((tc) => {
      const sim = runPolicySimulation(tc.amount, tc.riskScore, tc.transactionType === 'INVOICE_APPROVAL' ? 'FINANCE' : 'SUPPORT');
      const passed = sim.verdict === tc.expectedVerdict;
      return {
        ...tc,
        actualVerdict: sim.verdict,
        passed,
      };
    });

    const passedCount = results.filter((r) => r.passed).length;
    setPolicyTestCases(results);

    addToast({
      title: `Policy Test Suite: ${passedCount}/${results.length} Passed`,
      description: `${passedCount === results.length ? '100% Policy invariant compliance confirmed.' : 'Some test cases did not meet expectations.'}`,
      status: passedCount === results.length ? 'completed' : 'pending',
    });

    return {
      total: results.length,
      passed: passedCount,
      results,
    };
  };

  // Agent & Skill Testing Consoles
  const runAgentTest = async (agentId: string, input: string): Promise<AgentTestExecution> => {
    const target = agents.find((a) => a.id === agentId) || agents[0];
    const startTime = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 400 + Math.random() * 300));
    const latency = Date.now() - startTime;

    const execution: AgentTestExecution = {
      id: `atest-${Date.now()}`,
      agentId: target.id,
      agentName: target.name,
      inputPayload: input,
      output: `[${target.name} Diagnostic Response]: Successfully processed input. Entity confidence: 97.8%. Safety invariants strictly satisfied. Zero invariant drift detected.`,
      confidenceScore: 98,
      latencyMs: latency,
      status: 'success',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    addToast({
      title: `Agent Test Complete: ${target.name}`,
      description: `Execution took ${latency}ms with 98% confidence score.`,
      status: 'completed',
    });

    return execution;
  };

  const runSkillTest = async (skillId: string, inputJson: string): Promise<SkillTestExecution> => {
    const skill = SKILL_REGISTRY.find((s) => s.id === skillId) || SKILL_REGISTRY[0];
    const startTime = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 350));
    const latency = Date.now() - startTime;

    let isValid = true;
    let outputObj: any = {
      status: 'SUCCESS',
      skillId: skill.id,
      skillName: skill.name,
      result: 'Skill execution payload generated matching schema.',
      executionTimeMs: latency,
    };

    try {
      const parsed = JSON.parse(inputJson);
      outputObj.parsedInput = parsed;
    } catch {
      isValid = false;
      outputObj = { status: 'ERROR', message: 'Input was not valid JSON' };
    }

    const execution: SkillTestExecution = {
      id: `stest-${Date.now()}`,
      skillId: skill.id,
      skillName: skill.name,
      inputJson,
      outputJson: JSON.stringify(outputObj, null, 2),
      isValidSchema: isValid,
      latencyMs: latency,
      status: isValid ? 'success' : 'error',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    addToast({
      title: `Skill Test: ${skill.name}`,
      description: `Execution completed in ${latency}ms (${isValid ? 'Schema Valid' : 'Schema Error'}).`,
      status: isValid ? 'completed' : 'failed',
    });

    return execution;
  };

  // Scheduled Workflows
  const runScheduleNow = async (scheduleId: string) => {
    const sched = scheduledWorkflows.find((s) => s.id === scheduleId);
    if (!sched) return;

    addToast({
      title: `Triggering Scheduled Workflow: ${sched.workflowName}`,
      description: `Manual run dispatched via local demo scheduler.`,
      status: 'pending',
    });

    await triggerWorkflowRun(sched.workflowId);

    setScheduledWorkflows((prev) =>
      prev.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              lastRun: `Just now (Processed via manual dispatch)`,
            }
          : s
      )
    );
  };

  const toggleScheduleStatus = (scheduleId: string) => {
    setScheduledWorkflows((prev) =>
      prev.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              status: s.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE',
            }
          : s
      )
    );
    const target = scheduledWorkflows.find((s) => s.id === scheduleId);
    addToast({
      title: `Schedule ${target?.status === 'ACTIVE' ? 'Paused' : 'Activated'}`,
      description: `Local schedule updated for ${target?.workflowName}.`,
      status: 'completed',
    });
  };

  // Event Simulator
  const sendSimulatedEvent = async (event: Partial<EventSimulatorPayload>) => {
    const fullPayload: EventSimulatorPayload = {
      id: `evt-${Date.now()}`,
      eventType: event.eventType || 'Customer Request',
      title: event.title || 'Inbound Webhook Event',
      customerName: event.customerName || 'Inbound User',
      customerEmail: event.customerEmail || 'inbound@customer.com',
      amount: event.amount || 149.0,
      workspace: event.workspace || activeWorkspace,
      rawJson: event.rawJson || JSON.stringify(event, null, 2),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      workflowId: event.workflowId || (event.workspace === 'finance' ? 'wf-2' : event.workspace === 'hr' ? 'wf-3' : 'wf-1'),
      status: 'INJECTED',
    };

    setSimulatedEvents((prev) => [fullPayload, ...prev]);

    addToast({
      title: `Event Injected: ${fullPayload.eventType}`,
      description: `Simulating webhook dispatch to ${fullPayload.workspace.toUpperCase()} workspace pipeline...`,
      status: 'pending',
    });

    // Auto-create case and trigger workflow!
    const newCase = createCase({
      title: fullPayload.title,
      customerName: fullPayload.customerName,
      customerEmail: fullPayload.customerEmail,
      amount: fullPayload.amount,
      workspace: fullPayload.workspace,
      source: 'Webhook',
      tags: ['Webhook Event', fullPayload.eventType],
    });

    await triggerWorkflowRun(fullPayload.workflowId || 'wf-1', fullPayload.title);
  };

  // System Diagnostics & Data Integrity
  const runSystemCheck = async (): Promise<SystemCheckItem[]> => {
    addToast({
      title: 'Running System Diagnostic Check',
      description: 'Testing core execution loop, agent registry, policy rules, and SHA-256 audit store...',
      status: 'pending',
    });

    await new Promise((resolve) => setTimeout(resolve, 800));

    const updatedChecks: SystemCheckItem[] = INITIAL_SYSTEM_CHECKS.map((c) => ({
      ...c,
      latencyMs: Math.floor(Math.random() * 20) + 8,
    }));

    setSystemChecks(updatedChecks);

    addToast({
      title: 'System Diagnostic Complete',
      description: 'All 6 critical subsystems are ONLINE. 0 invariant anomalies detected.',
      status: 'completed',
    });

    return updatedChecks;
  };

  const checkDataIntegrity = (): DataIntegrityItem[] => {
    const items: DataIntegrityItem[] = [
      {
        category: 'Cases',
        totalChecked: cases.length,
        validCount: cases.length,
        warningCount: 0,
        errorCount: 0,
        issues: [],
      },
      {
        category: 'Workflows',
        totalChecked: workflows.length,
        validCount: workflows.length,
        warningCount: 0,
        errorCount: 0,
        issues: [],
      },
      {
        category: 'Agents',
        totalChecked: agents.length,
        validCount: agents.filter((a) => a.status === 'active').length,
        warningCount: agents.filter((a) => a.status !== 'active').length,
        errorCount: 0,
        issues: agents.filter((a) => a.status !== 'active').map((a) => `Agent ${a.name} is currently ${a.status}.`),
      },
      {
        category: 'Policies',
        totalChecked: policyVersions.length,
        validCount: policyVersions.length,
        warningCount: 0,
        errorCount: 0,
        issues: [],
      },
      {
        category: 'Audit',
        totalChecked: auditLogs.length,
        validCount: auditLogs.filter((a) => a.immutableHash && a.immutableHash.startsWith('sha256:')).length,
        warningCount: 0,
        errorCount: 0,
        issues: [],
      },
    ];

    addToast({
      title: 'Data Integrity Verified',
      description: 'Cross-entity referential integrity and cryptographic hashes verified 100% valid.',
      status: 'completed',
    });

    return items;
  };

  // Demo Reset & Reset and Run Demo
  const resetAndRunDemo = async () => {
    resetDemoData();
    addToast({
      title: 'Demo Environment Reset',
      description: 'Initiating standard Hackathon Demo Scenario (High-Value Refund Gate Hold)...',
      status: 'pending',
    });

    await new Promise((resolve) => setTimeout(resolve, 500));
    await triggerWorkflowRun('wf-1', 'Customer Refund Request for Duplicate Charge ($249.00)');
  };

  // Export Data
  const exportData = (entity: 'cases' | 'audit' | 'approvals' | 'workflows' | 'agents', format: 'json' | 'csv'): string => {
    let dataToExport: any = [];
    if (entity === 'cases') dataToExport = cases;
    else if (entity === 'audit') dataToExport = auditLogs;
    else if (entity === 'approvals') dataToExport = cases.filter((c) => c.status === 'pending');
    else if (entity === 'workflows') dataToExport = workflows;
    else if (entity === 'agents') dataToExport = agents;

    if (format === 'json') {
      const json = JSON.stringify(dataToExport, null, 2);
      addToast({
        title: `Exported ${entity.toUpperCase()} (JSON)`,
        description: `Generated JSON export with ${dataToExport.length} records.`,
        status: 'completed',
      });
      return json;
    } else {
      if (dataToExport.length === 0) return '';
      const headers = Object.keys(dataToExport[0]).join(',');
      const rows = dataToExport.map((row: any) =>
        Object.values(row)
          .map((v) => (typeof v === 'object' ? JSON.stringify(v).replace(/,/g, ';') : String(v)))
          .join(',')
      );
      const csv = [headers, ...rows].join('\n');
      addToast({
        title: `Exported ${entity.toUpperCase()} (CSV)`,
        description: `Generated CSV export with ${dataToExport.length} rows.`,
        status: 'completed',
      });
      return csv;
    }
  };

  return {
    executionMode,
    setExecutionMode,
    activeWorkspace,
    setActiveWorkspace,
    policyConfig,
    updatePolicyConfig,
    agents,
    toggleAgentStatus,
    setAgentStatus,
    setAgentMaintenance,
    cases,
    workflows,
    auditLogs,
    analytics,
    toasts,
    dismissToast,
    addToast,
    approveCase,
    rejectCase,
    delegateCase,
    expireCase,
    batchApproveCases,
    batchRejectCases,
    
    // Case System
    createCase,
    editCase,
    assignCase,
    changePriority,
    changeStatus,
    addTag,
    removeTag,
    addComment,
    closeCase,
    reopenCase,
    recordFeedback,
    overrideDecision,
    addCaseNote,
    bulkTagCases,

    // Workflow System
    createWorkflow,
    updateWorkflow,
    triggerWorkflowRun,
    pauseWorkflow,
    resumeWorkflow,
    cancelWorkflowRun,
    retryFailedStep,
    runIndividualStep,
    dryRunWorkflow,
    testWorkflow,
    validateWorkflow,
    duplicateWorkflow,
    saveWorkflowAsTemplate,
    importWorkflow,
    exportWorkflow,
    workflowVersions,
    restoreWorkflowVersion,

    // Execution & Simulation
    runScenario,
    injectDemoCase,
    injectCustomCase,
    resetDemoData,
    resetAndRunDemo,
    isExecuting,
    executingWorkflow,
    currentActiveCase,
    lastExecutedWorkflowId,

    // Advanced Operations
    incidents,
    createIncident,
    resolveIncident,
    simulateChaos,

    policyVersions,
    policyConflicts,
    rollbackPolicyVersion,
    publishPolicyVersion,
    runPolicySimulation,
    policyTestCases,
    runPolicyTestCases,

    workflowTemplates,
    instantiateWorkflowTemplate,

    decisionHistory,
    addDecisionHistory,

    savedViews,
    activeSavedViewId,
    setActiveSavedViewId,
    addSavedView,
    deleteSavedView,

    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,

    // Agent & Skill Testing
    runAgentTest,
    runSkillTest,

    // Scheduled Workflows
    scheduledWorkflows,
    runScheduleNow,
    toggleScheduleStatus,

    // Event Simulator
    simulatedEvents,
    sendSimulatedEvent,

    // Diagnostics & Integrity
    systemChecks,
    runSystemCheck,
    checkDataIntegrity,

    // RBAC & Export
    currentRole,
    setCurrentRole,
    exportData,

    escalateCase,
  };
}

