import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Sparkles,
  Zap,
  FlaskConical,
  X,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  Award,
  CheckCircle2,
  Lock,
  ChevronDown,
  Menu,
} from 'lucide-react';
import {
  WorkspaceType,
  ExecutionMode,
  WorkflowDefinition,
  ApprovalCase,
  AuditLogEntry,
} from '../types';
import { PageTab } from './Sidebar';

interface HeaderProps {
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
  pendingApprovalsCount: number;
  workflows: WorkflowDefinition[];
  cases: ApprovalCase[];
  auditLogs: AuditLogEntry[];
  onSelectWorkflow?: (wf: WorkflowDefinition) => void;
  onNavigateToTab?: (tab: PageTab) => void;
  onOpenCreateWorkflow?: () => void;
  onRunDemoWorkflow?: () => void;
  onOpenSimulator?: () => void;
  onOpenArchitecture?: () => void;
  isProfileModalOpen?: boolean;
  setIsProfileModalOpen?: (open: boolean) => void;
  onOpenCommandPalette?: () => void;
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeWorkspace,
  setActiveWorkspace,
  executionMode,
  setExecutionMode,
  pendingApprovalsCount,
  workflows,
  cases,
  onSelectWorkflow,
  onNavigateToTab,
  onOpenSimulator,
  onOpenArchitecture,
  onOpenCommandPalette,
  onOpenMobileMenu,
  setIsProfileModalOpen,
}) => {
  const [showLiveConfirmModal, setShowLiveConfirmModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleModeChange = (mode: ExecutionMode) => {
    if (mode === 'live' && executionMode !== 'live') {
      setShowLiveConfirmModal(true);
    } else {
      setExecutionMode(mode);
    }
  };

  const pendingCases = cases.filter((c) => c.status === 'pending');

  return (
    <>
      <header
        id="app-header"
        className="h-14 border-b border-white/[0.08] bg-[#0A0B0E] px-3 sm:px-4 md:px-6 flex items-center justify-between sticky top-0 z-40 select-none gap-2 sm:gap-4 shrink-0 font-sans"
      >
        {/* Left: Mobile Drawer Trigger + Mobile Brand + System Status */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {onOpenMobileMenu && (
            <button
              onClick={onOpenMobileMenu}
              className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/80 md:hidden flex items-center justify-center cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-4 h-4 text-white" />
            </button>
          )}

          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22D3A7] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22D3A7]" />
            </span>
            <span className="text-xs font-medium text-white/70 hidden sm:inline">
              Operational
            </span>
          </div>

          <div className="h-4 w-px bg-white/10 hidden sm:block" />

          {/* Workspace Quick Tag */}
          <div className="hidden lg:flex items-center space-x-1.5 text-[11px] font-mono text-white/50">
            <span>Workspace:</span>
            <span className="text-white font-medium uppercase">{activeWorkspace}</span>
          </div>
        </div>

        {/* Center: Clean Search Bar / Command Palette Trigger */}
        <div className="flex-1 max-w-md mx-auto">
          <button
            onClick={() => onOpenCommandPalette?.()}
            className="w-full flex items-center justify-between px-3.5 py-1.5 bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] hover:border-white/[0.15] rounded-xl text-xs text-white/40 hover:text-white/70 transition-all cursor-pointer group"
          >
            <div className="flex items-center space-x-2.5">
              <Search className="w-3.5 h-3.5 text-white/40 group-hover:text-white/70 transition-colors" />
              <span className="truncate">Search cases, workflows, agents...</span>
            </div>
            <kbd className="text-[10px] font-mono text-white/40 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Environment Selector + Notifications + Profile */}
        <div className="flex items-center space-x-2.5 shrink-0">
          {/* Environment Mode Switcher */}
          <div className="flex items-center bg-white/[0.04] p-0.5 rounded-lg border border-white/[0.08]">
            <button
              onClick={() => handleModeChange('demo')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                executionMode === 'demo'
                  ? 'bg-[#FFB000] text-[#090A0C] font-semibold shadow-xs'
                  : 'text-white/50 hover:text-white'
              }`}
              title="DEMO: Safe local simulation with zero external side effects"
            >
              Demo
            </button>
            <button
              onClick={() => handleModeChange('sandbox')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                executionMode === 'sandbox'
                  ? 'bg-[#5D9EFF] text-[#090A0C] font-semibold shadow-xs'
                  : 'text-white/50 hover:text-white'
              }`}
              title="SANDBOX: Connected to test APIs & mock ledgers"
            >
              Sandbox
            </button>
            <button
              onClick={() => handleModeChange('live')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                executionMode === 'live'
                  ? 'bg-[#22D3A7] text-[#090A0C] font-semibold shadow-xs'
                  : 'text-white/50 hover:text-white'
              }`}
              title="LIVE: Production operations guarded by Release Guardian"
            >
              Live
            </button>
          </div>

          {/* System Health Quick Icon */}
          <button
            onClick={() => onNavigateToTab?.('health')}
            className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white/60 hover:text-[#22D3A7] transition-colors cursor-pointer"
            title="System Health: All agents operational"
          >
            <HeartPulse className="w-4 h-4" />
          </button>

          {/* Notifications / Approvals Bell */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-lg border transition-all cursor-pointer ${
                pendingApprovalsCount > 0
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                  : 'bg-white/[0.04] border-white/[0.08] text-white/60 hover:text-white hover:bg-white/[0.08]'
              }`}
              title={`${pendingApprovalsCount} decisions need attention`}
            >
              <Bell className="w-4 h-4" />
              {pendingApprovalsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FFB000] text-[#090A0C] text-[9px] font-bold">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>

            {/* Notifications Popover */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-[#101216] border border-white/[0.12] rounded-2xl p-3 shadow-2xl z-50 text-xs space-y-2.5 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                  <span className="font-semibold text-white">What Needs Attention</span>
                  <span className="text-[10px] font-mono text-[#FFB000]">
                    {pendingApprovalsCount} pending
                  </span>
                </div>

                {pendingCases.length === 0 ? (
                  <div className="py-6 text-center text-white/50">
                    <CheckCircle2 className="w-6 h-6 text-[#22D3A7] mx-auto mb-1.5 opacity-80" />
                    <p className="font-medium text-white/80">You're all caught up.</p>
                    <p className="text-[11px] text-white/40">No pending approvals waiting for you.</p>
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-64 overflow-y-auto">
                    {pendingCases.map((c) => (
                      <div
                        key={c.id}
                        onClick={() => {
                          onNavigateToTab?.('approvals');
                          setShowNotifications(false);
                        }}
                        className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono font-semibold text-white">
                            {c.caseNumber}
                          </span>
                          {c.amount && (
                            <span className="font-mono text-[#FFB000] font-bold">
                              ${c.amount.toFixed(2)}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-white/70 line-clamp-1">{c.title}</p>
                        <p className="text-[10px] text-white/40 mt-1">Requires human sign-off</p>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => {
                    onNavigateToTab?.('approvals');
                    setShowNotifications(false);
                  }}
                  className="w-full py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-center font-medium text-white text-[11px] transition-colors cursor-pointer"
                >
                  Open Approvals Queue →
                </button>
              </div>
            )}
          </div>

          {/* User Profile Avatar */}
          <button
            onClick={() => setIsProfileModalOpen?.(true)}
            className="flex items-center space-x-2 p-1 pl-1.5 pr-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors cursor-pointer"
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FFB000] text-[#090A0C] font-bold text-[10px]">
              SM
            </div>
            <span className="text-xs font-medium text-white/80 hidden md:inline">
              Sayam
            </span>
          </button>
        </div>
      </header>

      {/* Live Mode Confirmation Modal */}
      {showLiveConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
          onClick={() => setShowLiveConfirmModal(false)}
        >
          <div
            className="w-full max-w-md bg-[#101216] border border-white/[0.12] rounded-2xl p-6 shadow-2xl space-y-4 font-sans"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-[#22D3A7] border border-emerald-500/30">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Switch to Live Mode</h3>
                <p className="text-xs text-white/50">Production Operations Guardrails</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs text-white/70 leading-relaxed space-y-2">
              <p>
                In <strong>Live Mode</strong>, approved operations will execute against real external APIs (refunds, role provisioning, payment orders).
              </p>
              <p className="text-[#22D3A7]">
                ✓ The <strong>Release Guardian</strong> remains strictly active and will always pause actions outside automatic thresholds for your decision.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowLiveConfirmModal(false)}
                className="btn-secondary text-xs h-9 px-4"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setExecutionMode('live');
                  setShowLiveConfirmModal(false);
                }}
                className="btn-primary text-xs h-9 px-4"
              >
                Confirm Live Mode
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
