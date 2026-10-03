import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  CheckCircle2,
  Lock,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  DollarSign,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { WorkspaceType, ApprovalCase } from '../types';

interface DemoScenariosPageProps {
  onRunScenario?: (scenario: 'A' | 'B' | 'C') => Promise<void> | void;
  onApproveCase?: (caseId: string) => void;
  onOpenReplay?: (c: ApprovalCase) => void;
  onNavigateToTab?: (tab: string) => void;
  cases: ApprovalCase[];
  isExecuting?: boolean;
}

export const DemoScenariosPage: React.FC<DemoScenariosPageProps> = ({
  onRunScenario,
  onApproveCase,
  onOpenReplay,
  onNavigateToTab,
  cases,
  isExecuting,
}) => {
  const [activeScenario, setActiveScenario] = useState<'A' | 'B' | 'C'>('B');
  const [lastExecuted, setLastExecuted] = useState<'A' | 'B' | 'C' | null>(null);

  const pendingCase = cases.find((c) => c.status === 'pending') || cases[0];

  const handleExecute = async (scenario: 'A' | 'B' | 'C') => {
    setActiveScenario(scenario);
    if (onRunScenario) {
      await onRunScenario(scenario);
      setLastExecuted(scenario);
    }
  };

  return (
    <div
      id="demo-scenarios-page"
      className="flex-1 overflow-y-auto px-4 md:px-6 py-6 text-white space-y-6 select-none font-sans max-w-[1600px] mx-auto w-full"
    >
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-[#101216] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#FFB000]" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFB000] font-bold">
              INTERACTIVE DEMO LAB
            </span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Interactive Scenarios</h1>
          <p className="text-xs text-white/50">
            Simulate real-world enterprise operational events to test autonomous execution and Release Guardian boundaries.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onNavigateToTab?.('judge')}
            className="btn-primary text-xs h-9 px-4"
          >
            Launch 3-Minute Judge Mode →
          </button>
        </div>
      </div>

      {/* 3 Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Scenario A */}
        <div
          className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 cursor-pointer ${
            activeScenario === 'A'
              ? 'bg-white/[0.06] border-emerald-500/40 shadow-lg shadow-emerald-500/5'
              : 'bg-[#101216] hover:bg-white/[0.04] border-white/[0.08]'
          }`}
          onClick={() => setActiveScenario('A')}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-[#22D3A7] border border-emerald-500/25">
                Scenario A
              </span>
              <span className="text-xs font-mono font-bold text-white">$45.00</span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">Low Risk Auto-Approval</h3>
              <p className="text-xs text-white/50 mt-1 leading-relaxed">
                Standard customer support subscription refund under the $100 auto-refund cap.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1 text-xs">
              <div className="flex items-center justify-between text-white/70">
                <span>Automation:</span>
                <strong className="text-[#22D3A7]">100% Autonomous</strong>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Release Barrier:</span>
                <strong className="text-white/50">Pass-Through</strong>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Resolution Time:</span>
                <strong className="text-white">~320ms</strong>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleExecute('A');
            }}
            disabled={isExecuting}
            className="btn-secondary w-full text-xs h-9 justify-center"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#22D3A7]" />
            <span>Run Auto-Approval Demo</span>
          </button>
        </div>

        {/* Scenario B */}
        <div
          className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 cursor-pointer relative ${
            activeScenario === 'B'
              ? 'bg-white/[0.06] border-amber-500/50 shadow-lg shadow-amber-500/5'
              : 'bg-[#101216] hover:bg-white/[0.04] border-white/[0.08]'
          }`}
          onClick={() => setActiveScenario('B')}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/25">
                Scenario B (Flagship)
              </span>
              <span className="text-xs font-mono font-bold text-[#FFB000]">$249.00</span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">High-Value Human Review</h3>
              <p className="text-xs text-white/50 mt-1 leading-relaxed">
                Elena Rostova duplicate charge. Triggers Release Guardian and holds for operator sign-off.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1 text-xs">
              <div className="flex items-center justify-between text-white/70">
                <span>Automation:</span>
                <strong className="text-[#FFB000]">Human Gate Held</strong>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Release Barrier:</span>
                <strong className="text-amber-300">INTERCEPTED ($249 &gt; $100)</strong>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Recommendation:</span>
                <strong className="text-[#22D3A7]">APPROVE (94%)</strong>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleExecute('B');
            }}
            disabled={isExecuting}
            className="btn-primary w-full text-xs h-9 justify-center"
          >
            <Play className="w-3.5 h-3.5 fill-current text-[#090A0C]" />
            <span>Run High-Value Gate Demo</span>
          </button>
        </div>

        {/* Scenario C */}
        <div
          className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 cursor-pointer ${
            activeScenario === 'C'
              ? 'bg-white/[0.06] border-purple-500/40 shadow-lg shadow-purple-500/5'
              : 'bg-[#101216] hover:bg-white/[0.04] border-white/[0.08]'
          }`}
          onClick={() => setActiveScenario('C')}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/25">
                Scenario C
              </span>
              <span className="text-xs font-mono font-bold text-white">$4,500.00</span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white">Anomaly &amp; Wire Fraud</h3>
              <p className="text-xs text-white/50 mt-1 leading-relaxed">
                High-dollar finance invoice wire with velocity anomaly. Automatic escalation to VP.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] space-y-1 text-xs">
              <div className="flex items-center justify-between text-white/70">
                <span>Risk Score:</span>
                <strong className="text-rose-400">74 / 100 (HIGH)</strong>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Release Barrier:</span>
                <strong className="text-rose-300">BLOCKED &amp; ESCALATED</strong>
              </div>
              <div className="flex items-center justify-between text-white/70">
                <span>Reviewer:</span>
                <strong className="text-white">Finance VP</strong>
              </div>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleExecute('C');
            }}
            disabled={isExecuting}
            className="btn-secondary w-full text-xs h-9 justify-center"
          >
            <Play className="w-3.5 h-3.5 fill-current text-purple-400" />
            <span>Run Anomaly Escalation Demo</span>
          </button>
        </div>
      </div>

      {/* Results / Active Inspection Panel */}
      {lastExecuted && (
        <div className="p-6 rounded-2xl bg-[#101216] border border-white/[0.08] space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#22D3A7]" />
              <h3 className="text-sm font-bold text-white">
                Scenario {lastExecuted} Injected Successfully
              </h3>
            </div>
            <span className="text-xs font-mono text-white/50">OPERON Multi-Agent Pipeline</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <p className="text-white/70">
              The test request was parsed by Intent Analyst, enriched by Context Memory, evaluated by Fraud Sentinel, and checked by Release Guardian.
            </p>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => onNavigateToTab?.('approvals')}
                className="btn-primary text-xs h-8 px-3.5"
              >
                Go to Approvals Queue →
              </button>
              {pendingCase && onOpenReplay && (
                <button
                  onClick={() => onOpenReplay(pendingCase)}
                  className="btn-secondary text-xs h-8 px-3"
                >
                  Open Replay Theater
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
