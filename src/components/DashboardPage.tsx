import React from 'react';
import {
  ApprovalCase,
  AuditLogEntry,
  AnalyticsData,
  WorkflowDefinition,
  WorkspaceType,
  PolicyConfig,
} from '../types';
import { StatusBadge } from './StatusBadge';
import { DecisionFabricVisualizer } from './DecisionFabricVisualizer';
import { RecentWorkflowsWidget } from './RecentWorkflowsWidget';
import {
  Play,
  CheckCircle2,
  Clock,
  TrendingUp,
  Bot,
  Zap,
  Plus,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Layers,
  ShieldCheck,
  Activity,
  Sliders,
  Award,
  AlertTriangle,
  FileCheck2,
  Check,
  Circle,
  HelpCircle,
} from 'lucide-react';

interface DashboardPageProps {
  cases: ApprovalCase[];
  workflows?: WorkflowDefinition[];
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  policyConfig: PolicyConfig;
  onApprove: (id: string, notes?: string) => void;
  onReject: (id: string, notes?: string) => void;
  auditLogs: AuditLogEntry[];
  analytics: AnalyticsData;
  onTriggerRun: (workflowId?: string) => void;
  onCancelRun?: () => void;
  isExecuting: boolean;
  executingWorkflowId?: string;
  lastExecutedWorkflowId?: string | null;
  onViewAllCases: () => void;
  onSelectWorkflow?: (wf: WorkflowDefinition) => void;
  onOpenCreateWorkflow?: () => void;
  onNavigateToTab?: (tab: string) => void;
  activeAgentsCount?: number;
  onOpenReplay?: (caseItem: ApprovalCase) => void;
  onOpenCertificate?: (caseItem: ApprovalCase) => void;
  onOpenSimulator?: () => void;
  onOpenArchitecture?: () => void;
  onOpenDemoScenario?: () => void;
  onRunScenario?: (scenario: 'A' | 'B' | 'C') => Promise<void> | void;
  onInjectDemoCase?: (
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
  onResetDemoData?: () => void;
  onResetAndRunDemo?: () => Promise<void> | void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  cases,
  workflows = [],
  activeWorkspace,
  setActiveWorkspace,
  policyConfig,
  onApprove,
  onReject,
  auditLogs,
  analytics,
  onTriggerRun,
  onCancelRun,
  isExecuting,
  executingWorkflowId,
  lastExecutedWorkflowId,
  onViewAllCases,
  onSelectWorkflow,
  onOpenCreateWorkflow,
  onNavigateToTab,
  activeAgentsCount = 8,
  onOpenReplay,
  onOpenCertificate,
  onOpenSimulator,
  onOpenArchitecture,
  onOpenDemoScenario,
  onRunScenario,
  onInjectDemoCase,
  onResetDemoData,
  onResetAndRunDemo,
}) => {
  const workspaceWorkflows = workflows.filter((w) => w.workspace === activeWorkspace);
  const workspaceCases = cases.filter((c) => c.workspace === activeWorkspace);
  const pendingCases = cases.filter((c) => c.status === 'pending');
  const pendingCasesCount = pendingCases.length;

  const priorityCase =
    cases.find((c) => c.caseNumber === 'CS-2041') ||
    cases.find((c) => c.status === 'pending') ||
    cases[0];

  const mainWorkflow = workspaceWorkflows[0] || workflows[0] || {
    id: 'wf-1',
    name: 'Customer Support Automation Plan',
    description: 'Autonomous refund triage, duplicate charge reconciliation, and policy cap enforcement.',
    workspace: 'support',
    status: 'completed',
    totalRuns: 42,
    automationRate: 98.4,
    avgDurationSeconds: 42,
    pipeline: [],
  };

  return (
    <div
      id="dashboard-container"
      className="flex-1 overflow-y-auto px-4 md:px-6 py-6 text-white space-y-6 select-none font-sans max-w-[1600px] mx-auto w-full"
    >
      {/* 1. GREETING & ATTENTION STATUS BANNER */}
      <section className="p-6 md:p-7 rounded-2xl bg-[#101216] border border-white/[0.08] relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500/15 text-[#FFB000] border border-amber-500/30">
                OPERON CONTROL CENTER
              </span>
              <span className="text-white/30">•</span>
              <span className="text-xs text-white/50 font-mono uppercase">
                {activeWorkspace} Workspace
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Good morning, Sayam.
            </h1>
            <p className="text-xs md:text-sm text-white/60">
              OPERON is handling the repetitive work. You stay in control of the decisions that matter.
            </p>

            {/* Quick Priority Counters */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              <button
                onClick={() => onNavigateToTab?.('approvals')}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-200 transition-colors cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#FFB000]" />
                <span className="font-semibold">{pendingCasesCount} decisions need review</span>
              </button>

              <button
                onClick={() => onNavigateToTab?.('cases')}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/25 text-sky-200 transition-colors cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-sky-400" />
                <span>2 cases approaching SLA</span>
              </button>

              <button
                onClick={() => onNavigateToTab?.('incidents')}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/70 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#22D3A7]" />
                <span>0 critical incidents</span>
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigateToTab?.('judge')}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#FFB000] text-[#090A0C] font-semibold text-xs shadow-sm hover:bg-amber-400 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>3-Min Judge Demo</span>
            </button>

            <button
              onClick={() => onNavigateToTab?.('approvals')}
              className="btn-secondary text-xs h-9 px-4"
            >
              <ShieldCheck className="w-4 h-4 text-[#FFB000]" />
              <span>Review Decisions</span>
            </button>

            <button
              onClick={() => onTriggerRun(mainWorkflow.id)}
              disabled={isExecuting}
              className="btn-secondary text-xs h-9 px-4"
            >
              {isExecuting ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#FFB000] animate-spin" />
                  <span>OPERON Running...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current text-white/70" />
                  <span>Trigger Pipeline</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* QUICK OPERATIONS & CONTROLS RIBBON */}
      <section className="p-4 rounded-xl bg-[#0E1015] border border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-[10px] font-mono uppercase text-[#FFB000] font-semibold tracking-wider">
            Quick Actions:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              onClick={() => onNavigateToTab?.('cases')}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#FFB000]" />
              <span>New Case</span>
            </button>

            <button
              onClick={() => onNavigateToTab?.('approvals')}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3 h-3 text-amber-400" />
              <span>Approvals Queue</span>
            </button>

            <button
              onClick={() => onNavigateToTab?.('workflows')}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Layers className="w-3 h-3 text-sky-400" />
              <span>Workflows</span>
            </button>

            <button
              onClick={() => onNavigateToTab?.('governance')}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Sliders className="w-3 h-3 text-purple-400" />
              <span>Policy Engine</span>
            </button>

            <button
              onClick={() => onNavigateToTab?.('agents')}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Bot className="w-3 h-3 text-emerald-400" />
              <span>Agent Workforce</span>
            </button>

            <button
              onClick={() => onNavigateToTab?.('health')}
              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 transition-colors flex items-center space-x-1.5 cursor-pointer"
            >
              <Activity className="w-3 h-3 text-teal-400" />
              <span>Diagnostics</span>
            </button>
          </div>
        </div>

        {/* Reset Actions */}
        <div className="flex items-center space-x-2">
          {onResetDemoData && (
            <button
              onClick={onResetDemoData}
              className="px-3 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/70 hover:text-white border border-white/10 text-xs font-mono transition-colors cursor-pointer"
              title="Reset state to baseline seed data"
            >
              RESET DEMO
            </button>
          )}

          {onResetAndRunDemo && (
            <button
              onClick={() => onResetAndRunDemo()}
              disabled={isExecuting}
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 text-amber-200 border border-amber-500/30 text-xs font-semibold font-mono transition-all flex items-center space-x-1 cursor-pointer"
              title="Reset state and automatically trigger live simulation workflow"
            >
              <Sparkles className="w-3 h-3 text-[#FFB000]" />
              <span>RESET &amp; RUN</span>
            </button>
          )}
        </div>
      </section>

      {/* 2. MAJOR SECTION: WHAT NEEDS YOUR ATTENTION? */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-[#FFB000]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              What Needs Your Attention?
            </h2>
          </div>
          <button
            onClick={() => onNavigateToTab?.('approvals')}
            className="text-xs text-[#FFB000] hover:underline flex items-center space-x-1 cursor-pointer"
          >
            <span>View all approvals queue</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Attention Card 1: Refund Approval */}
          <div className="p-5 rounded-2xl bg-[#101216] border border-amber-500/30 flex flex-col justify-between space-y-4 relative">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                  Refund Approval
                </span>
                <span className="font-mono text-xs font-bold text-white">CS-2041</span>
              </div>

              <h3 className="text-sm font-bold text-white">
                Duplicate charge — $249.00
              </h3>
              <p className="text-xs text-white/60">
                Customer Elena Rostova detected with 2 duplicate transactions within 84 seconds.
              </p>

              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-white/50">OPERON recommends:</span>
                  <strong className="text-[#22D3A7] font-semibold">Approve</strong>
                </div>
                <div className="text-[11px] text-white/70 space-y-1">
                  <div className="flex items-center space-x-1.5">
                    <Check className="w-3.5 h-3.5 text-[#22D3A7]" />
                    <span>Duplicate transaction confirmed</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Check className="w-3.5 h-3.5 text-[#22D3A7]" />
                    <span>Risk assessed as low (18/100)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2 border-t border-white/[0.06]">
              <button
                onClick={() => {
                  if (priorityCase && onOpenReplay) {
                    onOpenReplay(priorityCase);
                  } else {
                    onNavigateToTab?.('approvals');
                  }
                }}
                className="btn-primary flex-1 text-xs h-8 justify-center"
              >
                Review Decision
              </button>
            </div>
          </div>

          {/* Attention Card 2: SLA Approaching */}
          <div className="p-5 rounded-2xl bg-[#101216] border border-white/[0.08] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/25">
                  SLA Approaching
                </span>
                <span className="font-mono text-xs font-bold text-white">CS-2037</span>
              </div>

              <h3 className="text-sm font-bold text-white">
                VIP Tier Dispute — $129.00
              </h3>
              <p className="text-xs text-white/60">
                David Vance requested plan cancellation. Resolution deadline is approaching.
              </p>

              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1 text-xs">
                <div className="flex items-center justify-between text-sky-300">
                  <span className="flex items-center space-x-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Time remaining:</span>
                  </span>
                  <strong className="font-mono">14 minutes</strong>
                </div>
                <p className="text-[11px] text-white/50">Requires customer retention review</p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/[0.06]">
              <button
                onClick={() => onNavigateToTab?.('cases')}
                className="btn-secondary w-full text-xs h-8 justify-center"
              >
                Open Case
              </button>
            </div>
          </div>

          {/* Attention Card 3: Agent Sentinel Invariant */}
          <div className="p-5 rounded-2xl bg-[#101216] border border-white/[0.08] flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/25">
                  Agent Health
                </span>
                <span className="font-mono text-xs font-bold text-[#22D3A7]">100% Stable</span>
              </div>

              <h3 className="text-sm font-bold text-white">
                Fraud &amp; Anomaly Sentinel
              </h3>
              <p className="text-xs text-white/60">
                All 8 specialized agents are actively processing events within latency targets (32ms avg).
              </p>

              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-white/50">Release Guardian:</span>
                  <strong className="text-[#22D3A7]">Hard Gate Active</strong>
                </div>
                <p className="text-[11px] text-white/50">Zero unvetted database mutations allowed</p>
              </div>
            </div>

            <div className="pt-2 border-t border-white/[0.06]">
              <button
                onClick={() => onNavigateToTab?.('agents')}
                className="btn-secondary w-full text-xs h-8 justify-center"
              >
                Inspect Workforce
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LIVE OPERATIONS: "OPERON IS WORKING" */}
      <section className="p-6 rounded-2xl bg-[#101216] border border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center space-x-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22D3A7] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#22D3A7]" />
            </span>
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              OPERON Is Working
            </h2>
          </div>
          <span className="text-xs font-mono text-white/40">Live Real-time Activity</span>
        </div>

        {/* Natural Language Activity Stream */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          {[
            { time: '09:42', title: 'Refund request received', desc: 'Customer payload parsed and validated', icon: '✓', status: 'completed' },
            { time: '09:42', title: 'Request understood', desc: 'Duplicate charge intent classified', icon: '✓', status: 'completed' },
            { time: '09:42', title: 'Customer history checked', desc: '24m tenure confirmed, 0 prior refunds', icon: '✓', status: 'completed' },
            { time: '09:42', title: 'Risk assessed as low', desc: 'Fraud Sentinel score: 18/100', icon: '✓', status: 'completed' },
            { time: '09:42', title: 'Policy checked', desc: 'Amount $249 > $100 auto-cap', icon: '●', status: 'active' },
            { time: '09:43', title: 'Waiting for your decision', desc: 'Ready for human sign-off', icon: '○', status: 'waiting' },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border text-xs space-y-1.5 transition-all ${
                item.status === 'waiting'
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : item.status === 'active'
                  ? 'bg-white/[0.05] border-[#FFB000]/40'
                  : 'bg-white/[0.02] border-white/[0.06]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-white/40">{item.time}</span>
                <span
                  className={`font-mono font-bold text-xs ${
                    item.status === 'waiting'
                      ? 'text-[#FFB000]'
                      : item.status === 'active'
                      ? 'text-amber-300'
                      : 'text-[#22D3A7]'
                  }`}
                >
                  {item.icon}
                </span>
              </div>
              <div className="font-semibold text-white leading-tight">{item.title}</div>
              <p className="text-[11px] text-white/50 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. BUSINESS IMPACT: "HOW OPERON IS HELPING" */}
      <section className="p-6 rounded-2xl bg-[#101216] border border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              How OPERON Is Helping
            </h2>
            <p className="text-xs text-white/50">
              Autonomous operations velocity and verified human control metrics.
            </p>
          </div>
          <span className="text-[10px] font-mono text-white/40 px-2 py-0.5 rounded bg-white/[0.05]">
            Last 30 Days
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-[10px] font-mono text-white/40 uppercase">Processed</div>
            <div className="text-2xl font-bold font-mono text-white">1,284</div>
            <div className="text-[11px] text-[#22D3A7]">Cases handled</div>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-[10px] font-mono text-white/40 uppercase">Automated</div>
            <div className="text-2xl font-bold font-mono text-[#22D3A7]">91.4%</div>
            <div className="text-[11px] text-white/50">Zero human touch</div>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-[10px] font-mono text-white/40 uppercase">Human Review</div>
            <div className="text-2xl font-bold font-mono text-[#FFB000]">8.6%</div>
            <div className="text-[11px] text-white/50">High-value &amp; edge cases</div>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-[10px] font-mono text-white/40 uppercase">Verified</div>
            <div className="text-2xl font-bold font-mono text-[#22D3A7]">99.8%</div>
            <div className="text-[11px] text-white/50">Post-execution pass</div>
          </div>

          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-1">
            <div className="text-[10px] font-mono text-white/40 uppercase">Avg Resolution</div>
            <div className="text-2xl font-bold font-mono text-white">42s</div>
            <div className="text-[11px] text-[#22D3A7]">Down from 8m 40s</div>
          </div>
        </div>
      </section>

      {/* 5. VISUAL MULTI-AGENT DECISION FABRIC */}
      <DecisionFabricVisualizer
        currentCase={priorityCase}
        policyConfig={policyConfig}
        onApproveCase={onApprove}
        onRejectCase={onReject}
      />

      {/* 6. RECENT WORKFLOWS QUICK CONSOLE */}
      <RecentWorkflowsWidget
        workflows={workflows}
        auditLogs={auditLogs}
        activeWorkspace={activeWorkspace}
        onTriggerRun={onTriggerRun}
        onCancelRun={onCancelRun}
        isExecuting={isExecuting}
        executingWorkflowId={executingWorkflowId}
        lastExecutedWorkflowId={lastExecutedWorkflowId}
        onSelectWorkflow={onSelectWorkflow}
      />
    </div>
  );
};
