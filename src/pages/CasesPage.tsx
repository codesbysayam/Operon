import React, { useState } from 'react';
import {
  ApprovalCase,
  WorkspaceType,
  AuditLogEntry,
  CasePriority,
  CaseStatus,
  HumanDecisionHistoryItem,
  CaseComment,
} from '../types';
import {
  Search,
  Filter,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  User,
  DollarSign,
  Layers,
  FileCheck2,
  Activity,
  Calendar,
  X,
  ExternalLink,
  Zap,
  Plus,
  Edit,
  Tag,
  MessageSquare,
  Lock,
  RotateCcw,
  Sparkles,
  Award,
  Play,
  Share2,
  Check,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  TrendingUp,
  GitBranch,
  Cpu,
  ChevronRight,
  ShieldAlert,
  Maximize2,
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { CaseInspectorModal } from '../components/CaseInspectorModal';

interface CasesPageProps {
  cases: ApprovalCase[];
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  onApprove: (caseId: string, notes?: string, isOverride?: boolean) => Promise<void>;
  onReject: (caseId: string, notes?: string, isOverride?: boolean) => Promise<void>;
  onBatchApprove?: (ids: string[], notes?: string) => Promise<void>;
  onBatchReject?: (ids: string[], notes?: string) => Promise<void>;
  auditLogs?: AuditLogEntry[];
  decisionHistory?: HumanDecisionHistoryItem[];
  onOpenReplay?: (c: ApprovalCase) => void;
  onOpenCertificate?: (c: ApprovalCase) => void;
  onAssignCase?: (caseId: string, reviewer: string, team?: string) => void;
  onEscalateCase?: (caseId: string, reason?: string) => void;
  onAddCaseNote?: (caseId: string, note: string) => void;
  onCreateCase?: (caseData: Partial<ApprovalCase>) => void;
  onEditCase?: (caseId: string, updates: Partial<ApprovalCase>) => void;
  onChangePriority?: (caseId: string, priority: CasePriority) => void;
  onChangeStatus?: (caseId: string, status: CaseStatus) => void;
  onAddTag?: (caseId: string, tag: string) => void;
  onRemoveTag?: (caseId: string, tag: string) => void;
  onAddComment?: (
    caseId: string,
    text: string,
    isInternal?: boolean,
    author?: string,
    role?: string
  ) => void;
  onCloseCase?: (caseId: string, resolutionNotes?: string) => void;
  onReopenCase?: (caseId: string) => void;
  onRecordFeedback?: (
    caseId: string,
    rating: 'correct' | 'incorrect' | 'needs_improvement',
    comments?: string,
    reviewer?: string
  ) => void;
}

export const CasesPage: React.FC<CasesPageProps> = ({
  cases,
  activeWorkspace,
  setActiveWorkspace,
  onApprove,
  onReject,
  onBatchApprove,
  onBatchReject,
  auditLogs = [],
  decisionHistory = [],
  onOpenReplay,
  onOpenCertificate,
  onAssignCase,
  onEscalateCase,
  onAddCaseNote,
  onCreateCase,
  onEditCase,
  onChangePriority,
  onChangeStatus,
  onAddTag,
  onRemoveTag,
  onAddComment,
  onCloseCase,
  onReopenCase,
  onRecordFeedback,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'closed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id || '');
  const [selectedDetailTab, setSelectedDetailTab] = useState<
    'overview' | 'timeline' | 'decision' | 'evidence' | 'workflow' | 'agents' | 'policy' | 'audit'
  >('overview');

  // Selected for batch
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isInspectorModalOpen, setIsInspectorModalOpen] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [newCommentInput, setNewCommentInput] = useState('');
  const [isInternalComment, setIsInternalComment] = useState(false);
  const [approvalNote, setApprovalNote] = useState('');
  const [isOverrideActive, setIsOverrideActive] = useState(false);

  // New Case Form State
  const [createForm, setCreateForm] = useState({
    title: '',
    customerName: '',
    customerEmail: '',
    category: 'Billing',
    amount: '150.00',
    priority: 'medium' as CasePriority,
    workspace: activeWorkspace,
    description: '',
    assignedTeam: 'Tier 2 Operations',
    slaMinutes: 60,
  });

  // Edit Case Form State
  const [editForm, setEditForm] = useState({
    title: '',
    customerName: '',
    amount: '',
    priority: 'medium' as CasePriority,
    category: 'Billing',
    summary: '',
  });

  const selectedCase = cases.find((c) => c.id === selectedCaseId) || cases[0] || null;

  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.tags && c.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'closed'
        ? c.status === 'closed'
        : c.status === statusFilter;

    const matchesPriority =
      priorityFilter === 'all' ? true : c.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleOpenEdit = (c: ApprovalCase) => {
    setEditForm({
      title: c.title,
      customerName: c.customerName,
      amount: c.amount ? c.amount.toString() : '',
      priority: c.priority || 'medium',
      category: c.category || 'Dispute',
      summary: c.summary,
    });
    setIsEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedCase || !onEditCase) return;
    onEditCase(selectedCase.id, {
      title: editForm.title,
      customerName: editForm.customerName,
      amount: editForm.amount ? parseFloat(editForm.amount) : undefined,
      priority: editForm.priority,
      category: editForm.category,
      summary: editForm.summary,
    });
    setIsEditOpen(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title.trim() || !onCreateCase) return;
    onCreateCase({
      title: createForm.title,
      customerName: createForm.customerName || 'Enterprise Customer',
      customerEmail: createForm.customerEmail || 'customer@company.com',
      category: createForm.category,
      amount: parseFloat(createForm.amount) || 0,
      priority: createForm.priority,
      workspace: createForm.workspace,
      summary: createForm.description || createForm.title,
      assignedTeam: createForm.assignedTeam,
      slaRemainingMinutes: createForm.slaMinutes,
      status: 'pending',
      tags: ['Manual Intake', createForm.category],
    });
    setIsCreateOpen(false);
    setCreateForm({
      title: '',
      customerName: '',
      customerEmail: '',
      category: 'Billing',
      amount: '150.00',
      priority: 'medium',
      workspace: activeWorkspace,
      description: '',
      assignedTeam: 'Tier 2 Operations',
      slaMinutes: 60,
    });
  };

  const handleAddTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim() || !selectedCase || !onAddTag) return;
    onAddTag(selectedCase.id, newTagInput.trim());
    setNewTagInput('');
  };

  const handleAddCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentInput.trim() || !selectedCase || !onAddComment) return;
    onAddComment(
      selectedCase.id,
      newCommentInput.trim(),
      isInternalComment,
      'Sayam Mukherjee',
      'Operations Lead'
    );
    setNewCommentInput('');
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredCases.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCases.map((c) => c.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div
      id="cases-page-container"
      className="flex-1 flex flex-col min-w-0 font-sans text-white p-4 md:p-6 space-y-5 max-w-[1600px] mx-auto w-full select-none"
    >
      {/* Top Header Banner */}
      <div className="p-6 rounded-[24px] bg-white/[0.04] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="meta-label text-[#FFB000]">OPERATIONAL CASES CONSOLE</span>
            <span className="text-white/20">•</span>
            <span className="meta-label">Full Lifecycle &amp; Governance</span>
          </div>
          <h1 className="page-title leading-tight">Case Management &amp; Decision Hub</h1>
          <p className="text-xs text-white/50 mt-0.5">
            Create, assign, inspect, and approve operational cases across multi-agent pipelines with immutable SHA-256 provenance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && onBatchApprove && onBatchReject && (
            <div className="flex items-center gap-2 bg-amber-500/15 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs">
              <span className="font-mono font-bold text-[#FFB000]">
                {selectedIds.length} Selected
              </span>
              <button
                onClick={() => onBatchApprove(selectedIds, 'Batch approved in Cases Console')}
                className="px-2.5 py-1 rounded bg-[#22D3A7] text-[#08090D] font-bold text-[10px] uppercase hover:bg-emerald-300 transition-colors cursor-pointer"
              >
                Approve All
              </button>
              <button
                onClick={() => onBatchReject(selectedIds, 'Batch rejected in Cases Console')}
                className="px-2.5 py-1 rounded bg-rose-500 text-white font-bold text-[10px] uppercase hover:bg-rose-400 transition-colors cursor-pointer"
              >
                Reject All
              </button>
            </div>
          )}

          <button
            onClick={() => setIsCreateOpen(true)}
            className="btn-primary min-h-[38px] px-4 text-xs flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Create Case</span>
          </button>
        </div>
      </div>

      {/* Main Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-3 text-xs">
        {/* Status Filters */}
        <div className="flex items-center space-x-1 bg-white/[0.04] p-1 rounded-xl border border-white/[0.08] overflow-x-auto">
          {(['all', 'pending', 'approved', 'rejected', 'closed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {st === 'pending' ? 'Needs Decision' : st}
            </button>
          ))}
        </div>

        {/* Priority & Search Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            aria-label="Filter cases by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white outline-none cursor-pointer focus:border-[#FFB000]/60"
          >
            <option value="all" className="bg-[#12141A]">All Priorities</option>
            <option value="critical" className="bg-[#12141A]">Critical Priority</option>
            <option value="high" className="bg-[#12141A]">High Priority</option>
            <option value="medium" className="bg-[#12141A]">Medium Priority</option>
            <option value="low" className="bg-[#12141A]">Low Priority</option>
          </select>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, customer, tag..."
              className="w-full pl-8 pr-3 py-1.5 bg-white/[0.03] border border-white/[0.08] focus:border-[#FFB000]/60 rounded-xl text-xs text-white placeholder:text-white/35 outline-none transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Main Split View: Left List / Table + Right 8-Tab Deep Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0">
        {/* Left Column: Cases List */}
        <div className="lg:col-span-5 flex flex-col space-y-2.5">
          <div className="flex items-center justify-between px-1 text-[11px] text-white/40 font-mono">
            <span>SHOWING {filteredCases.length} OF {cases.length} CASES</span>
            <button
              onClick={handleSelectAll}
              className="text-[#FFB000] hover:underline cursor-pointer"
            >
              {selectedIds.length === filteredCases.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-280px)] pr-1">
            {filteredCases.length === 0 ? (
              <div className="p-8 text-center bg-white/[0.02] border border-white/[0.06] rounded-2xl">
                <p className="text-sm text-white/60">No cases match your filters.</p>
                <p className="text-xs text-white/40 mt-1">Try changing status or search query.</p>
              </div>
            ) : (
              filteredCases.map((c) => {
                const isSelected = selectedCase?.id === c.id;
                const isChecked = selectedIds.includes(c.id);

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCaseId(c.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-white/[0.08] border-[#FFB000]/50 shadow-md'
                        : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.06]'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute left-0 top-3 bottom-3 w-1 bg-[#FFB000] rounded-r-full" />
                    )}

                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleToggleSelect(c.id);
                          }}
                          className="rounded border-white/20 bg-white/5 text-[#FFB000] focus:ring-0 cursor-pointer"
                        />
                        <span className="font-mono text-xs font-bold text-white">
                          {c.caseNumber}
                        </span>
                        <span className="text-white/30">•</span>
                        <span className="text-xs text-white/70 font-medium truncate max-w-[140px]">
                          {c.customerName}
                        </span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        {c.priority && (
                          <span
                            className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border ${
                              c.priority === 'critical'
                                ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                                : c.priority === 'high'
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                                : 'bg-white/10 text-white/60 border-white/10'
                            }`}
                          >
                            {c.priority}
                          </span>
                        )}
                        <StatusBadge status={c.status} size="xs" />
                      </div>
                    </div>

                    <h3 className="text-xs font-semibold text-white/90 line-clamp-1 mb-1">
                      {c.title}
                    </h3>
                    <p className="text-[11px] text-white/50 line-clamp-2 leading-relaxed mb-2">
                      {c.summary}
                    </p>

                    {/* Tags & SLA Footer */}
                    <div className="flex items-center justify-between text-[10px] text-white/40 font-mono pt-2 border-t border-white/[0.04]">
                      <div className="flex items-center space-x-1 overflow-x-hidden">
                        {c.tags?.slice(0, 2).map((t, idx) => (
                          <span
                            key={idx}
                            className="bg-white/[0.06] text-white/70 px-1.5 py-0.5 rounded"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center space-x-2">
                        {c.amount && (
                          <span className="font-bold text-[#FFB000]">
                            ${c.amount.toFixed(2)}
                          </span>
                        )}
                        <div className="flex items-center space-x-1 text-white/50">
                          <Clock className="w-3 h-3" />
                          <span>{c.slaRemainingMinutes ?? 45}m SLA</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Case Deep 8-Tab Inspector */}
        <div className="lg:col-span-7 flex flex-col p-5 rounded-[22px] bg-white/[0.04] border border-white/[0.08] min-h-[500px]">
          {selectedCase ? (
            <>
              {/* Header Details */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.08]">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-[#FFB000]">
                      {selectedCase.caseNumber}
                    </span>
                    <span className="text-white/20">•</span>
                    <span className="text-xs uppercase font-mono text-white/50">
                      {selectedCase.workspace} Workspace
                    </span>
                    <StatusBadge status={selectedCase.status} size="xs" />
                  </div>
                  <h2 className="text-base font-bold text-white leading-tight">
                    {selectedCase.title}
                  </h2>
                  <p className="text-xs text-white/50">
                    Customer: <strong className="text-white">{selectedCase.customerName}</strong> ({selectedCase.customerEmail || 'enterprise@corp.com'})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEdit(selectedCase)}
                    title="Edit Case Details"
                    className="p-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-white/70 hover:text-white transition-colors cursor-pointer border border-white/[0.08]"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  {onOpenReplay && (
                    <button
                      onClick={() => onOpenReplay(selectedCase)}
                      title="Launch Execution Replay"
                      className="p-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 transition-colors cursor-pointer border border-sky-500/30"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </button>
                  )}

                  {onOpenCertificate && (
                    <button
                      onClick={() => onOpenCertificate(selectedCase)}
                      title="Inspect SHA-256 Audit Certificate"
                      className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-[#22D3A7] transition-colors cursor-pointer border border-emerald-500/30"
                    >
                      <Award className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => setIsInspectorModalOpen(true)}
                    title="Open Deep Modal Inspector"
                    className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-[#FFB000] transition-colors cursor-pointer border border-amber-500/30"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 8-Tab Inspector Navigation */}
              <div className="flex items-center space-x-1 border-b border-white/[0.08] py-2 text-xs overflow-x-auto">
                {[
                  { id: 'overview', label: 'Overview' },
                  { id: 'timeline', label: 'Timeline' },
                  { id: 'decision', label: 'Decision' },
                  { id: 'evidence', label: 'Evidence' },
                  { id: 'workflow', label: 'Workflow' },
                  { id: 'agents', label: 'Agents' },
                  { id: 'policy', label: 'Policy' },
                  { id: 'audit', label: 'Audit' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedDetailTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      selectedDetailTab === tab.id
                        ? 'bg-[#FFB000]/20 text-[#FFB000] border border-[#FFB000]/40'
                        : 'text-white/50 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content Panels */}
              <div className="flex-1 overflow-y-auto space-y-4 text-xs py-3 max-h-[calc(100vh-380px)] pr-1">
                {/* 1. OVERVIEW TAB */}
                {selectedDetailTab === 'overview' && (
                  <div className="space-y-4">
                    {/* Summary & Invariant Context */}
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
                          Case Summary &amp; Classification
                        </span>
                        <span className="text-[10px] font-mono text-[#FFB000] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          Category: {selectedCase.category || 'Billing Reconciliation'}
                        </span>
                      </div>
                      <p className="text-xs text-white/80 leading-relaxed">
                        {selectedCase.summary}
                      </p>
                    </div>

                    {/* Operational Details Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04]">
                        <span className="text-[10px] text-white/40 block">Amount</span>
                        <span className="font-bold text-sm text-[#FFB000] font-mono">
                          {selectedCase.amount ? `$${selectedCase.amount.toFixed(2)}` : 'N/A'}
                        </span>
                      </div>
                      <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04]">
                        <span className="text-[10px] text-white/40 block">Assigned Team</span>
                        <span className="font-semibold text-white truncate block">
                          {selectedCase.assignedTeam || 'Tier 2 Support'}
                        </span>
                      </div>
                      <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04]">
                        <span className="text-[10px] text-white/40 block">Reviewer</span>
                        <span className="font-semibold text-white truncate block">
                          {selectedCase.assignedReviewer || 'Sayam Mukherjee'}
                        </span>
                      </div>
                      <div className="bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.04]">
                        <span className="text-[10px] text-white/40 block">SLA Clock</span>
                        <span className="font-semibold text-[#22D3A7] flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {selectedCase.slaRemainingMinutes ?? 45} mins left
                        </span>
                      </div>
                    </div>

                    {/* OPERON Agent Recommendation */}
                    <div className="p-3.5 rounded-xl bg-[#FFB000]/10 border border-[#FFB000]/25 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Sparkles className="w-4 h-4 text-[#FFB000]" />
                          <span className="font-semibold text-white">Synthesized Agent Recommendation</span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FFB000] text-[#08090D] font-bold">
                          {selectedCase.recommendedAction || 'APPROVE'}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-white/80">
                        {selectedCase.reasoning?.map((r, i) => (
                          <div key={i} className="flex items-start space-x-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#22D3A7] shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tags List */}
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase text-white/40">Tags</span>
                        <form onSubmit={handleAddTagSubmit} className="flex items-center gap-1">
                          <input
                            type="text"
                            value={newTagInput}
                            onChange={(e) => setNewTagInput(e.target.value)}
                            placeholder="Add tag..."
                            className="bg-white/[0.05] border border-white/10 rounded px-2 py-0.5 text-[10px] text-white outline-none"
                          />
                          <button
                            type="submit"
                            className="p-1 rounded bg-[#FFB000]/20 text-[#FFB000] hover:bg-[#FFB000]/30 text-[10px] cursor-pointer"
                          >
                            <Plus className="w-2.5 h-2.5" />
                          </button>
                        </form>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {selectedCase.tags?.map((tag, idx) => (
                          <span
                            key={idx}
                            className="bg-white/[0.06] text-white/80 px-2 py-0.5 rounded-full text-[10px] font-mono flex items-center gap-1"
                          >
                            #{tag}
                            {onRemoveTag && (
                              <button
                                onClick={() => onRemoveTag(selectedCase.id, tag)}
                                className="text-white/40 hover:text-white cursor-pointer ml-0.5"
                              >
                                &times;
                              </button>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Pending Action Controls */}
                    {selectedCase.status === 'pending' && (
                      <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2 text-[#FFB000] font-semibold">
                            <ShieldAlert className="w-4 h-4" />
                            <span>Release Guardian Human Sign-off Required</span>
                          </div>
                          <label className="flex items-center space-x-1.5 text-[10px] text-white/60 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isOverrideActive}
                              onChange={(e) => setIsOverrideActive(e.target.checked)}
                              className="rounded border-white/20 bg-white/5 text-[#FFB000] focus:ring-0"
                            />
                            <span>Record as Supervisor Override</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          value={approvalNote}
                          onChange={(e) => setApprovalNote(e.target.value)}
                          placeholder="Optional audit sign-off note..."
                          className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-[#FFB000]/60"
                        />
                        <div className="flex items-center justify-end space-x-2">
                          {onEscalateCase && (
                            <button
                              onClick={() => onEscalateCase(selectedCase.id, 'Escalated by supervisor')}
                              className="btn-secondary text-xs h-8 px-3 text-amber-300"
                            >
                              Escalate
                            </button>
                          )}
                          <button
                            onClick={() => onReject(selectedCase.id, approvalNote, isOverrideActive)}
                            className="btn-secondary text-xs h-8 px-3.5 text-rose-300 hover:text-rose-200"
                          >
                            Reject Case
                          </button>
                          <button
                            onClick={() => onApprove(selectedCase.id, approvalNote, isOverrideActive)}
                            className="btn-primary text-xs h-8 px-4"
                          >
                            Approve Case
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 2. TIMELINE TAB */}
                {selectedDetailTab === 'timeline' && (
                  <div className="space-y-4">
                    <div className="pl-3 border-l-2 border-white/[0.08] space-y-4">
                      <div className="relative pl-4 space-y-1">
                        <div className="absolute -left-[19px] top-0.5 w-2.5 h-2.5 rounded-full bg-[#22D3A7]" />
                        <span className="text-[10px] font-mono text-white/40">T+0.00s • Inbound Webhook</span>
                        <p className="text-white font-semibold text-xs">Case Trigger Ingested</p>
                        <p className="text-white/60 text-[11px]">
                          Payload parsed by Intent Analyst. Discovered billing discrepancy dispute.
                        </p>
                      </div>

                      <div className="relative pl-4 space-y-1">
                        <div className="absolute -left-[19px] top-0.5 w-2.5 h-2.5 rounded-full bg-[#22D3A7]" />
                        <span className="text-[10px] font-mono text-white/40">T+0.42s • Memory &amp; Sentinel</span>
                        <p className="text-white font-semibold text-xs">Customer Profile &amp; Fraud Score</p>
                        <p className="text-white/60 text-[11px]">
                          Context Memory checked 24-month customer tenure. Sentinel calculated low risk (18/100).
                        </p>
                      </div>

                      <div className="relative pl-4 space-y-1">
                        <div className="absolute -left-[19px] top-0.5 w-2.5 h-2.5 rounded-full bg-[#FFB000]" />
                        <span className="text-[10px] font-mono text-white/40">T+0.85s • Policy Check</span>
                        <p className="text-white font-semibold text-xs">Release Guardian Gate Hold</p>
                        <p className="text-white/60 text-[11px]">
                          Amount of ${selectedCase.amount || 249} exceeds auto-approval threshold ($100). Execution paused.
                        </p>
                      </div>

                      <div className="relative pl-4 space-y-1">
                        <div className={`absolute -left-[19px] top-0.5 w-2.5 h-2.5 rounded-full ${selectedCase.status === 'approved' ? 'bg-[#22D3A7]' : 'bg-white/40'}`} />
                        <span className="text-[10px] font-mono text-white/40">T+Now • Current State</span>
                        <p className="text-white font-semibold text-xs">
                          {selectedCase.status === 'approved'
                            ? 'Approved & Executed to Gateway'
                            : selectedCase.status === 'rejected'
                            ? 'Rejected by Operator'
                            : 'Awaiting Operator Approval'}
                        </p>
                        <p className="text-white/60 text-[11px]">
                          {selectedCase.decisionReason || 'Transaction held in sandbox memory pending cryptographic release token.'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. DECISION TAB */}
                {selectedDetailTab === 'decision' && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-3">
                      <h4 className="font-semibold text-white text-xs">Human-in-the-Loop Decision State</h4>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-white/40 block text-[10px]">Decision Status</span>
                          <span className="font-bold text-white font-mono uppercase">{selectedCase.status}</span>
                        </div>
                        <div>
                          <span className="text-white/40 block text-[10px]">Reviewer</span>
                          <span className="font-semibold text-white">{selectedCase.assignedReviewer || 'Sayam Mukherjee'}</span>
                        </div>
                        <div>
                          <span className="text-white/40 block text-[10px]">Decision Timestamp</span>
                          <span className="font-mono text-white/70">{selectedCase.decidedAt || 'Pending'}</span>
                        </div>
                        <div>
                          <span className="text-white/40 block text-[10px]">Override Status</span>
                          <span className="font-mono text-amber-300">{selectedCase.isOverride ? 'Yes (Supervisor Override)' : 'Standard'}</span>
                        </div>
                      </div>

                      {selectedCase.decisionReason && (
                        <div className="bg-black/30 p-2.5 rounded-lg border border-white/[0.05] text-[11px] text-white/80">
                          <span className="text-white/40 block text-[10px] font-mono">Decision Rationale / Notes:</span>
                          {selectedCase.decisionReason}
                        </div>
                      )}
                    </div>

                    {/* Reinforcement Feedback */}
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
                      <span className="text-xs font-semibold text-white">Operator Reinforcement Feedback</span>
                      <p className="text-[11px] text-white/50">
                        Help refine future agent consensus by rating this automated triage.
                      </p>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => onRecordFeedback && onRecordFeedback(selectedCase.id, 'correct', 'Accurate decision recommendation', 'Sayam')}
                          className="px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[#22D3A7] flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Correct</span>
                        </button>
                        <button
                          onClick={() => onRecordFeedback && onRecordFeedback(selectedCase.id, 'needs_improvement', 'Could have flagged policy earlier', 'Sayam')}
                          className="px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                        >
                          <HelpCircle className="w-3 h-3" />
                          <span>Needs Tuning</span>
                        </button>
                        <button
                          onClick={() => onRecordFeedback && onRecordFeedback(selectedCase.id, 'incorrect', 'False positive risk score', 'Sayam')}
                          className="px-3 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
                        >
                          <ThumbsDown className="w-3 h-3" />
                          <span>Incorrect</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. EVIDENCE TAB */}
                {selectedDetailTab === 'evidence' && (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2.5">
                      <h4 className="font-semibold text-white text-xs">Immutable Verified Evidence</h4>
                      <div className="space-y-2 text-white/80">
                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/[0.04] flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-white block">Duplicate Stripe Charge</span>
                            <span className="text-[10px] text-white/40 font-mono">Ref: ch_3N8zW... • 84s interval</span>
                          </div>
                          <span className="text-[#22D3A7] font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                            CONFIRMED (99%)
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/[0.04] flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-white block">Customer CRM Tenure</span>
                            <span className="text-[10px] text-white/40 font-mono">Active 24 Months • 0 Lifetime Disputes</span>
                          </div>
                          <span className="text-[#22D3A7] font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                            VERIFIED (100%)
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/[0.04] flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-white block">Velocity &amp; Geolocation Risk</span>
                            <span className="text-[10px] text-white/40 font-mono">IP: 198.51.100.24 • Matched cardholder country</span>
                          </div>
                          <span className="text-[#22D3A7] font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                            LOW RISK (18/100)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. WORKFLOW TAB */}
                {selectedDetailTab === 'workflow' && (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white text-xs">Associated Pipeline Blueprint</span>
                        <span className="text-[10px] font-mono text-[#FFB000] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                          {selectedCase.workflowName || 'Customer Dispute Resolution'}
                        </span>
                      </div>
                      <p className="text-xs text-white/60">
                        Workflow executed 5 sequential agents before halting at Release Guardian human sign-off boundary.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <span className="text-white/40 block text-[10px]">Execution Mode</span>
                        <span className="font-mono text-sky-400 font-bold">SANDBOX RUNTIME</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                        <span className="text-white/40 block text-[10px]">Rollback Invariant</span>
                        <span className="font-mono text-[#22D3A7] font-bold">ACTIVE &amp; REVERSIBLE</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 6. AGENTS TAB */}
                {selectedDetailTab === 'agents' && (
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-mono uppercase text-white/40">Specialized Agent Consensus</span>
                    {selectedCase.agentConsensus && selectedCase.agentConsensus.length > 0 ? (
                      selectedCase.agentConsensus.map((ac, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-between"
                        >
                          <div className="space-y-0.5">
                            <span className="font-semibold text-white text-xs">{ac.agent}</span>
                            <p className="text-[11px] text-white/60">{ac.verdict}</p>
                          </div>
                          <span className="font-mono text-xs font-bold text-[#22D3A7] bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20">
                            {ac.score}% Confidence
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-white/40 text-xs">
                        No agent consensus recorded for this case.
                      </div>
                    )}
                  </div>
                )}

                {/* 7. POLICY TAB */}
                {selectedDetailTab === 'policy' && (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-white text-xs">Evaluated Safety Invariants</h4>
                        <span className="text-[10px] font-mono text-[#FFB000]">RULE_AUTO_REFUND_LIMIT</span>
                      </div>
                      <div className="space-y-2 text-white/70 text-xs">
                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/[0.04]">
                          <span className="text-white font-semibold block">Auto-Approval Limit Check</span>
                          <p className="text-[11px] text-white/60 mt-0.5">
                            Threshold: $100.00 USD | Case Value: ${selectedCase.amount?.toFixed(2) || '249.00'} USD
                          </p>
                          <span className="text-amber-400 font-mono text-[10px] mt-1 block">
                            [HOLD] Breached maximum automatic threshold. Escalated to human operator.
                          </span>
                        </div>

                        <div className="p-2.5 rounded-lg bg-black/30 border border-white/[0.04]">
                          <span className="text-white font-semibold block">Fraud Sentinel Velocity Barrier</span>
                          <p className="text-[11px] text-white/60 mt-0.5">
                            Threshold: Risk Score &lt; 70 | Case Risk: {selectedCase.riskScore ?? 18}/100
                          </p>
                          <span className="text-[#22D3A7] font-mono text-[10px] mt-1 block">
                            [PASS] Velocity invariant verified.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 8. AUDIT TAB */}
                {selectedDetailTab === 'audit' && (
                  <div className="space-y-3 font-mono text-[11px]">
                    <div className="p-3.5 rounded-xl bg-black/40 border border-white/[0.06] space-y-2">
                      <div className="text-white/40">CRYPTOGRAPHIC SIGNATURE:</div>
                      <div className="text-[#FFB000] break-all select-all font-bold">
                        sha256:case_{selectedCase.caseNumber.toLowerCase()}_{selectedCase.id.slice(-8)}_signed_governance
                      </div>
                      <div className="text-white/40 pt-1">PROVENANCE LOG:</div>
                      <div className="text-white/80">Actor: {selectedCase.assignedReviewer || 'OPERON Multi-Agent Orchestrator'}</div>
                      <div className="text-white/80">Timestamp: {selectedCase.createdAt}</div>
                      <div className="text-white/80">Invariants Verified: 3 / 3 (100% Invariant Compliance)</div>
                    </div>

                    {/* Comments & Internal Notes */}
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-3 font-sans">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white">Case Discussion &amp; Notes</span>
                        <span className="text-[10px] text-white/40 font-mono">
                          {selectedCase.comments?.length || 0} messages
                        </span>
                      </div>

                      <div className="space-y-2 max-h-36 overflow-y-auto">
                        {selectedCase.comments && selectedCase.comments.length > 0 ? (
                          selectedCase.comments.map((cm) => (
                            <div
                              key={cm.id}
                              className={`p-2.5 rounded-lg text-xs border ${
                                cm.isInternal
                                  ? 'bg-amber-500/10 border-amber-500/20 text-amber-200'
                                  : 'bg-white/[0.02] border-white/[0.04] text-white/80'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[10px] font-mono text-white/40 mb-1">
                                <span>{cm.author} ({cm.role || 'Operator'})</span>
                                <span>{cm.isInternal ? '[INTERNAL NOTE]' : cm.createdAt}</span>
                              </div>
                              <p className="text-[11px] leading-relaxed">{cm.text}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-[11px] text-white/40 italic">No notes added yet.</p>
                        )}
                      </div>

                      <form onSubmit={handleAddCommentSubmit} className="space-y-2 pt-2 border-t border-white/[0.06]">
                        <input
                          type="text"
                          value={newCommentInput}
                          onChange={(e) => setNewCommentInput(e.target.value)}
                          placeholder="Type comment or internal note..."
                          className="w-full bg-white/[0.05] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-[#FFB000]/60"
                        />
                        <div className="flex items-center justify-between">
                          <label className="flex items-center space-x-1.5 text-[10px] text-white/60 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isInternalComment}
                              onChange={(e) => setIsInternalComment(e.target.checked)}
                              className="rounded border-white/20 bg-white/5 text-[#FFB000] focus:ring-0"
                            />
                            <span>Internal Staff Note Only</span>
                          </label>
                          <button
                            type="submit"
                            className="btn-secondary text-[11px] h-7 px-3 text-[#FFB000]"
                          >
                            Post Note
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8 text-white/40 text-xs">
              Select a case from the list on the left to inspect its deep provenance.
            </div>
          )}
        </div>
      </div>

      {/* CREATE CASE MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-[#0E1015] border border-white/[0.1] rounded-[24px] max-w-lg w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center space-x-2">
                <Plus className="w-4 h-4 text-[#FFB000]" />
                <h3 className="text-sm font-semibold text-white">Create New Operational Case</h3>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-1 rounded-lg text-white/40 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                  Case Title *
                </label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="e.g. Enterprise SLA Credit Request"
                  className="w-full bg-white/[0.03] border border-white/[0.08] focus:border-[#FFB000]/60 rounded-xl p-2.5 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={createForm.customerName}
                    onChange={(e) => setCreateForm({ ...createForm, customerName: e.target.value })}
                    placeholder="Customer Name"
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.amount}
                    onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    Priority
                  </label>
                  <select
                    value={createForm.priority}
                    onChange={(e) => setCreateForm({ ...createForm, priority: e.target.value as any })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none"
                  >
                    <option value="low" className="bg-[#12141A]">Low</option>
                    <option value="medium" className="bg-[#12141A]">Medium</option>
                    <option value="high" className="bg-[#12141A]">High</option>
                    <option value="critical" className="bg-[#12141A]">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={createForm.category}
                    onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    SLA (Mins)
                  </label>
                  <input
                    type="number"
                    value={createForm.slaMinutes}
                    onChange={(e) => setCreateForm({ ...createForm, slaMinutes: parseInt(e.target.value) || 60 })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                  Description / Context
                </label>
                <textarea
                  rows={3}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  placeholder="Detail the dispute context and payload parameters..."
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="btn-secondary text-xs h-9 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs h-9 px-5 cursor-pointer"
                >
                  Create Case
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CASE MODAL */}
      {isEditOpen && selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-[#0E1015] border border-white/[0.1] rounded-[24px] max-w-lg w-full max-h-[calc(100dvh-2rem)] overflow-y-auto p-4 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div className="flex items-center space-x-2">
                <Edit className="w-4 h-4 text-[#FFB000]" />
                <h3 className="text-sm font-semibold text-white">Edit Case: {selectedCase.caseNumber}</h3>
              </div>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1 rounded-lg text-white/40 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={editForm.customerName}
                    onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.amount}
                    onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white font-mono outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-white/40 mb-1">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={editForm.summary}
                  onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl p-2.5 text-white outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="btn-secondary text-xs h-9 px-4 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="btn-primary text-xs h-9 px-5 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Deep Case Inspector Modal */}
      {selectedCase && (
        <CaseInspectorModal
          caseItem={selectedCase}
          isOpen={isInspectorModalOpen}
          onClose={() => setIsInspectorModalOpen(false)}
          onApprove={(id, notes) => onApprove(id, notes)}
          onReject={(id, notes) => onReject(id, notes)}
          onAssign={onAssignCase}
          onEscalate={onEscalateCase}
          onAddNote={onAddCaseNote}
          onOpenReplay={onOpenReplay}
          onOpenCertificate={onOpenCertificate}
        />
      )}
    </div>
  );
};
