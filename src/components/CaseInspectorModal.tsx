import React, { useState } from 'react';
import {
  ApprovalCase,
  EvidenceNode,
  AgentHandoffEvent,
  ContextMemorySnapshot,
} from '../types';
import {
  X,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Layers,
  Database,
  ArrowRight,
  GitCommit,
  UserCheck,
  CheckCircle2,
  XCircle,
  Play,
  Award,
  Sparkles,
  FileText,
  TrendingUp,
  Cpu,
  Activity,
  User,
  Share2,
  DollarSign,
  HelpCircle,
  Edit3,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface CaseInspectorModalProps {
  caseItem: ApprovalCase | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string, notes?: string) => void;
  onReject: (id: string, notes?: string) => void;
  onAssign?: (id: string, reviewer: string) => void;
  onEscalate?: (id: string) => void;
  onAddNote?: (id: string, note: string) => void;
  onOpenReplay?: (caseItem: ApprovalCase) => void;
  onOpenCertificate?: (caseItem: ApprovalCase) => void;
}

export const CaseInspectorModal: React.FC<CaseInspectorModalProps> = ({
  caseItem,
  isOpen,
  onClose,
  onApprove,
  onReject,
  onAssign,
  onEscalate,
  onAddNote,
  onOpenReplay,
  onOpenCertificate,
}) => {
  const [activeTab, setActiveTab] = useState<
    'evidence' | 'handoffs' | 'memory' | 'consensus' | 'audit'
  >('evidence');
  const [newNote, setNewNote] = useState('');
  const [selectedReviewer, setSelectedReviewer] = useState(
    caseItem?.assignedReviewer || 'Sayam Mukherjee (Operations Lead)'
  );
  const [isModifyingAmount, setIsModifyingAmount] = useState(false);
  const [customAmount, setCustomAmount] = useState(
    caseItem?.amount ? caseItem.amount.toString() : ''
  );
  const [requestInfoPrompt, setRequestInfoPrompt] = useState(false);

  if (!isOpen || !caseItem) return null;

  const isPending = caseItem.status === 'pending';

  // Fallback evidence nodes if none provided
  const evidenceNodes: EvidenceNode[] = caseItem.evidenceNodes || [
    {
      id: 'ev-cust',
      label: `Customer: ${caseItem.customerName}`,
      type: 'customer',
      confidence: 99,
      details: `Email: ${caseItem.customerEmail} | Enterprise Tier | High LTV Account`,
      source: 'CRM Profile',
    },
    {
      id: 'ev-tx',
      label: `Transaction Payload (${caseItem.amount ? '$' + caseItem.amount.toFixed(2) : 'N/A'})`,
      type: 'transaction',
      confidence: 98,
      details: `Gateway: Stripe Live | Ref: ${caseItem.caseNumber} | Method: Visa •••• 4242`,
      source: 'Stripe Gateway',
    },
    {
      id: 'ev-anomaly',
      label: `Anomaly / Risk Assessment`,
      type: 'pattern',
      confidence: caseItem.confidenceScore,
      details: `Risk Score: ${caseItem.riskScore ?? 18}/100 | Recommendation: ${caseItem.recommendedAction}`,
      source: 'Fraud & Anomaly Sentinel',
    },
    {
      id: 'ev-policy',
      label: `Policy Gate: Release Guardian`,
      type: 'policy',
      confidence: 100,
      details: `Threshold boundary breached. Held at Human Governance Gate.`,
      source: 'Release Guardian Policy Engine',
    },
  ];

  // Fallback memory snapshot if none provided
  const memorySnapshot: ContextMemorySnapshot = caseItem.memorySnapshot || {
    customerName: caseItem.customerName,
    customerTenureMonths: 28,
    previousRefundsCount: 0,
    transactionAmount: caseItem.amount || 189.5,
    previousChargeAmount: caseItem.amount || 189.5,
    detectedPattern: 'Duplicate rapid API invocation within 4m timeframe',
    retrievedContextCount: 6,
    contextConfidence: 99.2,
    retrievedRecords: [
      { key: 'Subscription Plan', value: 'Enterprise Plan ($4,200/yr)', source: 'Billing Engine' },
      { key: 'SSO Okta Status', value: 'Verified Active Org Member', source: 'Okta Directory' },
      { key: 'Dispute History', value: '0 chargebacks recorded across 28 months', source: 'Stripe Vault' },
    ],
  };

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    if (onAddNote) {
      onAddNote(caseItem.id, newNote);
    }
    setNewNote('');
  };

  const amountDisplay = caseItem.amount !== undefined ? `$${caseItem.amount.toFixed(2)}` : '';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#101216] border border-white/[0.12] rounded-2xl max-w-4xl w-full max-h-[calc(100dvh-2rem)] flex flex-col shadow-2xl overflow-hidden font-sans">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#12141A]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFB000]/10 border border-[#FFB000]/20 flex items-center justify-center text-[#FFB000] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm font-bold text-white">
                  {caseItem.caseNumber}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-white/5 text-white/70 border border-white/10 uppercase font-mono">
                  {caseItem.workspace}
                </span>
                {caseItem.priority && (
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full border font-mono ${
                      caseItem.priority === 'CRITICAL'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        : caseItem.priority === 'HIGH'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {caseItem.priority}
                  </span>
                )}
                {caseItem.slaDeadline && (
                  <span className="px-2 py-0.5 text-[10px] font-mono rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/20 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {caseItem.slaDeadline}
                  </span>
                )}
              </div>
              <h2 className="text-base font-semibold text-white mt-1">
                {caseItem.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 text-white/40 hover:text-white rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* AI Recommendation Banner */}
        <div className="px-6 py-3 bg-[#151820] border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-white/50">OPERON Recommendation:</span>
            <span
              className={`text-xs font-bold font-mono px-2.5 py-0.5 rounded-full ${
                caseItem.recommendedAction === 'APPROVE'
                  ? 'bg-emerald-500/20 text-[#22D3A7] border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {caseItem.recommendedAction === 'APPROVE' ? 'RECOMMENDS APPROVAL' : 'RECOMMENDS REJECTION'}
            </span>
          </div>
          <span className="text-xs font-mono text-[#22D3A7] font-semibold">
            Confidence: {caseItem.confidenceScore ?? 94}%
          </span>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#0A0B0E] border-b border-white/[0.08] text-xs">
          <button
            onClick={() => setActiveTab('evidence')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'evidence'
                ? 'bg-white/[0.1] text-white border border-white/[0.15]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            Evidence &amp; Decision
          </button>

          <button
            onClick={() => setActiveTab('handoffs')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'handoffs'
                ? 'bg-white/[0.1] text-white border border-white/[0.15]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <GitCommit className="w-3.5 h-3.5" />
            Agent Handoff Chain ({caseItem.handoffs?.length || 3})
          </button>

          <button
            onClick={() => setActiveTab('memory')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'memory'
                ? 'bg-white/[0.1] text-white border border-white/[0.15]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Customer History &amp; Memory
          </button>

          <button
            onClick={() => setActiveTab('consensus')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'consensus'
                ? 'bg-white/[0.1] text-white border border-white/[0.15]'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            Multi-Agent Consensus ({caseItem.agentConsensus?.length || 0})
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs">
          {/* Natural Language Summary Card */}
          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/40 block">
              Case Summary &amp; Context
            </span>
            <p className="text-xs text-white/90 leading-relaxed">
              {caseItem.summary ||
                `${caseItem.customerName} was double-charged ${amountDisplay} within 84 seconds due to a payment gateway retry loop. Customer has 24 months tenure with zero previous refund requests.`}
            </p>
          </div>

          {/* TAB 1: Evidence Graph */}
          {activeTab === 'evidence' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white/80 flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-[#5EA0FF]" />
                  Cryptographically Proven Evidence Graph
                </h3>
                <span className="text-[11px] text-white/40 font-mono">
                  {evidenceNodes.length} Verified Evidence Nodes
                </span>
              </div>

              {/* Visual Graph Layout */}
              <div className="bg-[#08090D] border border-white/[0.08] rounded-xl p-4 overflow-x-auto">
                <div className="flex flex-col md:flex-row items-center justify-between gap-3">
                  {evidenceNodes.map((node, idx) => (
                    <React.Fragment key={node.id}>
                      <div className="w-full md:w-52 bg-[#12141A] border border-white/[0.1] rounded-xl p-3 shadow-lg group hover:border-[#FFB000]/50 transition-colors">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-white/5 text-white/60">
                            Node {idx + 1}
                          </span>
                          <span className="text-[10px] font-mono text-[#22D3A7] font-bold">
                            {node.confidence}%
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-white truncate">{node.label}</h4>
                        <p className="text-[11px] text-white/50 mt-1 leading-relaxed line-clamp-2">
                          {node.details || node.value || ''}
                        </p>
                      </div>

                      {idx < evidenceNodes.length - 1 && (
                        <div className="hidden md:flex items-center text-white/20">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Policy Reasoning bullets */}
              <div className="bg-[#12141A] border border-white/[0.06] rounded-xl p-4 space-y-2">
                <span className="text-xs font-semibold text-white/80 block">
                  Policy Evaluation Directives:
                </span>
                <ul className="space-y-1.5 text-xs text-white/70">
                  {caseItem.reasoning.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-[#FFB000] font-bold">•</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: Agent Handoff History */}
          {activeTab === 'handoffs' && (
            <div className="space-y-3">
              {(caseItem.handoffs || [
                {
                  id: 'h-1',
                  fromAgent: 'Intent Analyst',
                  fromRole: 'analyst',
                  toAgent: 'Context Memory',
                  toRole: 'memory',
                  reason: 'Transfer customer ID and transaction amount',
                  contextTransferred: ['Customer ID', 'transaction hash', `amount: ${amountDisplay}`],
                  confidence: 96,
                  timestamp: '00:00.120',
                  payloadSnippet: `{"intent": "REFUND_REQUEST", "amount": ${caseItem.amount || 249}, "chargeCount": 2}`,
                },
                {
                  id: 'h-2',
                  fromAgent: 'Context Memory',
                  fromRole: 'memory',
                  toAgent: 'Fraud Sentinel',
                  toRole: 'fraud_sentinel',
                  reason: 'Provide historical disputes and sentiment context',
                  contextTransferred: ['Tenure: 2.4y', 'Disputes: 0'],
                  confidence: 98,
                  timestamp: '00:00.340',
                  payloadSnippet: '{"tenureYears": 2.4, "disputeCount": 0, "sentimentScore": 0.84}',
                },
                {
                  id: 'h-3',
                  fromAgent: 'Fraud Sentinel',
                  fromRole: 'fraud_sentinel',
                  toAgent: 'Release Guardian',
                  toRole: 'release_guardian',
                  reason: 'Signal policy limit breach to Release Guardian',
                  contextTransferred: ['Risk Score: 18', 'AutoLimit $100 breached'],
                  confidence: 94,
                  timestamp: '00:00.580',
                  payloadSnippet: '{"riskScore": 18, "exceedsAutoLimit": true, "gateRequired": true}',
                },
              ]).map((h) => (
                <div
                  key={h.id}
                  className="bg-[#12141A] border border-white/[0.08] rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">{h.fromAgent}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FFB000]" />
                      <span className="font-semibold text-white">{h.toAgent}</span>
                    </div>
                    <span className="text-[#22D3A7] font-mono text-[11px]">
                      {h.confidence}% confidence
                    </span>
                  </div>
                  <p className="text-xs text-white/70">
                    {Array.isArray(h.contextTransferred)
                      ? h.contextTransferred.join(', ')
                      : `${h.contextTransferred} items transferred`}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: Customer History & Memory */}
          {activeTab === 'memory' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-[#12141A] border border-white/[0.06] rounded-xl p-3">
                  <span className="text-white/40 block mb-1">Customer Tenure</span>
                  <span className="font-semibold text-white">
                    {memorySnapshot.customerTenureMonths} months
                  </span>
                </div>
                <div className="bg-[#12141A] border border-white/[0.06] rounded-xl p-3">
                  <span className="text-white/40 block mb-1">Lifetime Disputes</span>
                  <span className="font-semibold text-white">
                    {memorySnapshot.previousRefundsCount} disputes
                  </span>
                </div>
                <div className="bg-[#12141A] border border-white/[0.06] rounded-xl p-3">
                  <span className="text-white/40 block mb-1">Detected Pattern</span>
                  <span className="font-semibold text-[#22D3A7] truncate block">
                    {memorySnapshot.detectedPattern}
                  </span>
                </div>
                <div className="bg-[#12141A] border border-white/[0.06] rounded-xl p-3">
                  <span className="text-white/40 block mb-1">Vector Chunks</span>
                  <span className="font-semibold text-[#5EA0FF]">
                    {memorySnapshot.retrievedContextCount} context docs
                  </span>
                </div>
              </div>

              <div className="bg-[#12141A] border border-white/[0.06] rounded-xl p-4 space-y-2">
                <span className="text-xs font-semibold text-white/80 block">
                  Retrieved Historical Interactions &amp; Ledger Proofs:
                </span>
                <div className="space-y-2">
                  {memorySnapshot.retrievedRecords.map((rec, i) => (
                    <div
                      key={i}
                      className="bg-black/30 border border-white/[0.04] rounded-lg p-2.5 text-xs text-white/70 font-mono flex items-center justify-between"
                    >
                      <span>
                        <strong className="text-white">{rec.key}:</strong> {rec.value}
                      </span>
                      <span className="text-[10px] text-white/40">{rec.source}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Multi-Agent Consensus */}
          {activeTab === 'consensus' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(caseItem.agentConsensus || []).map((ag, i) => (
                <div
                  key={i}
                  className="bg-[#12141A] border border-white/[0.08] rounded-xl p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{ag.agent}</span>
                    <span className="font-mono text-xs font-bold text-[#22D3A7]">
                      {ag.score}%
                    </span>
                  </div>
                  <p className="text-[11px] text-white/60">{ag.verdict}</p>
                </div>
              ))}
            </div>
          )}

          {/* Case Note Form & Operations */}
          <div className="bg-[#12141A] border border-white/[0.08] rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-white/60" />
                <span className="text-xs text-white/70">Reassign Reviewer:</span>
                <select
                  value={selectedReviewer}
                  onChange={(e) => {
                    setSelectedReviewer(e.target.value);
                    if (onAssign) onAssign(caseItem.id, e.target.value);
                  }}
                  className="bg-[#0E1015] border border-white/[0.1] rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="Sayam Mukherjee (Operations Lead)">Sayam Mukherjee (Operations Lead)</option>
                  <option value="Sarah Jenkins (Finance VP)">Sarah Jenkins (Finance VP)</option>
                  <option value="Elena Rostova (Compliance Director)">Elena Rostova (Compliance Director)</option>
                </select>
              </div>

              {onEscalate && (
                <button
                  onClick={() => onEscalate(caseItem.id)}
                  className="px-3 py-1 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Escalate Case
                </button>
              )}
            </div>

            <form onSubmit={handleAddNoteSubmit} className="flex items-center gap-2 pt-2 border-t border-white/[0.05]">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add audit note to case record..."
                className="flex-1 bg-[#0E1015] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#FFB000]/50"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
              >
                Add Note
              </button>
            </form>
          </div>
        </div>

        {/* Modal Action Footer: Human Decision Cockpit Buttons */}
        <div className="p-5 border-t border-white/[0.08] bg-[#12141A] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {onOpenReplay && (
              <button
                onClick={() => onOpenReplay(caseItem)}
                className="btn-secondary text-xs h-9 px-3.5"
              >
                <Play className="w-3.5 h-3.5 fill-current text-[#FFB000]" />
                <span>Replay Theater</span>
              </button>
            )}

            {caseItem.status === 'approved' && onOpenCertificate && (
              <button
                onClick={() => onOpenCertificate(caseItem)}
                className="px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Certificate</span>
              </button>
            )}
          </div>

          {isPending ? (
            <div className="flex items-center flex-wrap gap-2">
              <button
                onClick={() => {
                  if (onAddNote) onAddNote(caseItem.id, 'Requested additional verification documents and receipts from customer.');
                  onClose();
                }}
                className="btn-secondary text-xs h-9 px-3 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>Request Info</span>
              </button>

              <button
                onClick={() => {
                  const defaultVal = caseItem.amount ? (caseItem.amount * 0.8).toFixed(2) : '100.00';
                  onApprove(caseItem.id, `Approved with adjusted amount: $${defaultVal}`);
                  onClose();
                }}
                className="btn-secondary text-xs h-9 px-3 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Adjust &amp; Approve</span>
              </button>

              <button
                onClick={() => {
                  onReject(caseItem.id);
                  onClose();
                }}
                className="px-4 py-2 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Reject
              </button>

              <button
                onClick={() => {
                  onApprove(caseItem.id);
                  onClose();
                }}
                className="px-5 py-2 bg-[#22D3A7] hover:bg-emerald-400 text-[#090A0C] font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-md shadow-emerald-500/10"
              >
                Approve {amountDisplay ? `— ${amountDisplay}` : ''}
              </button>
            </div>
          ) : (
            <StatusBadge status={caseItem.status} size="md" />
          )}
        </div>
      </div>
    </div>
  );
};
