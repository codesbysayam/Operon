import React, { useState } from 'react';
import {
  WorkflowDefinition,
  WorkspaceType,
  WorkflowTemplate,
} from '../types';
import {
  GitMerge,
  Plus,
  Play,
  CheckCircle2,
  RefreshCw,
  Zap,
  ShieldCheck,
  ChevronRight,
  Layers,
  Sparkles,
  ArrowRight,
  Users,
  Lock,
  Building2,
  Copy,
  Download,
  Upload,
  Search,
  Check,
  Bookmark,
} from 'lucide-react';
import { CreateWorkflowModal } from '../components/CreateWorkflowModal';
import { StatusBadge } from '../components/StatusBadge';
import { WORKFLOW_TEMPLATES } from '../data/advancedOpsData';

interface WorkflowsPageProps {
  workflows: WorkflowDefinition[];
  activeWorkspace: WorkspaceType;
  setActiveWorkspace?: (ws: WorkspaceType) => void;
  onCreateWorkflow: (wf: Partial<WorkflowDefinition>) => void;
  onSelectWorkflow: (wf: WorkflowDefinition) => void;
  onTriggerRun: (wfId: string) => void;
  isExecuting: boolean;
  templates?: WorkflowTemplate[];
  onInstantiateTemplate?: (templateId: string) => void;
  onDuplicateWorkflow?: (wfId: string) => void;
}

export const WorkflowsPage: React.FC<WorkflowsPageProps> = ({
  workflows,
  activeWorkspace,
  setActiveWorkspace,
  onCreateWorkflow,
  onSelectWorkflow,
  onTriggerRun,
  isExecuting,
  templates = WORKFLOW_TEMPLATES,
  onInstantiateTemplate,
  onDuplicateWorkflow,
}) => {
  const [activeTab, setActiveTab] = useState<'pipelines' | 'templates'>('pipelines');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterWorkspace, setFilterWorkspace] = useState<string>(activeWorkspace);
  const [searchQuery, setSearchQuery] = useState('');
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  React.useEffect(() => {
    setFilterWorkspace(activeWorkspace);
  }, [activeWorkspace]);

  const handleSelectWorkspaceTab = (ws: string) => {
    setFilterWorkspace(ws);
    if (ws !== 'all' && setActiveWorkspace) {
      setActiveWorkspace(ws as WorkspaceType);
    }
  };

  const filteredWorkflows = workflows.filter((w) => {
    if (filterWorkspace !== 'all' && w.workspace !== filterWorkspace) return false;
    if (
      searchQuery.trim() &&
      !w.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !w.description.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredTemplates = templates.filter((t) => {
    if (filterWorkspace !== 'all' && t.workspace !== filterWorkspace) return false;
    if (
      searchQuery.trim() &&
      !t.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !t.description.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleExportAll = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(workflows, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `operon-workflows-export-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('All workflows exported to JSON.');
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importJsonText);
      if (Array.isArray(parsed)) {
        parsed.forEach((w) => onCreateWorkflow(w));
        showToast(`Imported ${parsed.length} workflows.`);
      } else if (parsed.name) {
        onCreateWorkflow(parsed);
        showToast(`Imported workflow: ${parsed.name}`);
      } else {
        showToast('Invalid workflow JSON format.');
        return;
      }
      setIsImportModalOpen(false);
      setImportJsonText('');
    } catch (err) {
      showToast('Error parsing JSON.');
    }
  };

  return (
    <div
      id="workflows-page"
      className="flex-1 overflow-y-auto px-6 py-6 text-white space-y-6 select-none font-sans max-w-[1600px] mx-auto w-full"
    >
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#FFB000] text-[#08090D] font-bold text-xs px-4 py-2 rounded-xl shadow-2xl animate-fade-in">
          {toastMessage}
        </div>
      )}

      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-[24px] bg-white/[0.04] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="meta-label text-[#FFB000]">OPERATIONAL PIPELINES</span>
            <span className="text-white/20">•</span>
            <span className="meta-label">Release Guardian Enforced</span>
          </div>
          <h1 className="page-title leading-tight">Multi-Agent Workflows &amp; Templates</h1>
          <p className="text-xs text-white/50 mt-1">
            Configure automated pipelines combining AI agents with deterministic policy guardrails and production blueprints.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="btn-secondary text-xs h-9 px-3 flex items-center gap-1.5 cursor-pointer"
            title="Import workflow JSON schema"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import</span>
          </button>

          <button
            onClick={handleExportAll}
            className="btn-secondary text-xs h-9 px-3 flex items-center gap-1.5 cursor-pointer"
            title="Export all workflows as JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export All</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary min-h-[38px] px-4 text-xs flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Create Custom Workflow</span>
          </button>
        </div>
      </div>

      {/* Filter & View Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('pipelines')}
            className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'pipelines'
                ? 'bg-[#FFB000]/10 text-[#FFB000] border border-[#FFB000]/30'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <GitMerge className="w-3.5 h-3.5" />
            <span>Active Pipelines ({filteredWorkflows.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('templates')}
            className={`px-3.5 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'templates'
                ? 'bg-[#FFB000]/10 text-[#FFB000] border border-[#FFB000]/30'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#5EA0FF]" />
            <span>Production Template Library ({templates.length})</span>
          </button>
        </div>

        {/* Search & Workspace Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search workflows..."
              className="w-full pl-8 pr-3 py-1.5 bg-white/[0.03] border border-white/[0.08] focus:border-[#FFB000]/60 rounded-xl text-xs text-white placeholder:text-white/35 outline-none transition-colors"
            />
          </div>

          <div className="flex items-center space-x-1 bg-white/[0.04] p-1 rounded-full border border-white/[0.08] w-fit">
            {(['all', 'support', 'finance', 'hr', 'operations'] as const).map((ws) => (
              <button
                key={ws}
                onClick={() => handleSelectWorkspaceTab(ws)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer ${
                  filterWorkspace === ws
                    ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {ws === 'all' ? 'All Workspaces' : ws}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'pipelines' ? (
        /* TAB 1: Active Pipelines */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredWorkflows.map((wf) => (
            <div
              key={wf.id}
              onClick={() => onSelectWorkflow(wf)}
              className="group p-5 rounded-[20px] bg-white/[0.04] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/[0.16] space-y-4 transition-all duration-150 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-white/50 bg-white/[0.06] px-2 py-0.5 rounded uppercase">
                    {wf.workspace}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {onDuplicateWorkflow && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicateWorkflow(wf.id);
                          showToast('Workflow duplicated.');
                        }}
                        title="Duplicate workflow"
                        className="p-1 rounded bg-white/[0.04] hover:bg-white/[0.1] text-white/60 hover:text-white cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                    <StatusBadge status={wf.status} size="xs" />
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-[#FFB000] transition-colors line-clamp-1">
                    {wf.name}
                  </h3>
                  <p className="text-xs text-white/50 mt-1 line-clamp-2 leading-relaxed">
                    {wf.description}
                  </p>
                </div>

                <div className="flex items-center space-x-4 text-xs font-mono pt-2 border-t border-white/[0.06]">
                  <div>
                    <span className="text-white/40 block text-[10px]">Steps</span>
                    <span className="text-white font-semibold">{wf.pipeline.length}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block text-[10px]">Runs</span>
                    <span className="text-white font-semibold">{wf.totalRuns}</span>
                  </div>
                  <div>
                    <span className="text-white/40 block text-[10px]">Auto Rate</span>
                    <span className="text-[#22D3A7] font-semibold">{wf.automationRate}%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTriggerRun(wf.id);
                  }}
                  disabled={isExecuting}
                  className="btn-secondary text-xs h-8 px-3 text-[#FFB000] hover:text-white flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Run Pipeline</span>
                </button>

                <div className="text-xs text-white/40 flex items-center space-x-1 group-hover:text-white transition-colors">
                  <span>Inspect DAG</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TAB 2: Production Template Library */
        <div className="space-y-4">
          <div className="bg-[#0E1015] border border-white/[0.08] rounded-xl p-5">
            <div className="flex items-center gap-3 mb-1">
              <Sparkles className="w-5 h-5 text-[#5EA0FF]" />
              <h3 className="text-sm font-semibold text-white">
                Battle-Tested Enterprise Workflow Templates
              </h3>
            </div>
            <p className="text-xs text-white/60">
              Instantly deploy pre-configured autonomous pipelines equipped with multi-agent consensus, fraud verification, and Release Guardian human gates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="p-5 rounded-[20px] bg-[#0E1015] border border-white/[0.08] hover:border-[#5EA0FF]/40 space-y-4 transition-all duration-150 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-[#5EA0FF] bg-[#5EA0FF]/10 border border-[#5EA0FF]/20 px-2 py-0.5 rounded uppercase">
                      {tpl.workspace}
                    </span>
                    <span className="text-[10px] font-mono text-white/40 bg-white/5 px-2 py-0.5 rounded">
                      {tpl.complexity} Complexity
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-white">{tpl.name}</h3>
                    <p className="text-xs text-white/60 mt-1 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-white/[0.06]">
                    <div className="bg-[#12141A] rounded-lg p-2">
                      <span className="text-[10px] text-white/40 block">Agents Count</span>
                      <span className="font-semibold text-white font-mono flex items-center gap-1">
                        <Users className="w-3 h-3 text-[#FFB000]" />
                        {tpl.agentsCount} specialized agents
                      </span>
                    </div>

                    <div className="bg-[#12141A] rounded-lg p-2">
                      <span className="text-[10px] text-white/40 block">Human Gate</span>
                      <span className="font-semibold text-[#22D3A7] font-mono flex items-center gap-1">
                        <Lock className="w-3 h-3" />
                        {tpl.humanGatesCount} release barrier
                      </span>
                    </div>
                  </div>

                  <div className="bg-black/30 border border-white/[0.05] rounded-lg p-2.5 text-[11px] text-white/70">
                    <span className="text-white/40 font-mono block text-[10px] mb-0.5">
                      Operational Use Case:
                    </span>
                    {tpl.useCase}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06]">
                  <button
                    onClick={() => {
                      if (onInstantiateTemplate) {
                        onInstantiateTemplate(tpl.id);
                        showToast(`Deployed template: ${tpl.name}`);
                      }
                    }}
                    className="w-full py-2 bg-[#5EA0FF]/15 hover:bg-[#5EA0FF]/25 border border-[#5EA0FF]/30 text-[#5EA0FF] rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Deploy This Template
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE WORKFLOW MODAL */}
      <CreateWorkflowModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreate={(newWf) => {
          onCreateWorkflow({ ...newWf, workspace: activeWorkspace });
          setIsModalOpen(false);
          showToast(`Workflow created: ${newWf.name}`);
        }}
        activeWorkspace={activeWorkspace}
      />

      {/* IMPORT WORKFLOW MODAL */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-[#0E1015] border border-white/[0.1] rounded-[24px] max-w-lg w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center space-x-2">
                <Upload className="w-4 h-4 text-[#FFB000]" />
                <h3 className="text-sm font-semibold text-white">Import Workflow JSON</h3>
              </div>
              <button
                onClick={() => setIsImportModalOpen(false)}
                className="p-1 rounded-lg text-white/40 hover:text-white cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleImportSubmit} className="space-y-3 text-xs">
              <p className="text-white/60">
                Paste a single workflow JSON object or an array of workflow definitions:
              </p>
              <textarea
                rows={8}
                required
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder='{ "name": "My Custom Pipeline", "description": "...", "workspace": "support", "pipeline": [] }'
                className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-[#FFB000]/60 rounded-xl p-3 text-white font-mono outline-none resize-none"
              />

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(false)}
                  className="btn-secondary text-xs h-9 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs h-9 px-5 cursor-pointer"
                >
                  Import Schema
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
