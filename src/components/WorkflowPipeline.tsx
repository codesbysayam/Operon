import React, { useState } from 'react';
import { PipelineStep, AgentRole } from '../types';
import { StatusBadge } from './StatusBadge';
import {
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  Cpu,
  GitBranch,
  ListOrdered,
  Play,
  RotateCcw,
  Zap,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  FileCheck2,
  Bot,
  UserCheck,
  ChevronRight,
  Info,
  Maximize2,
} from 'lucide-react';

interface WorkflowPipelineProps {
  pipeline: PipelineStep[];
  isExecuting?: boolean;
  onRetryStep?: (stepId: string) => void;
  onRunFromStep?: (stepIndex: number) => void;
}

export const WorkflowPipeline: React.FC<WorkflowPipelineProps> = ({
  pipeline,
  isExecuting,
  onRetryStep,
  onRunFromStep,
}) => {
  const [viewMode, setViewMode] = useState<'flowchart' | 'timeline'>('flowchart');
  const [selectedStepIndex, setSelectedStepIndex] = useState<number>(0);

  const selectedStep = pipeline[selectedStepIndex] || pipeline[0];

  const getRoleIcon = (role: AgentRole) => {
    switch (role) {
      case 'analyst':
        return Zap;
      case 'planner':
        return GitBranch;
      case 'release_guardian':
        return ShieldAlert;
      case 'executor':
        return Cpu;
      case 'tester':
        return FileCheck2;
      case 'fraud_sentinel':
        return ShieldCheck;
      default:
        return Bot;
    }
  };

  return (
    <div id="workflow-pipeline-visualizer" className="space-y-4 select-none">
      {/* Top Visualizer Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center space-x-2">
          <Cpu className="w-4 h-4 text-[#FFB000]" />
          <h3 className="text-sm font-semibold text-white">Multi-Agent Execution Pipeline Flowchart</h3>
        </div>

        <div className="flex items-center space-x-2">
          {isExecuting && (
            <div className="flex items-center space-x-2 text-xs font-mono text-[#FFB000] bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-500/30">
              <RefreshCw className="w-3 h-3 animate-spin" />
              <span>Pipeline Running...</span>
            </div>
          )}

          {/* View Mode Switcher */}
          <div className="flex items-center bg-white/[0.04] p-0.5 rounded-xl border border-white/[0.08] text-xs">
            <button
              onClick={() => setViewMode('flowchart')}
              className={`px-3 py-1 rounded-lg font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'flowchart'
                  ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Interactive Flowchart</span>
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1 rounded-lg font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Step Timeline</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODE 1: INTERACTIVE HORIZONTAL FLOWCHART */}
      {viewMode === 'flowchart' ? (
        <div className="space-y-4">
          {/* Scrollable Flowchart Graph Canvas */}
          <div className="relative bg-[#08090D] border border-white/[0.08] rounded-2xl p-5 overflow-x-auto min-h-[220px]">
            {/* Background Grid Pattern */}
            <div
              className="absolute inset-0 opacity-20 pointer-events-none rounded-2xl"
              style={{
                backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 0)`,
                backgroundSize: '16px 16px',
              }}
            />

            {/* SVG Connecting Flow Lines */}
            <div className="flex items-center min-w-max space-x-3 relative z-10 py-2">
              {pipeline.map((step, index) => {
                const isSelected = selectedStepIndex === index;
                const isCompleted = step.status === 'completed';
                const isRunning = step.status === 'running';
                const isAwaiting = step.status === 'awaiting_approval';
                const StepIcon = getRoleIcon(step.agentRole);

                const isGate =
                  step.agentRole === 'release_guardian' ||
                  step.stepName.toLowerCase().includes('approval') ||
                  step.stepName.toLowerCase().includes('gate');

                return (
                  <React.Fragment key={step.id || index}>
                    {/* Flowchart Step Node */}
                    <div
                      onClick={() => setSelectedStepIndex(index)}
                      className={`w-[220px] shrink-0 p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                        isSelected
                          ? 'ring-2 ring-[#FFB000] shadow-[0_0_20px_rgba(255,176,0,0.25)] bg-[#12151D]'
                          : 'bg-[#0E1017] hover:bg-[#141722]'
                      } ${
                        isGate
                          ? 'border-amber-500/40 bg-amber-500/[0.04]'
                          : isCompleted
                          ? 'border-emerald-500/30'
                          : isRunning
                          ? 'border-amber-400/60 animate-pulse'
                          : 'border-white/[0.08]'
                      }`}
                    >
                      {/* Top Node Pill */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-1.5">
                          <div
                            className={`p-1 rounded-lg ${
                              isGate
                                ? 'bg-amber-500/20 text-[#FFB000]'
                                : isCompleted
                                ? 'bg-emerald-500/20 text-[#22D3A7]'
                                : isRunning
                                ? 'bg-amber-500/20 text-[#FFB000]'
                                : 'bg-white/10 text-white/60'
                            }`}
                          >
                            <StepIcon className="w-3 h-3" />
                          </div>
                          <span className="text-[9px] font-mono uppercase tracking-wider text-white/50">
                            Step {index + 1}
                          </span>
                        </div>

                        <StatusBadge status={step.status} size="xs" />
                      </div>

                      {/* Title & Agent */}
                      <h4 className="text-xs font-bold text-white leading-snug line-clamp-1 mb-0.5">
                        {step.stepName}
                      </h4>
                      <p className="text-[10px] text-white/50 font-mono truncate">
                        {step.agentName}
                      </p>

                      {/* Confidence / Risk Indicator */}
                      <div className="flex items-center justify-between pt-2 mt-2 border-t border-white/[0.06] text-[10px] font-mono">
                        <span className="text-white/40">Confidence</span>
                        <span
                          className={`font-bold ${
                            step.confidenceScore && step.confidenceScore > 90
                              ? 'text-[#22D3A7]'
                              : 'text-[#FFB000]'
                          }`}
                        >
                          {step.confidenceScore ?? 95}%
                        </span>
                      </div>
                    </div>

                    {/* Connecting Arrow */}
                    {index < pipeline.length - 1 && (
                      <div className="flex flex-col items-center justify-center shrink-0 px-1 text-white/30">
                        <div className="w-6 h-0.5 bg-gradient-to-r from-white/20 to-white/40 relative">
                          <ArrowRight className="w-3.5 h-3.5 absolute -right-2 -top-1.5 text-white/50" />
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Selected Step Deep Inspector Box */}
          {selectedStep && (
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-[#FFB000]">
                    STEP {selectedStepIndex + 1}:
                  </span>
                  <h4 className="text-xs font-bold text-white">{selectedStep.stepName}</h4>
                  <span className="text-white/30">•</span>
                  <span className="text-[11px] font-mono text-white/60">
                    Agent: {selectedStep.agentName} ({selectedStep.agentRole})
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  {onRunFromStep && (
                    <button
                      onClick={() => onRunFromStep(selectedStepIndex)}
                      className="px-2.5 py-1 rounded-lg bg-[#FFB000]/15 hover:bg-[#FFB000]/25 text-[#FFB000] border border-[#FFB000]/30 text-[10px] font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Run from here</span>
                    </button>
                  )}
                  {onRetryStep && (
                    <button
                      onClick={() => onRetryStep(selectedStep.id)}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-white/80 border border-white/[0.08] text-[10px] font-semibold flex items-center space-x-1 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry Step</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Step Input & Output Data */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-white/40 block">Input Parameters</span>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/[0.04] text-[11px] font-mono text-white/70 leading-relaxed min-h-[60px]">
                    {selectedStep.input || 'Initial workflow payload and context memory token passed.'}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase text-white/40 block">Computed Output &amp; Verdict</span>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/[0.04] text-[11px] font-mono text-[#22D3A7] leading-relaxed min-h-[60px]">
                    {selectedStep.output || 'Step execution completed with full safety invariant compliance.'}
                  </div>
                </div>
              </div>

              {selectedStep.reasoning && (
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04] text-[11px] text-white/60 flex items-start space-x-2">
                  <Info className="w-3.5 h-3.5 text-[#FFB000] shrink-0 mt-0.5" />
                  <span><strong>Reasoning Trace:</strong> {selectedStep.reasoning}</span>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* VIEW MODE 2: DETAILED VERTICAL TIMELINE */
        <div className="relative pl-6 space-y-5">
          {/* Vertical Connecting Line */}
          <div className="absolute left-[11px] top-3 bottom-3 w-0 border-l border-dashed border-white/[0.15]" />

          {pipeline.map((step, index) => {
            const isDone = step.status === 'completed';
            const isRunning = step.status === 'running';
            const isAwaiting = step.status === 'awaiting_approval';

            return (
              <div key={step.id || index} className="relative flex items-start gap-4 group">
                {/* Node Icon */}
                <div
                  className={`absolute -left-6 flex h-[23px] w-[23px] items-center justify-center rounded-full text-xs font-bold ring-4 ring-[#08090D] z-10 transition-all ${
                    isDone
                      ? 'bg-[#22D3A7] text-[#08090D]'
                      : isRunning
                      ? 'bg-[#FFB000] text-[#08090D] animate-pulse'
                      : isAwaiting
                      ? 'bg-[#FFB000] text-[#08090D]'
                      : 'bg-white/[0.08] text-white/40 border border-white/[0.1]'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : isRunning ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : isAwaiting ? (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  ) : (
                    index + 1
                  )}
                </div>

                {/* Step Card Content */}
                <div className="flex-1 p-4 rounded-[18px] bg-white/[0.03] hover:bg-white/[0.05] border border-white/[0.06] space-y-3 transition-all">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-mono uppercase bg-white/[0.06] text-white/70 px-2 py-0.5 rounded border border-white/[0.08]">
                        {step.agentRole.replace('_', ' ')}
                      </span>
                      <h4 className="text-xs font-semibold text-white">{step.agentName}</h4>
                    </div>
                    <StatusBadge status={step.status} size="xs" />
                  </div>

                  <p className="text-xs font-semibold text-white/90">{step.stepName}</p>

                  {step.output && (
                    <p className="text-[11px] text-white/70 font-mono bg-white/[0.02] p-3 rounded-xl border border-white/[0.04] leading-relaxed">
                      {step.output}
                    </p>
                  )}

                  {step.confidenceScore !== undefined && (
                    <div className="flex items-center justify-between pt-1 text-[10px] text-white/40 font-mono">
                      <span>
                        Confidence: <strong className="text-[#22D3A7]">{step.confidenceScore}%</strong>
                      </span>
                      {step.reasoning && <span className="italic text-white/40">{step.reasoning}</span>}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
