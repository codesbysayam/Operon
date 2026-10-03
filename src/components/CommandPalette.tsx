import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Zap,
  Play,
  ShieldCheck,
  Users,
  FileCheck2,
  Activity,
  Flame,
  BarChart3,
  Sliders,
  Settings,
  Sparkles,
  ArrowRight,
  X,
  Layers,
  HeartPulse,
  Award,
  FolderKanban,
  CheckCircle2,
} from 'lucide-react';
import { PageTab } from './Sidebar';
import { WorkflowDefinition, ApprovalCase, WorkspaceType } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: PageTab) => void;
  onSelectWorkflow?: (wf: WorkflowDefinition) => void;
  onSelectCase?: (caseItem: ApprovalCase) => void;
  onOpenSimulator?: () => void;
  onOpenArchitecture?: () => void;
  onRunDemoWorkflow?: () => void;
  workflows: WorkflowDefinition[];
  cases: ApprovalCase[];
  activeWorkspace: WorkspaceType;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onSelectWorkflow,
  onSelectCase,
  onOpenSimulator,
  onOpenArchitecture,
  onRunDemoWorkflow,
  workflows,
  cases,
  activeWorkspace,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Open
          const evt = new CustomEvent('open-command-palette');
          window.dispatchEvent(evt);
        }
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredWorkflows = workflows.filter(
    (w) =>
      w.name.toLowerCase().includes(query.toLowerCase()) ||
      w.description.toLowerCase().includes(query.toLowerCase()) ||
      w.workspace.toLowerCase().includes(query.toLowerCase())
  );

  const filteredCases = cases.filter(
    (c) =>
      c.caseNumber.toLowerCase().includes(query.toLowerCase()) ||
      c.customerName.toLowerCase().includes(query.toLowerCase()) ||
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.summary.toLowerCase().includes(query.toLowerCase())
  );

  const navigationCommands = [
    { label: 'Overview', desc: 'Operational dashboard & daily priorities', tab: 'dashboard' as PageTab, icon: Zap },
    { label: 'Cases', desc: 'Browse and inspect all operational cases', tab: 'cases' as PageTab, icon: FolderKanban },
    { label: 'Workflows', desc: 'Automated agent pipelines & blueprints', tab: 'workflows' as PageTab, icon: Layers },
    { label: 'Approvals Queue', desc: 'Human review & policy gate approvals', tab: 'approvals' as PageTab, icon: ShieldCheck },
    { label: 'Agent Workforce', desc: '8 specialized operational agents', tab: 'agents' as PageTab, icon: Users },
    { label: 'Policy Governance', desc: 'Configure immutable guardrails & limits', tab: 'governance' as PageTab, icon: FileCheck2 },
    { label: 'Audit Stream', desc: 'Human & cryptographic event logs', tab: 'audit' as PageTab, icon: Activity },
    { label: 'Analytics & SLA', desc: 'Operational velocity & automation ROI', tab: 'analytics' as PageTab, icon: BarChart3 },
    { label: 'System Health', desc: 'Live infrastructure & provider status', tab: 'health' as PageTab, icon: HeartPulse },
    { label: 'Judge Mode', desc: '3-Minute interactive presentation walkthrough', tab: 'judge' as PageTab, icon: Award },
    { label: 'Demo Scenarios', desc: 'Test real-world operational scenarios', tab: 'demo' as PageTab, icon: Sparkles },
    { label: 'Settings', desc: 'Environment modes & preferences', tab: 'settings' as PageTab, icon: Settings },
  ].filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(query.toLowerCase()) ||
      cmd.desc.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-8 sm:pt-20 px-3 sm:px-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#101216] border border-white/[0.12] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[calc(100dvh-4rem)] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-white/[0.08] gap-3 bg-[#15171C]">
          <Search className="w-5 h-5 text-white/40 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cases, workflows, agents, or type a command..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/35 outline-none font-sans"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-white/40 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="text-[10px] font-mono text-white/40 px-2 py-0.5 rounded bg-white/[0.06] border border-white/[0.08]">
            ESC
          </kbd>
        </div>

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4 text-xs flex-1">
          {/* Quick Actions if query is empty */}
          {!query && (
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 px-2.5 py-1">
                Quick Actions
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  onClick={() => {
                    onNavigate('judge');
                    onClose();
                  }}
                  className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-left transition-colors cursor-pointer group"
                >
                  <Award className="w-4 h-4 text-[#FFB000] shrink-0" />
                  <div>
                    <div className="text-white font-medium group-hover:text-[#FFB000] transition-colors">
                      Start 3-Min Judge Demo
                    </div>
                    <div className="text-[11px] text-white/40">Step-by-step presentation</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onNavigate('approvals');
                    onClose();
                  }}
                  className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-left transition-colors cursor-pointer group"
                >
                  <ShieldCheck className="w-4 h-4 text-[#22D3A7] shrink-0" />
                  <div>
                    <div className="text-white font-medium group-hover:text-[#22D3A7] transition-colors">
                      Review Pending Approvals
                    </div>
                    <div className="text-[11px] text-white/40">Open human decision center</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onOpenSimulator?.();
                    onClose();
                  }}
                  className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-left transition-colors cursor-pointer group"
                >
                  <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-white font-medium group-hover:text-amber-300 transition-colors">
                      Run Policy Simulator
                    </div>
                    <div className="text-[11px] text-white/40">Test dynamic thresholds</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    onNavigate('health');
                    onClose();
                  }}
                  className="flex items-center space-x-3 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-left transition-colors cursor-pointer group"
                >
                  <HeartPulse className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <div className="text-white font-medium group-hover:text-sky-300 transition-colors">
                      System Health Check
                    </div>
                    <div className="text-[11px] text-white/40">Verify all 8 agents & invariants</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Navigation Section */}
          {navigationCommands.length > 0 && (
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 px-2.5 py-1">
                Navigation
              </div>
              <div className="space-y-1">
                {navigationCommands.map((cmd) => {
                  const Icon = cmd.icon;
                  return (
                    <button
                      key={cmd.tab}
                      onClick={() => {
                        onNavigate(cmd.tab);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.07] border border-transparent hover:border-white/[0.08] transition-colors cursor-pointer group text-left"
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-4 h-4 text-white/50 group-hover:text-[#FFB000] transition-colors" />
                        <div>
                          <div className="text-white font-medium group-hover:text-[#FFB000] transition-colors">
                            {cmd.label}
                          </div>
                          <div className="text-[11px] text-white/40">{cmd.desc}</div>
                        </div>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-white/30 group-hover:text-white transition-transform group-hover:translate-x-0.5" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cases Section */}
          {filteredCases.length > 0 && (
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 px-2.5 py-1">
                Cases ({filteredCases.length})
              </div>
              <div className="space-y-1">
                {filteredCases.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectCase?.(c);
                      onNavigate('cases');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.07] border border-transparent hover:border-white/[0.08] transition-colors cursor-pointer group text-left"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-semibold text-white group-hover:text-[#FFB000] transition-colors">
                          {c.caseNumber}
                        </span>
                        <span className="text-white/40">•</span>
                        <span className="text-white/80">{c.customerName}</span>
                        {c.amount && (
                          <span className="text-[#FFB000] font-mono font-semibold">
                            ${c.amount.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-white/40 line-clamp-1">{c.title}</div>
                    </div>
                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${
                        c.status === 'pending'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : c.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {c.status === 'pending' ? 'Needs Review' : c.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Workflows Section */}
          {filteredWorkflows.length > 0 && (
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider text-white/40 px-2.5 py-1">
                Workflows ({filteredWorkflows.length})
              </div>
              <div className="space-y-1">
                {filteredWorkflows.slice(0, 4).map((wf) => (
                  <button
                    key={wf.id}
                    onClick={() => {
                      onSelectWorkflow?.(wf);
                      onNavigate('workflows');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.07] border border-transparent hover:border-white/[0.08] transition-colors cursor-pointer group text-left"
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-white font-medium group-hover:text-[#FFB000] transition-colors">
                          {wf.name}
                        </span>
                        <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-white/[0.08] text-white/60">
                          {wf.workspace}
                        </span>
                      </div>
                      <div className="text-[11px] text-white/40 line-clamp-1">{wf.description}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-white/30 group-hover:text-white" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {query && navigationCommands.length === 0 && filteredCases.length === 0 && filteredWorkflows.length === 0 && (
            <div className="py-8 text-center space-y-1">
              <p className="text-sm text-white/60">No matching commands or resources found.</p>
              <p className="text-xs text-white/40">Try typing &quot;refund&quot;, &quot;approval&quot;, &quot;agent&quot;, or &quot;health&quot;</p>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 border-t border-white/[0.08] bg-[#15171C] flex items-center justify-between text-[11px] text-white/40 font-mono">
          <span>OPERON Autonomous Operations</span>
          <div className="flex items-center space-x-3">
            <span>Use ↑↓ to navigate</span>
            <span>ESC to close</span>
          </div>
        </div>
      </div>
    </div>
  );
};
