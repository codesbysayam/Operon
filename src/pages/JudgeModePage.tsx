import React, { useState } from 'react';
import {
  Award,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Users,
  Play,
  FileCheck2,
  Lock,
  Sparkles,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { ApprovalCase, WorkspaceType } from '../types';

interface JudgeModePageProps {
  onRunScenario?: (scenario: 'A' | 'B' | 'C') => Promise<void> | void;
  onApproveCase?: (caseId: string) => void;
  onOpenReplay?: (c: ApprovalCase) => void;
  onOpenCertificate?: (c: ApprovalCase) => void;
  onNavigateToTab?: (tab: string) => void;
  cases: ApprovalCase[];
}

export const JudgeModePage: React.FC<JudgeModePageProps> = ({
  onRunScenario,
  onApproveCase,
  onOpenReplay,
  onOpenCertificate,
  onNavigateToTab,
  cases,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [hasTriggeredDemo, setHasTriggeredDemo] = useState(false);
  const [hasApproved, setHasApproved] = useState(false);

  const elenaCase =
    cases.find((c) => c.caseNumber === 'CS-2041') ||
    cases.find((c) => c.status === 'pending') ||
    cases[0];

  const steps = [
    {
      step: 1,
      title: 'The Problem: Fragile RPA & Hallucinating AI',
      subtitle: 'Why traditional enterprise automation fails at edge cases',
      content: (
        <div className="space-y-4 text-xs">
          <p className="text-white/80 text-sm leading-relaxed">
            Enterprise operations (Customer Support refunds, Finance wires, HR provisioning) process millions of routine requests. Traditional RPA breaks when UI changes. Pure LLM agents hallucinate and risk catastrophic unvetted database mutations.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-1.5">
              <span className="font-semibold text-rose-300">The Autonomous Risk</span>
              <p className="text-white/60 text-[11px] leading-relaxed">
                Allowing raw AI models direct database write access without immutable policy barriers leads to financial leaks and compliance failures.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
              <span className="font-semibold text-amber-300">The Human Bottleneck</span>
              <p className="text-white/60 text-[11px] leading-relaxed">
                Forcing human agents to manually copy-paste data across 8 tools creates 8-minute resolution times and burnout.
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      step: 2,
      title: 'The Architecture: 8 Specialized Agents in Consensus',
      subtitle: 'Separation of concerns with zero unauthorized mutations',
      content: (
        <div className="space-y-4 text-xs">
          <p className="text-white/80 leading-relaxed">
            OPERON decomposes operations into an 8-stage directed pipeline. Each agent has a single responsibility and strict safety invariants:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { name: 'Intent Analyst', role: 'Read-only parser' },
              { name: 'Context Memory', role: 'Historical vector CRM' },
              { name: 'Fraud Sentinel', role: 'Anomaly velocity scoring' },
              { name: 'Workflow Planner', role: 'DAG execution graph' },
              { name: 'Release Guardian', role: 'Hard human gate barrier' },
              { name: 'Task Executor', role: 'Gated API mutation' },
              { name: 'Validation Tester', role: 'Ledger reconciliation' },
              { name: 'Recovery Sentry', role: 'Automated rollback' },
            ].map((ag, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-1">
                <span className="font-semibold text-white block truncate">{ag.name}</span>
                <span className="text-[10px] text-[#FFB000] font-mono block truncate">{ag.role}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      step: 3,
      title: 'Live Automation: Elena’s Duplicate Charge Request',
      subtitle: 'Watch the multi-agent pipeline process real customer payload',
      content: (
        <div className="space-y-4 text-xs">
          <p className="text-white/80 leading-relaxed">
            Elena Rostova submits a duplicate charge complaint: <em>"I was double-charged $249 within 84 seconds for my annual renewal."</em>
          </p>
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">Trigger Multi-Agent Simulation</span>
              <button
                onClick={async () => {
                  if (onRunScenario) await onRunScenario('B');
                  setHasTriggeredDemo(true);
                }}
                className="btn-primary text-xs h-8 px-4"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#090A0C]" />
                <span>Simulate Elena's Request</span>
              </button>
            </div>
            {hasTriggeredDemo && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[#22D3A7] space-y-1 animate-in fade-in">
                <div className="font-semibold">✓ Pipeline Executed in 380ms</div>
                <p className="text-[11px] text-white/70">
                  Intent understood → 24m tenure confirmed → Fraud risk scored 18/100 (Low) → Held at Release Guardian.
                </p>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      step: 4,
      title: 'The Safety Gate: Release Guardian Barrier',
      subtitle: 'Why $249 was stopped from executing automatically',
      content: (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-amber-200">
            <div className="flex items-center space-x-2 font-mono font-bold text-[#FFB000]">
              <Lock className="w-4 h-4" />
              <span>RELEASE GUARDIAN POLICY INTERCEPT</span>
            </div>
            <p className="text-xs text-white/90 leading-relaxed">
              Because the requested refund is <strong>$249.00 USD</strong> (exceeding the automatic $100 threshold), the Task Executor is cryptographically locked from calling Stripe API until an Operations Lead signs off.
            </p>
          </div>
        </div>
      ),
    },
    {
      step: 5,
      title: 'The Human Decision: You Are in Control',
      subtitle: 'Review structured evidence, recommendation & sign off',
      content: (
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-white/40 uppercase">Awaiting Sign-off</span>
                <h4 className="text-sm font-bold text-white">Elena Rostova — CS-2041 ($249.00)</h4>
                <p className="text-[11px] text-[#22D3A7]">OPERON Recommends: APPROVE (94% confidence)</p>
              </div>
              <button
                onClick={() => {
                  if (elenaCase && onApproveCase) onApproveCase(elenaCase.id);
                  setHasApproved(true);
                }}
                className="btn-primary text-xs h-9 px-4"
              >
                Approve Refund — $249.00
              </button>
            </div>
            {hasApproved && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-[#22D3A7]">
                ✓ Signature recorded. Task Executor dispatched payment refund to Stripe API.
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      step: 6,
      title: 'Verification & Cryptographic Provenance',
      subtitle: 'Immutable audit trail, ledger invariant reconciliation & SOC2 certificate',
      content: (
        <div className="space-y-4 text-xs">
          <p className="text-white/80 leading-relaxed">
            Validation Tester verified the ledger balance. An immutable SHA-256 hash was generated and sealed into the audit log.
          </p>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                if (elenaCase && onOpenCertificate) onOpenCertificate(elenaCase);
              }}
              className="btn-primary text-xs h-9 px-4"
            >
              <Award className="w-4 h-4 text-[#090A0C]" />
              <span>View Cryptographic Certificate</span>
            </button>
            <button
              onClick={() => onNavigateToTab?.('dashboard')}
              className="btn-secondary text-xs h-9 px-4"
            >
              Return to Overview
            </button>
          </div>
        </div>
      ),
    },
  ];

  const current = steps.find((s) => s.step === currentStep) || steps[0];

  return (
    <div
      id="judge-mode-page"
      className="flex-1 overflow-y-auto px-4 md:px-6 py-6 text-white space-y-6 select-none font-sans max-w-[1200px] mx-auto w-full"
    >
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-[#101216] border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Award className="w-4 h-4 text-[#FFB000]" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFB000] font-bold">
              3-MINUTE JUDGE WALKTHROUGH
            </span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">OPERON Pitch &amp; Live Evaluation Tour</h1>
          <p className="text-xs text-white/50">
            Follow this 6-step guided walkthrough to experience autonomous execution guarded by human-in-the-loop governance.
          </p>
        </div>

        {/* Step Counter Pills */}
        <div className="flex items-center space-x-1.5">
          {steps.map((s) => (
            <button
              key={s.step}
              onClick={() => setCurrentStep(s.step)}
              className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center transition-all cursor-pointer ${
                currentStep === s.step
                  ? 'bg-[#FFB000] text-[#090A0C] shadow-sm'
                  : currentStep > s.step
                  ? 'bg-emerald-500/20 text-[#22D3A7] border border-emerald-500/30'
                  : 'bg-white/[0.04] text-white/40 hover:text-white'
              }`}
            >
              {s.step}
            </button>
          ))}
        </div>
      </div>

      {/* Main Step Card */}
      <div className="p-6 md:p-8 rounded-2xl bg-[#101216] border border-white/[0.08] space-y-6">
        <div className="border-b border-white/[0.08] pb-4 space-y-1">
          <div className="text-[10px] font-mono text-[#FFB000] uppercase font-bold">
            Step {current.step} of 6
          </div>
          <h2 className="text-lg font-bold text-white">{current.title}</h2>
          <p className="text-xs text-white/50">{current.subtitle}</p>
        </div>

        {/* Dynamic Step Body */}
        <div className="min-h-[220px]">{current.content}</div>

        {/* Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-white/[0.08]">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="btn-secondary text-xs h-9 px-4 disabled:opacity-40"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setCurrentStep(1);
                setHasTriggeredDemo(false);
                setHasApproved(false);
              }}
              className="btn-secondary text-xs h-9 px-3"
              title="Reset walkthrough"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            {currentStep < 6 ? (
              <button
                onClick={() => setCurrentStep((prev) => Math.min(6, prev + 1))}
                className="btn-primary text-xs h-9 px-4"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#090A0C]" />
              </button>
            ) : (
              <button
                onClick={() => onNavigateToTab?.('dashboard')}
                className="btn-primary text-xs h-9 px-4"
              >
                <span>Finish &amp; Enter Dashboard</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
