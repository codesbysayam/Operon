import React, { useState, useEffect } from 'react';
import { useAppStore } from './orchestrator/store';
import { Header } from './components/Header';
import { Sidebar, PageTab } from './components/Sidebar';
import { DashboardPage } from './components/DashboardPage';
import { WorkflowsPage } from './pages/WorkflowsPage';
import { WorkflowDetailPage } from './pages/WorkflowDetailPage';
import { ApprovalsPage } from './pages/ApprovalsPage';
import { CasesPage } from './pages/CasesPage';
import { AgentsPage } from './pages/AgentsPage';
import { SkillsPage } from './pages/SkillsPage';
import { ActivityPage } from './pages/ActivityPage';
import { AuditPage } from './pages/AuditPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';
import { GovernancePage } from './pages/GovernancePage';
import { IncidentsPage } from './pages/IncidentsPage';
import { HealthPage } from './pages/HealthPage';
import { DemoScenariosPage } from './pages/DemoScenariosPage';
import { JudgeModePage } from './pages/JudgeModePage';
import { CommandPalette } from './components/CommandPalette';
import { ToastContainer } from './components/ToastContainer';
import { PolicySimulatorModal } from './components/PolicySimulatorModal';
import { ExecutionReplayTheaterModal } from './components/ExecutionReplayTheaterModal';
import { GovernanceCertificateModal } from './components/GovernanceCertificateModal';
import { ArchitectureModal } from './components/ArchitectureModal';
import { CreateWorkflowModal } from './components/CreateWorkflowModal';
import { OperatorProfileModal } from './components/OperatorProfileModal';
import { WorkflowDefinition, WorkspaceType, ApprovalCase } from './types';
import {
  LayoutDashboard,
  GitMerge,
  ShieldCheck,
  Users,
  Activity,
  BarChart3,
  Settings,
  Plus,
  Zap,
  X,
  Sparkles,
  Award,
  FolderKanban,
  Menu,
} from 'lucide-react';

export function App() {
  const store = useAppStore();
  const [activePage, setActivePage] = useState<PageTab>('dashboard');
  const [selectedWorkflow, setSelectedWorkflow] = useState<WorkflowDefinition | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  // Additional Feature Modals State
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isReplayOpen, setIsReplayOpen] = useState(false);
  const [replayCase, setReplayCase] = useState<ApprovalCase | null>(null);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [certificateCase, setCertificateCase] = useState<ApprovalCase | null>(null);
  const [isArchitectureOpen, setIsArchitectureOpen] = useState(false);

  // Global Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K => Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };

    const handleOpenPaletteEvent = () => setIsCommandPaletteOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-command-palette', handleOpenPaletteEvent);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-command-palette', handleOpenPaletteEvent);
    };
  }, []);

  const pendingApprovalsCount = store.cases.filter((c) => c.status === 'pending').length;
  const activeAgentsCount = store.agents.filter((a) => a.status === 'active').length;

  const handleSelectWorkflow = (wf: WorkflowDefinition) => {
    setSelectedWorkflow(wf);
    setActivePage('workflows');
  };

  const handleOpenReplay = (caseItem: ApprovalCase) => {
    setReplayCase(caseItem);
    setIsReplayOpen(true);
  };

  const handleOpenCertificate = (caseItem: ApprovalCase) => {
    setCertificateCase(caseItem);
    setIsCertificateOpen(true);
  };

  const handleLaunchDemoScenario = () => {
    store.setActiveWorkspace('support');
    const targetCase = store.cases.find((c) => c.caseNumber === 'CS-2041') || store.cases[0];
    if (targetCase) {
      setReplayCase(targetCase);
      setIsReplayOpen(true);
    }
  };

  const renderActivePage = () => {
    if (selectedWorkflow && activePage === 'workflows') {
      return (
        <WorkflowDetailPage
          workflow={selectedWorkflow}
          onBack={() => setSelectedWorkflow(null)}
          onTriggerRun={store.triggerWorkflowRun}
          isExecuting={store.isExecuting}
          executionMode={store.executionMode}
          onDuplicateWorkflow={store.duplicateWorkflow}
          onSaveAsTemplate={store.saveWorkflowAsTemplate}
          onValidateWorkflow={store.validateWorkflow}
        />
      );
    }

    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            cases={store.cases}
            workflows={store.workflows}
            activeWorkspace={store.activeWorkspace}
            setActiveWorkspace={store.setActiveWorkspace}
            policyConfig={store.policyConfig}
            onApprove={store.approveCase}
            onReject={store.rejectCase}
            auditLogs={store.auditLogs}
            analytics={store.analytics}
            onTriggerRun={(id) => store.triggerWorkflowRun(id || store.workflows[0]?.id)}
            onCancelRun={store.cancelWorkflowRun}
            isExecuting={store.isExecuting}
            executingWorkflowId={store.executingWorkflow?.workflowId}
            lastExecutedWorkflowId={store.lastExecutedWorkflowId}
            onViewAllCases={() => setActivePage('approvals')}
            onSelectWorkflow={handleSelectWorkflow}
            onOpenCreateWorkflow={() => setIsCreateModalOpen(true)}
            onNavigateToTab={(tab) => {
              setSelectedWorkflow(null);
              setActivePage(tab as PageTab);
            }}
            activeAgentsCount={store.agents.filter((a) => a.status === 'active').length}
            onOpenReplay={handleOpenReplay}
            onOpenCertificate={handleOpenCertificate}
            onOpenSimulator={() => setIsSimulatorOpen(true)}
            onOpenArchitecture={() => setIsArchitectureOpen(true)}
            onOpenDemoScenario={handleLaunchDemoScenario}
            onRunScenario={store.runScenario}
            onInjectDemoCase={store.injectDemoCase}
            onResetDemoData={store.resetDemoData}
            onResetAndRunDemo={store.resetAndRunDemo}
          />
        );

      case 'workflows':
        return (
          <WorkflowsPage
            workflows={store.workflows}
            activeWorkspace={store.activeWorkspace}
            setActiveWorkspace={store.setActiveWorkspace}
            onCreateWorkflow={store.createWorkflow}
            onSelectWorkflow={handleSelectWorkflow}
            onTriggerRun={store.triggerWorkflowRun}
            isExecuting={store.isExecuting}
            templates={store.workflowTemplates}
            onInstantiateTemplate={store.instantiateWorkflowTemplate}
            onDuplicateWorkflow={store.duplicateWorkflow}
          />
        );

      case 'approvals':
        return (
          <ApprovalsPage
            cases={store.cases}
            activeWorkspace={store.activeWorkspace}
            setActiveWorkspace={store.setActiveWorkspace}
            onApprove={store.approveCase}
            onReject={store.rejectCase}
            onBatchApprove={store.batchApproveCases}
            onBatchReject={store.batchRejectCases}
            onInjectDemoCase={store.injectDemoCase}
            onResetDemoData={store.resetDemoData}
            onOpenSimulator={() => setIsSimulatorOpen(true)}
            onOpenReplay={handleOpenReplay}
            onOpenCertificate={handleOpenCertificate}
            savedViews={store.savedViews}
            activeSavedViewId={store.activeSavedViewId}
            onSelectSavedView={store.setActiveSavedViewId}
            decisionHistory={store.decisionHistory}
            onAssignCase={store.assignCase}
            onEscalateCase={store.escalateCase}
            onAddCaseNote={store.addCaseNote}
            onBulkTag={store.bulkTagCases}
          />
        );

      case 'cases':
        return (
          <CasesPage
            cases={store.cases}
            activeWorkspace={store.activeWorkspace}
            setActiveWorkspace={store.setActiveWorkspace}
            onApprove={store.approveCase}
            onReject={store.rejectCase}
            onBatchApprove={store.batchApproveCases}
            onBatchReject={store.batchRejectCases}
            onOpenReplay={handleOpenReplay}
            onOpenCertificate={handleOpenCertificate}
            onAssignCase={store.assignCase}
            onEscalateCase={store.escalateCase}
            onAddCaseNote={store.addCaseNote}
            onCreateCase={store.createCase}
            onEditCase={store.editCase}
            onChangePriority={store.changePriority}
            onChangeStatus={store.changeStatus}
            onAddTag={store.addTag}
            onRemoveTag={store.removeTag}
            onAddComment={store.addComment}
            onCloseCase={store.closeCase}
            onReopenCase={store.reopenCase}
            onRecordFeedback={store.recordFeedback}
            auditLogs={store.auditLogs}
            decisionHistory={store.decisionHistory}
          />
        );

      case 'governance':
        return (
          <GovernancePage
            policyVersions={store.policyVersions}
            policyConflicts={store.policyConflicts}
            policyConfig={store.policyConfig}
            updatePolicyConfig={store.updatePolicyConfig}
            onRollback={store.rollbackPolicyVersion}
            onRollbackPolicy={store.rollbackPolicyVersion}
            onPublishVersion={store.publishPolicyVersion}
            onPublishPolicy={store.publishPolicyVersion}
          />
        );

      case 'incidents':
        return (
          <IncidentsPage
            incidents={store.incidents}
            onResolveIncident={store.resolveIncident}
            onSimulateChaos={store.simulateChaos}
          />
        );

      case 'agents':
        return (
          <AgentsPage
            agents={store.agents}
            onToggleAgentStatus={store.toggleAgentStatus}
          />
        );

      case 'skills':
        return <SkillsPage />;

      case 'audit':
        return (
          <AuditPage
            logs={store.auditLogs}
            cases={store.cases}
            onNavigateToCase={(caseId) => {
              setActivePage('cases');
            }}
            onNavigateToTab={(tab) => {
              setSelectedWorkflow(null);
              setActivePage(tab as PageTab);
            }}
          />
        );

      case 'activity':
        return (
          <AuditPage
            logs={store.auditLogs}
            cases={store.cases}
            onNavigateToCase={(caseId) => {
              setActivePage('cases');
            }}
            onNavigateToTab={(tab) => {
              setSelectedWorkflow(null);
              setActivePage(tab as PageTab);
            }}
          />
        );

      case 'analytics':
        return <AnalyticsPage analytics={store.analytics} />;

      case 'health':
        return (
          <HealthPage
            agents={store.agents}
            systemChecks={store.systemChecks}
            onRunSystemCheck={store.runSystemCheck}
            onCheckDataIntegrity={store.checkDataIntegrity}
          />
        );

      case 'demo':
        return (
          <DemoScenariosPage
            onRunScenario={store.runScenario}
            onApproveCase={store.approveCase}
            onOpenReplay={handleOpenReplay}
            onNavigateToTab={(tab) => {
              setSelectedWorkflow(null);
              setActivePage(tab as PageTab);
            }}
            cases={store.cases}
            isExecuting={store.isExecuting}
          />
        );

      case 'judge':
        return (
          <JudgeModePage
            onRunScenario={store.runScenario}
            onApproveCase={store.approveCase}
            onOpenReplay={handleOpenReplay}
            onOpenCertificate={handleOpenCertificate}
            onNavigateToTab={(tab) => {
              setSelectedWorkflow(null);
              setActivePage(tab as PageTab);
            }}
            cases={store.cases}
          />
        );

      case 'settings':
        return (
          <SettingsPage
            executionMode={store.executionMode}
            setExecutionMode={store.setExecutionMode}
            policyConfig={store.policyConfig}
            updatePolicyConfig={store.updatePolicyConfig}
          />
        );

      default:
        return null;
    }
  };

  const enrichedToasts = store.toasts.map((toast) => ({
    ...toast,
    onAction: () => {
      if (toast.status === 'pending') {
        setActivePage('approvals');
      } else {
        setActivePage('activity');
      }
      store.dismissToast(toast.id);
    },
  }));

  return (
    <div className="bg-[#090A0C] text-[#F5F5F7] min-h-screen flex flex-col font-sans selection:bg-[#FFB000] selection:text-black antialiased relative">
      {/* Top Console Header */}
      <Header
        activeWorkspace={store.activeWorkspace}
        setActiveWorkspace={store.setActiveWorkspace}
        executionMode={store.executionMode}
        setExecutionMode={store.setExecutionMode}
        pendingApprovalsCount={pendingApprovalsCount}
        workflows={store.workflows}
        cases={store.cases}
        auditLogs={store.auditLogs}
        onSelectWorkflow={handleSelectWorkflow}
        onNavigateToTab={(tab) => {
          setSelectedWorkflow(null);
          setActivePage(tab);
        }}
        onOpenCreateWorkflow={() => setIsCreateModalOpen(true)}
        onRunDemoWorkflow={() => {
          setSelectedWorkflow(store.workflows[0]);
          setActivePage('workflows');
        }}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
        isProfileModalOpen={isProfileModalOpen}
        setIsProfileModalOpen={setIsProfileModalOpen}
      />

      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Desktop Sidebar Rail & Mobile Drawer */}
        <Sidebar
          activePage={activePage}
          setActivePage={(page) => {
            setSelectedWorkflow(null);
            setActivePage(page);
          }}
          pendingApprovalsCount={pendingApprovalsCount}
          activeAgentsCount={activeAgentsCount}
          openIncidentsCount={
            store.incidents.filter(
              (i) => i.status === 'INVESTIGATING' || i.status === 'MITIGATED'
            ).length
          }
          agents={store.agents}
          store={store}
          activeWorkspace={store.activeWorkspace}
          setActiveWorkspace={store.setActiveWorkspace}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onOpenSimulator={() => setIsSimulatorOpen(true)}
          onOpenArchitecture={() => setIsArchitectureOpen(true)}
          isMobileOpen={isMobileDrawerOpen}
          onCloseMobile={() => setIsMobileDrawerOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-24 md:pb-6 relative z-10">
          {renderActivePage()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< 768px) */}
      <nav
        id="mobile-bottom-nav"
        className="fixed bottom-0 inset-x-0 z-40 bg-[#0A0B0E]/95 backdrop-blur-md border-t border-white/[0.08] px-2 py-1.5 flex items-center justify-around md:hidden pb-safe font-sans select-none shadow-lg"
      >
        <button
          onClick={() => {
            setSelectedWorkflow(null);
            setActivePage('dashboard');
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer min-w-[56px] ${
            activePage === 'dashboard'
              ? 'text-[#FFB000]'
              : 'text-white/50 hover:text-white/80'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span className="text-[10px] font-medium mt-0.5 tracking-tight">Overview</span>
        </button>

        <button
          onClick={() => {
            setSelectedWorkflow(null);
            setActivePage('cases');
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer min-w-[56px] ${
            activePage === 'cases'
              ? 'text-[#FFB000]'
              : 'text-white/50 hover:text-white/80'
          }`}
        >
          <FolderKanban className="w-4 h-4" />
          <span className="text-[10px] font-medium mt-0.5 tracking-tight">Cases</span>
        </button>

        <button
          onClick={() => {
            setSelectedWorkflow(null);
            setActivePage('approvals');
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer min-w-[56px] relative ${
            activePage === 'approvals'
              ? 'text-[#FFB000]'
              : 'text-white/50 hover:text-white/80'
          }`}
        >
          <div className="relative">
            <ShieldCheck className="w-4 h-4" />
            {pendingApprovalsCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-3.5 h-3.5 px-1 rounded-full bg-[#FFB000] text-[#090A0C] font-mono text-[9px] font-bold flex items-center justify-center">
                {pendingApprovalsCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium mt-0.5 tracking-tight">Approvals</span>
        </button>

        <button
          onClick={() => {
            setSelectedWorkflow(null);
            setActivePage('workflows');
          }}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer min-w-[56px] ${
            activePage === 'workflows'
              ? 'text-[#FFB000]'
              : 'text-white/50 hover:text-white/80'
          }`}
        >
          <GitMerge className="w-4 h-4" />
          <span className="text-[10px] font-medium mt-0.5 tracking-tight">Workflows</span>
        </button>

        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer text-white/50 hover:text-white/80 min-w-[56px]"
          aria-label="Open Navigation Drawer"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[10px] font-medium mt-0.5 tracking-tight">More</span>
        </button>
      </nav>

      {/* Global Command Palette */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(tab) => {
          setSelectedWorkflow(null);
          setActivePage(tab);
        }}
        onSelectWorkflow={handleSelectWorkflow}
        onSelectCase={(c) => {
          setActivePage('cases');
        }}
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        onRunDemoWorkflow={() => {
          setSelectedWorkflow(store.workflows[0]);
          setActivePage('workflows');
        }}
        workflows={store.workflows}
        cases={store.cases}
        activeWorkspace={store.activeWorkspace}
      />

      {/* Toast Notification Container */}
      <ToastContainer
        toasts={enrichedToasts}
        onDismiss={store.dismissToast}
        executingWorkflow={store.executingWorkflow}
        isExecuting={store.isExecuting}
      />

      {/* Global Create Workflow Modal */}
      <CreateWorkflowModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={(wf) => {
          store.createWorkflow(wf);
          setActivePage('workflows');
        }}
        activeWorkspace={store.activeWorkspace}
      />

      {/* Operator Governance Profile Modal */}
      <OperatorProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        activeWorkspace={store.activeWorkspace}
        setActiveWorkspace={store.setActiveWorkspace}
        executionMode={store.executionMode}
        setExecutionMode={store.setExecutionMode}
      />

      {/* Interactive Policy Boundary Simulator Modal */}
      <PolicySimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        policyConfig={store.policyConfig}
        onUpdatePolicyConfig={store.updatePolicyConfig}
        onSavePolicy={store.updatePolicyConfig}
        onInjectCase={store.injectCustomCase}
        onInjectDemoCase={store.injectDemoCase}
        activeWorkspace={store.activeWorkspace}
      />

      {/* Step-by-Step DAG Execution Replay Theater Modal */}
      <ExecutionReplayTheaterModal
        isOpen={isReplayOpen}
        onClose={() => setIsReplayOpen(false)}
        caseItem={replayCase || store.cases[0]}
        onApprove={(id, notes) => {
          store.approveCase(id, notes);
          setIsReplayOpen(false);
        }}
        onReject={(id, notes) => {
          store.rejectCase(id, notes);
          setIsReplayOpen(false);
        }}
      />

      {/* SOC2 / ISO-27001 Cryptographic Governance Certificate Modal */}
      <GovernanceCertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        caseData={certificateCase || store.cases.find((c) => c.status === 'approved') || store.cases[0]}
      />

      {/* 8-Agent Topological Architecture Modal */}
      <ArchitectureModal
        isOpen={isArchitectureOpen}
        onClose={() => setIsArchitectureOpen(false)}
      />
    </div>
  );
}

export default App;
