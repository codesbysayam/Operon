import React from 'react';
import {
  LayoutDashboard,
  GitMerge,
  ShieldCheck,
  Activity,
  BarChart3,
  Settings,
  Users,
  Sliders,
  Layers,
  Sparkles,
  Flame,
  FileCheck2,
  HeartPulse,
  Award,
  FolderKanban,
  Wrench,
  History,
  FileText,
  X,
} from 'lucide-react';
import { WorkspaceType, AgentInfo } from '../types';

export type PageTab =
  | 'dashboard'
  | 'cases'
  | 'workflows'
  | 'approvals'
  | 'agents'
  | 'skills'
  | 'governance'
  | 'activity'
  | 'audit'
  | 'incidents'
  | 'analytics'
  | 'health'
  | 'settings'
  | 'demo'
  | 'judge';

interface SidebarProps {
  activePage: PageTab;
  setActivePage: (page: PageTab) => void;
  pendingApprovalsCount: number;
  activeAgentsCount?: number;
  openIncidentsCount?: number;
  agents?: AgentInfo[];
  store?: { agents: AgentInfo[] };
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  onOpenCreateModal?: () => void;
  onOpenProfileModal?: () => void;
  onOpenSimulator?: () => void;
  onOpenArchitecture?: () => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const {
    activePage,
    setActivePage,
    pendingApprovalsCount,
    activeAgentsCount: propActiveCount,
    openIncidentsCount = 1,
    agents,
    activeWorkspace,
    setActiveWorkspace,
    onOpenProfileModal,
    onOpenSimulator,
    onOpenArchitecture,
    isMobileOpen = false,
    onCloseMobile,
  } = props;

  const store = props.store || { agents: agents || [] };
  const activeAgentsCount =
    propActiveCount !== undefined
      ? propActiveCount
      : store.agents.filter((a) => a.status === 'active').length;

  const navSections: {
    category: string;
    items: {
      id: PageTab;
      label: string;
      icon: React.ReactNode;
      badge?: string | number;
      badgeVariant?: 'amber' | 'neutral' | 'success' | 'red';
    }[];
  }[] = [
    {
      category: 'COMMAND',
      items: [
        {
          id: 'dashboard',
          label: 'Overview',
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: 'cases',
          label: 'Cases',
          icon: <FolderKanban className="w-4 h-4" />,
        },
        {
          id: 'workflows',
          label: 'Workflows',
          icon: <GitMerge className="w-4 h-4" />,
          badge: 6,
          badgeVariant: 'neutral',
        },
        {
          id: 'approvals',
          label: 'Approvals',
          icon: <ShieldCheck className="w-4 h-4" />,
          badge: pendingApprovalsCount,
          badgeVariant: pendingApprovalsCount > 0 ? 'amber' : 'neutral',
        },
      ],
    },
    {
      category: 'WORKFORCE',
      items: [
        {
          id: 'agents',
          label: 'Agents',
          icon: <Users className="w-4 h-4" />,
          badge: `${activeAgentsCount} Online`,
          badgeVariant: activeAgentsCount > 0 ? 'success' : 'neutral',
        },
        {
          id: 'skills',
          label: 'Capabilities',
          icon: <Wrench className="w-4 h-4" />,
        },
      ],
    },
    {
      category: 'GOVERNANCE',
      items: [
        {
          id: 'governance',
          label: 'Policies',
          icon: <FileCheck2 className="w-4 h-4" />,
          badge: 'v3.2',
          badgeVariant: 'neutral',
        },
        {
          id: 'activity',
          label: 'Decision History',
          icon: <History className="w-4 h-4" />,
        },
      ],
    },
    {
      category: 'OBSERVABILITY',
      items: [
        {
          id: 'audit',
          label: 'Audit',
          icon: <FileText className="w-4 h-4" />,
        },
        {
          id: 'incidents',
          label: 'Incidents',
          icon: <Flame className="w-4 h-4" />,
          badge: openIncidentsCount > 0 ? `${openIncidentsCount} Active` : undefined,
          badgeVariant: openIncidentsCount > 0 ? 'red' : 'neutral',
        },
        {
          id: 'analytics',
          label: 'Analytics',
          icon: <BarChart3 className="w-4 h-4" />,
        },
      ],
    },
    {
      category: 'SYSTEM',
      items: [
        {
          id: 'health',
          label: 'Health',
          icon: <HeartPulse className="w-4 h-4" />,
          badge: '100%',
          badgeVariant: 'success',
        },
        {
          id: 'settings',
          label: 'Settings',
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
    {
      category: 'DEMO',
      items: [
        {
          id: 'demo',
          label: 'Scenarios',
          icon: <Sparkles className="w-4 h-4" />,
          badge: 'Interactive',
          badgeVariant: 'amber',
        },
        {
          id: 'judge',
          label: 'Judge Mode',
          icon: <Award className="w-4 h-4" />,
          badge: '3-Min',
          badgeVariant: 'amber',
        },
      ],
    },
  ];

  const renderNavContent = (isMobile = false) => (
    <>
      {/* Brand Header */}
      <div className="flex items-center justify-between px-2 py-2 mb-2">
        <div className="flex items-center space-x-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFB000] text-[#090A0C] font-bold text-xs shadow-[0_2px_8px_rgba(255,176,0,0.25)] shrink-0">
            Ω
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-1.5">
              <span className="text-xs font-bold tracking-tight text-white">OPERON</span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-white/[0.08] text-white/70">
                PRO
              </span>
            </div>
          </div>
        </div>

        {isMobile && onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation Body */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0 text-xs">
        {navSections.map((section) => (
          <div key={section.category} className="space-y-0.5">
            <p className="px-2 py-1 text-[9px] font-semibold tracking-wider text-white/35 uppercase font-mono">
              {section.category}
            </p>
            <nav className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-item-${item.id}`}
                    onClick={() => {
                      setActivePage(item.id);
                      if (isMobile && onCloseMobile) {
                        onCloseMobile();
                      }
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-all text-left cursor-pointer gap-2 relative ${
                      isActive
                        ? 'bg-white/[0.09] text-white font-semibold shadow-sm'
                        : 'text-white/60 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <div className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#FFB000] rounded-r-full" />
                    )}

                    <div className="flex items-center space-x-2.5 min-w-0 flex-1 pl-0.5">
                      <span className={`shrink-0 ${isActive ? 'text-[#FFB000]' : 'text-white/50'}`}>
                        {item.icon}
                      </span>
                      <span className="text-xs truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[9px] font-mono font-medium shrink-0 ${
                          item.badgeVariant === 'amber' && typeof item.badge === 'number' && item.badge > 0
                            ? 'bg-[#FFB000] text-[#090A0C] font-bold shadow-[0_1px_4px_rgba(255,176,0,0.3)]'
                            : item.badgeVariant === 'amber'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/25'
                            : item.badgeVariant === 'success'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25'
                            : item.badgeVariant === 'red'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/25'
                            : 'bg-white/[0.07] text-white/60 border border-white/10'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}

        {/* Quick Tools */}
        {(onOpenSimulator || onOpenArchitecture) && (
          <div className="pt-2 border-t border-white/[0.07] space-y-1">
            <p className="px-2 py-0.5 text-[9px] font-semibold tracking-wider text-white/35 uppercase font-mono">
              TOOLS
            </p>
            {onOpenSimulator && (
              <button
                onClick={() => {
                  onOpenSimulator();
                  if (isMobile && onCloseMobile) onCloseMobile();
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-white/60 hover:text-[#FFB000] hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center space-x-2.5">
                  <Sliders className="w-3.5 h-3.5 text-[#FFB000]" />
                  <span className="text-xs">Policy Sandbox</span>
                </div>
              </button>
            )}
            {onOpenArchitecture && (
              <button
                onClick={() => {
                  onOpenArchitecture();
                  if (isMobile && onCloseMobile) onCloseMobile();
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-white/60 hover:text-purple-300 hover:bg-white/[0.04] transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center space-x-2.5">
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-xs">8-Agent Topology</span>
                </div>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Operator Profile Card */}
      <div className="pt-3 mt-auto border-t border-white/[0.08] shrink-0">
        <div
          onClick={() => {
            onOpenProfileModal?.();
            if (isMobile && onCloseMobile) onCloseMobile();
          }}
          className="p-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.07] flex items-center justify-between gap-2 transition-colors cursor-pointer group"
          title="Sayam Mukherjee (Operations Lead)"
        >
          <div className="flex items-center space-x-2 min-w-0 flex-1">
            <div className="relative shrink-0">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#FFB000] text-[#090A0C] font-bold text-[10px]">
                SM
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#22D3A7] ring-1 ring-[#0A0B0E]" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-[11px] font-semibold text-white truncate leading-tight">
                Sayam M.
              </h4>
              <p className="text-[9px] text-white/40 font-mono truncate">Operations Lead</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar Rail */}
      <aside
        id="app-sidebar"
        className="w-[240px] min-w-[240px] max-w-[240px] bg-[#0A0B0E] border-r border-white/[0.08] flex-col p-3.5 h-full max-h-screen z-30 select-none shrink-0 font-sans hidden md:flex"
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Slide-Out Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={onCloseMobile}
          />

          {/* Drawer Sheet */}
          <div className="relative w-[280px] max-w-[85vw] bg-[#0A0B0E] border-r border-white/[0.12] p-3.5 flex flex-col h-full z-10 shadow-2xl animate-in slide-in-from-left duration-200">
            {renderNavContent(true)}
          </div>
        </div>
      )}
    </>
  );
};
