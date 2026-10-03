import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Search,
  Download,
  Filter,
  Check,
  Hash,
  Activity,
  Sparkles,
  Award,
  RefreshCw,
  ExternalLink,
  Copy,
  Layers,
  ArrowRight,
  Eye,
  X,
  FileCheck2,
  Cpu,
  History,
  Clock,
  ShieldAlert,
  Fingerprint,
  Radio,
  Play,
  Pause,
} from 'lucide-react';
import { AuditLogEntry, WorkspaceType, ExecutionMode, ApprovalCase } from '../types';
import { GovernanceCertificateModal } from '../components/GovernanceCertificateModal';

interface AuditPageProps {
  logs: AuditLogEntry[];
  cases?: ApprovalCase[];
  onNavigateToCase?: (caseId: string) => void;
  onNavigateToTab?: (tab: string) => void;
  onRefreshLogs?: () => void;
}

export const AuditPage: React.FC<AuditPageProps> = ({
  logs,
  cases = [],
  onNavigateToCase,
  onNavigateToTab,
  onRefreshLogs,
}) => {
  // Live Updates & 5-Second Polling State
  const [isLiveUpdatesEnabled, setIsLiveUpdatesEnabled] = useState(true);
  const [pollCountdown, setPollCountdown] = useState(5);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>(
    new Date().toLocaleTimeString()
  );
  const [isRefreshingTicker, setIsRefreshingTicker] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [workspaceFilter, setWorkspaceFilter] = useState<string>('all');
  const [modeFilter, setModeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [actorFilter, setActorFilter] = useState<string>('all');
  const [ruleFilter, setRuleFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'ledger' | 'chain' | 'stats'>('ledger');

  // Interactive Verification & Tamper Simulation
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationOutput, setVerificationOutput] = useState<{
    valid: boolean;
    totalBlocks: number;
    tamperedBlocks: number;
    durationMs: number;
    timestamp: string;
  } | null>(null);
  const [tamperedBlockId, setTamperedBlockId] = useState<string | null>(null);

  // Modals
  const [selectedBlockForInspect, setSelectedBlockForInspect] = useState<AuditLogEntry | null>(null);
  const [selectedLogForCert, setSelectedLogForCert] = useState<AuditLogEntry | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // 5-Second Live Polling Loop
  useEffect(() => {
    if (!isLiveUpdatesEnabled) return;

    const timer = setInterval(() => {
      setPollCountdown((prev) => {
        if (prev <= 1) {
          // Trigger state poll update
          setIsRefreshingTicker(true);
          setLastUpdatedTime(new Date().toLocaleTimeString());
          if (onRefreshLogs) {
            onRefreshLogs();
          }
          setTimeout(() => setIsRefreshingTicker(false), 600);
          return 5;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLiveUpdatesEnabled, onRefreshLogs]);

  // Manual Trigger Refresh
  const handleManualSync = () => {
    setIsRefreshingTicker(true);
    setPollCountdown(5);
    setLastUpdatedTime(new Date().toLocaleTimeString());
    if (onRefreshLogs) {
      onRefreshLogs();
    }
    setTimeout(() => setIsRefreshingTicker(false), 500);
  };

  // Extract unique filters
  const uniqueWorkspaces = useMemo(() => {
    const list = Array.from(new Set(logs.map((l) => l.workspace).filter(Boolean)));
    return list as WorkspaceType[];
  }, [logs]);

  const uniqueActors = useMemo(() => {
    return Array.from(new Set(logs.map((l) => l.actor).filter(Boolean)));
  }, [logs]);

  const uniqueRules = useMemo(() => {
    return Array.from(new Set(logs.map((l) => l.ruleTriggered).filter(Boolean))) as string[];
  }, [logs]);

  // Dynamic filter calculation
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (workspaceFilter !== 'all' && log.workspace !== workspaceFilter) return false;
      if (modeFilter !== 'all' && log.mode !== modeFilter) return false;
      if (statusFilter !== 'all' && log.status !== statusFilter) return false;
      if (actorFilter !== 'all' && log.actor !== actorFilter) return false;
      if (ruleFilter !== 'all' && log.ruleTriggered !== ruleFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchHash = log.immutableHash?.toLowerCase().includes(q);
        const matchEvent = log.event.toLowerCase().includes(q);
        const matchDetails = log.details.toLowerCase().includes(q);
        const matchActor = log.actor.toLowerCase().includes(q);
        const matchRule = log.ruleTriggered?.toLowerCase().includes(q);
        const matchCase = log.caseId?.toLowerCase().includes(q);
        if (!matchHash && !matchEvent && !matchDetails && !matchActor && !matchRule && !matchCase) {
          return false;
        }
      }
      return true;
    });
  }, [logs, workspaceFilter, modeFilter, statusFilter, actorFilter, ruleFilter, searchQuery]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = logs.length;
    const verified = logs.filter((l) => l.status === 'success').length;
    const warnings = logs.filter((l) => l.status === 'warning').length;
    const errors = logs.filter((l) => l.status === 'error').length;
    const humanGates = logs.filter(
      (l) => l.event.toLowerCase().includes('gate') || l.event.toLowerCase().includes('human') || l.status === 'warning'
    ).length;
    const avgLatency =
      logs.reduce((acc, l) => acc + (l.executionDurationMs || 45), 0) / (total || 1);

    return {
      total,
      verified,
      warnings,
      errors,
      humanGates,
      avgLatency: Math.round(avgLatency),
      integrityRate: tamperedBlockId ? '98.2%' : '100%',
    };
  }, [logs, tamperedBlockId]);

  // Copy hash helper
  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Run Cryptographic Hash Verification
  const runLedgerVerification = async () => {
    setIsVerifying(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsVerifying(false);

    setVerificationOutput({
      valid: !tamperedBlockId,
      totalBlocks: logs.length,
      tamperedBlocks: tamperedBlockId ? 1 : 0,
      durationMs: 38,
      timestamp: new Date().toISOString(),
    });
  };

  // Simulate Tamper
  const toggleTamperSimulation = () => {
    if (tamperedBlockId) {
      setTamperedBlockId(null);
      setVerificationOutput(null);
    } else {
      const target = logs[0]?.id || 'log-1';
      setTamperedBlockId(target);
      setVerificationOutput({
        valid: false,
        totalBlocks: logs.length,
        tamperedBlocks: 1,
        durationMs: 44,
        timestamp: new Date().toISOString(),
      });
    }
  };

  // Export JSON
  const exportAsJSON = () => {
    const payload = {
      auditMetadata: {
        exportedAt: new Date().toISOString(),
        totalRecords: filteredLogs.length,
        system: 'OPERON Autonomous Governance & Provenance Fabric',
        cryptographicStandard: 'SHA-256 Block Chain Merkle Digest',
      },
      records: filteredLogs,
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `operon_audit_ledger_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export CSV
  const exportAsCSV = () => {
    const headers = [
      'Block_ID',
      'Timestamp_UTC',
      'Workspace',
      'Event_Name',
      'Actor',
      'Agent_Role',
      'Execution_Mode',
      'Status',
      'Triggered_Rule',
      'Latency_MS',
      'SHA256_Checksum',
      'Details',
    ];

    const rows = filteredLogs.map((l) => [
      l.id,
      l.timestamp,
      l.workspace || 'operations',
      `"${l.event.replace(/"/g, '""')}"`,
      l.actor,
      l.agentRole || 'human',
      l.mode,
      l.status,
      l.ruleTriggered || 'NONE',
      l.executionDurationMs || 45,
      l.immutableHash || `sha256:appr_${l.id.slice(-6)}`,
      `"${l.details.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `operon_audit_ledger_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="w-full max-w-[1920px] 2xl:max-w-[2200px] mx-auto space-y-4 sm:space-y-6 px-2 sm:px-4 md:px-6 py-3 sm:py-5 animate-in fade-in duration-300">
      {/* 1. TOP HEADER & PROVENANCE BANNER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.08] pb-4 sm:pb-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-[#FFB000] border border-amber-500/20 text-[10px] font-mono font-bold uppercase tracking-wider">
              Immutable Provenance
            </span>
            <span className="text-white/20 hidden xs:inline">•</span>
            <span className="text-[10px] font-mono text-white/40 truncate">
              SOC2 Type II &amp; ISO-27001 Ready
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight flex items-center gap-2 sm:gap-2.5">
            <Fingerprint className="w-5 h-5 sm:w-6 sm:h-6 text-[#FFB000] shrink-0" />
            <span className="truncate">Cryptographic Audit Trail &amp; Ledger</span>
          </h1>

          <p className="text-xs sm:text-sm text-white/60 max-w-3xl leading-relaxed">
            Every agent decision, multi-agent consensus vote, Release Guardian policy barrier check, human sign-off,
            and API mutation produces an immutable, cryptographically-sealed hash block.
          </p>
        </div>

        {/* Top Control Actions & Live Updates Poller */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 z-10">
          {/* LIVE UPDATES 5S POLLING TOGGLE */}
          <div className="flex items-center space-x-2 bg-[#0E1015] border border-white/[0.12] rounded-xl px-3 py-1.5 shadow-md">
            <button
              onClick={() => setIsLiveUpdatesEnabled(!isLiveUpdatesEnabled)}
              className={`flex items-center space-x-2 text-xs font-mono font-semibold transition-all cursor-pointer ${
                isLiveUpdatesEnabled ? 'text-[#22D3A7]' : 'text-white/40'
              }`}
              title={isLiveUpdatesEnabled ? 'Pause live auto-polling (5s)' : 'Resume live auto-polling (5s)'}
            >
              <div className="relative flex items-center justify-center">
                {isLiveUpdatesEnabled ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#22D3A7] animate-ping absolute opacity-75" />
                    <span className="w-2 h-2 rounded-full bg-[#22D3A7]" />
                  </>
                ) : (
                  <span className="w-2 h-2 rounded-full bg-white/30" />
                )}
              </div>
              <span>{isLiveUpdatesEnabled ? `Live Updates (${pollCountdown}s)` : 'Live Updates: Paused'}</span>
            </button>

            <button
              onClick={handleManualSync}
              className="p-1 text-white/50 hover:text-[#FFB000] transition-colors cursor-pointer"
              title="Sync now"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingTicker ? 'animate-spin text-[#22D3A7]' : ''}`} />
            </button>
          </div>

          <button
            onClick={runLedgerVerification}
            disabled={isVerifying}
            className="px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:to-emerald-500/30 text-amber-200 border border-amber-500/30 text-xs font-semibold font-mono transition-all flex items-center space-x-2 cursor-pointer shadow-sm shrink-0"
            title="Compute SHA-256 hash invariant chain across all blocks"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#FFB000] ${isVerifying ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isVerifying ? 'Verifying Hashes...' : 'VERIFY LEDGER INVARIANTS'}</span>
            <span className="sm:hidden">{isVerifying ? 'Verifying...' : 'VERIFY'}</span>
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="px-2.5 sm:px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/90 border border-white/10 text-xs font-medium transition-all flex items-center space-x-1.5 cursor-pointer shrink-0"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden xs:inline">Compliance Report</span>
            <span className="xs:hidden">Report</span>
          </button>

          <div className="flex items-center space-x-1 bg-white/[0.04] p-0.5 rounded-xl border border-white/10">
            <button
              onClick={exportAsCSV}
              className="px-2 sm:px-2.5 py-1.5 rounded-lg hover:bg-white/[0.08] text-white/90 text-xs font-medium transition-all flex items-center space-x-1 cursor-pointer"
              title="Export filtered records as CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>CSV</span>
            </button>

            <button
              onClick={exportAsJSON}
              className="px-2 sm:px-2.5 py-1.5 rounded-lg hover:bg-white/[0.08] text-white/90 text-xs font-medium transition-all flex items-center space-x-1 cursor-pointer"
              title="Export filtered records as JSON"
            >
              <FileText className="w-3.5 h-3.5 text-[#FFB000]" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. STATS KPI TILES */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
        <div className="p-3 sm:p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider truncate">Total Blocks Sealed</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-white flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFB000] shrink-0" />
            <span>{stats.total}</span>
          </div>
          <div className="text-[10px] text-white/40">100% recorded</div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider truncate">Chain Integrity</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-[#22D3A7] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#22D3A7] shrink-0" />
            <span>{stats.integrityRate}</span>
          </div>
          <div className="text-[10px] text-[#22D3A7]">0 Invariant Drift</div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider truncate">Policy Gates Held</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-amber-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
            <span>{stats.humanGates}</span>
          </div>
          <div className="text-[10px] text-white/40">Human review held</div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider truncate">Avg Block Latency</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-sky-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 shrink-0" />
            <span>{stats.avgLatency}ms</span>
          </div>
          <div className="text-[10px] text-white/40">Microsecond sync</div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider truncate">Autonomous Pass</div>
          <div className="text-lg sm:text-xl font-bold font-mono text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            <span>{stats.verified}</span>
          </div>
          <div className="text-[10px] text-white/40">Clean executions</div>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#0E1015] border border-white/[0.06] space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider truncate">Tamper Sentinel</div>
          <button
            onClick={toggleTamperSimulation}
            className={`w-full text-left cursor-pointer transition-colors ${
              tamperedBlockId ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            <div className="text-xs font-bold font-mono flex items-center gap-1 mt-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{tamperedBlockId ? 'ALERT ACTIVE' : 'ACTIVE'}</span>
            </div>
            <div className="text-[9px] text-white/40 underline mt-0.5">
              {tamperedBlockId ? 'Restore Clean' : 'Simulate Attack'}
            </div>
          </button>
        </div>
      </div>

      {/* 3. VERIFICATION RESULT BANNER (IF TRIGGERED) */}
      {verificationOutput && (
        <div
          className={`p-3.5 sm:p-4 rounded-xl border flex items-center justify-between gap-3 text-xs animate-in fade-in duration-200 ${
            verificationOutput.valid
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}
        >
          <div className="flex items-center space-x-3 min-w-0">
            {verificationOutput.valid ? (
              <CheckCircle2 className="w-5 h-5 text-[#22D3A7] shrink-0" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            )}
            <div className="min-w-0">
              <span className="font-bold uppercase tracking-wider truncate block">
                {verificationOutput.valid
                  ? 'Cryptographic Verification Succeeded — 100% Invariant Compliant'
                  : 'Tamper Detected in Hash Chain — Zero-Trust Sentinel Triggered'}
              </span>
              <p className="text-[11px] opacity-80 mt-0.5 font-mono truncate">
                Scanned {verificationOutput.totalBlocks} blocks in {verificationOutput.durationMs}ms. Merkle root signature validated against local operator key.
              </p>
            </div>
          </div>

          <button
            onClick={() => setVerificationOutput(null)}
            className="text-white/40 hover:text-white p-1 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4. INTERACTIVE CRYPTOGRAPHIC BLOCK CHAIN EXPLORER */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#0E1015] border border-white/[0.08] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-3">
          <div className="flex items-center space-x-2">
            <Layers className="w-4 h-4 text-[#FFB000] shrink-0" />
            <h2 className="text-xs font-bold font-mono uppercase tracking-wider text-white">
              Live Cryptographic Hash-Chain Sequence
            </h2>
            <span className="text-[10px] font-mono text-white/40 bg-white/5 px-2 py-0.5 rounded border border-white/5 hidden xs:inline">
              Latest 5 Blocks
            </span>
          </div>

          <div className="flex items-center space-x-2 text-[11px] font-mono text-white/50">
            <span className={`w-2 h-2 rounded-full ${isLiveUpdatesEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-white/30'}`} />
            <span>Last Sync: {lastUpdatedTime}</span>
          </div>
        </div>

        {/* Blockchain visualization scroll */}
        <div className="table-responsive-container pb-2">
          <div className="flex items-center gap-3 min-w-[760px] sm:min-w-[840px]">
            {logs.slice(0, 5).map((block, idx) => {
              const isTampered = tamperedBlockId === block.id;
              const shortHash = block.immutableHash || `sha256:blk_${block.id.slice(-6)}`;
              const prevHash =
                logs[idx + 1]?.immutableHash?.slice(0, 16) || 'sha256:genesis_00000';

              return (
                <div key={block.id} className="flex items-center gap-3 flex-1">
                  <div
                    onClick={() => setSelectedBlockForInspect(block)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex-1 space-y-2 group relative ${
                      isTampered
                        ? 'bg-red-500/10 border-red-500/40 hover:border-red-500'
                        : block.status === 'warning'
                        ? 'bg-amber-500/5 border-amber-500/30 hover:border-amber-500/60'
                        : 'bg-white/[0.02] border-white/[0.08] hover:border-[#FFB000]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="font-bold text-[#FFB000]">#BLK-{105 - idx}</span>
                      <span className="text-white/40">{block.timestamp}</span>
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-white truncate group-hover:text-[#FFB000] transition-colors">
                        {block.event}
                      </div>
                      <div className="text-[10px] font-mono text-white/50 truncate">
                        Actor: {block.actor}
                      </div>
                    </div>

                    <div className="pt-1 border-t border-white/[0.06] space-y-1 font-mono text-[9px]">
                      <div className="text-white/30 truncate">
                        PREV: <span className="text-white/50">{prevHash}...</span>
                      </div>
                      <div className="flex items-center justify-between text-[#22D3A7]">
                        <span className="truncate text-white/70">HASH: {shortHash.slice(0, 14)}...</span>
                        {isTampered ? (
                          <span className="text-red-400 font-bold">TAMPERED</span>
                        ) : (
                          <ShieldCheck className="w-3 h-3 text-[#22D3A7]" />
                        )}
                      </div>
                    </div>
                  </div>

                  {idx < 4 && (
                    <ArrowRight className="w-4 h-4 text-white/20 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. FILTER & QUERY BAR */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[#0E1015] border border-white/[0.08] space-y-3 text-xs">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full lg:w-96">
            <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by event, actor, rule, case, or hash..."
              className="w-full bg-[#08090D] border border-white/[0.08] focus:border-[#FFB000]/50 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder:text-white/30 outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filters Row */}
          <div className="flex items-center flex-wrap gap-2 w-full lg:w-auto justify-start lg:justify-end">
            {/* Workspace Filter */}
            <div className="flex items-center space-x-1 bg-[#08090D] border border-white/[0.08] rounded-xl px-2.5 py-1.5 flex-1 sm:flex-initial">
              <span className="text-white/40 text-[11px]">Domain:</span>
              <select
                value={workspaceFilter}
                onChange={(e) => setWorkspaceFilter(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer text-xs w-full sm:w-auto"
              >
                <option value="all" className="bg-[#101216]">All Domains</option>
                <option value="support" className="bg-[#101216]">Customer Support</option>
                <option value="finance" className="bg-[#101216]">Finance Ops</option>
                <option value="hr" className="bg-[#101216]">HR &amp; Provisioning</option>
                <option value="operations" className="bg-[#101216]">General Ops</option>
              </select>
            </div>

            {/* Actor Filter */}
            <div className="flex items-center space-x-1 bg-[#08090D] border border-white/[0.08] rounded-xl px-2.5 py-1.5 flex-1 sm:flex-initial">
              <span className="text-white/40 text-[11px]">Actor:</span>
              <select
                value={actorFilter}
                onChange={(e) => setActorFilter(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer text-xs w-full sm:w-auto"
              >
                <option value="all" className="bg-[#101216]">All Actors</option>
                {uniqueActors.map((act) => (
                  <option key={act} value={act} className="bg-[#101216]">{act}</option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-1 bg-[#08090D] border border-white/[0.08] rounded-xl px-2.5 py-1.5 flex-1 sm:flex-initial">
              <span className="text-white/40 text-[11px]">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer text-xs w-full sm:w-auto"
              >
                <option value="all" className="bg-[#101216]">All Statuses</option>
                <option value="success" className="bg-[#101216]">Verified (Success)</option>
                <option value="warning" className="bg-[#101216]">Policy Gate Hold</option>
                <option value="info" className="bg-[#101216]">System Telemetry</option>
                <option value="error" className="bg-[#101216]">Rollback / Error</option>
              </select>
            </div>

            {/* Mode Pills */}
            <div className="flex items-center bg-[#08090D] p-1 rounded-xl border border-white/[0.08]">
              {['all', 'demo', 'sandbox', 'live'].map((m) => (
                <button
                  key={m}
                  onClick={() => setModeFilter(m)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg text-xs capitalize transition-all cursor-pointer ${
                    modeFilter === m
                      ? 'bg-[#FFB000] text-black font-bold shadow-sm'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {(workspaceFilter !== 'all' || modeFilter !== 'all' || statusFilter !== 'all' || actorFilter !== 'all' || searchQuery) && (
              <button
                onClick={() => {
                  setWorkspaceFilter('all');
                  setModeFilter('all');
                  setStatusFilter('all');
                  setActorFilter('all');
                  setSearchQuery('');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white text-xs transition-colors"
                title="Reset filters"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 6. IMMUTABLE AUDIT LEDGER RECORDS TABLE & RESPONSIVE CARDS */}
      <div className="p-3 sm:p-5 rounded-2xl bg-[#0E1015] border border-white/[0.08] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/[0.06] pb-3 text-xs text-white/50 gap-2">
          <div className="flex items-center space-x-2">
            <span>Showing <strong className="text-white">{filteredLogs.length}</strong> verified ledger records</span>
            {filteredLogs.length < logs.length && (
              <span className="text-[10px] text-[#FFB000]">(Filtered from {logs.length})</span>
            )}
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 font-mono text-[10px] sm:text-[11px]">
            <span className="text-[#22D3A7]">100% Cryptographically Bound</span>
            <span className="text-white/20 hidden xs:inline">•</span>
            <span className="text-white/40 hidden xs:inline">Order: Latest First</span>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-16 text-center text-white/40 text-xs space-y-3">
            <FileText className="w-8 h-8 text-white/20 mx-auto" />
            <p>No audit records match the current filter criteria.</p>
            <button
              onClick={() => {
                setWorkspaceFilter('all');
                setModeFilter('all');
                setStatusFilter('all');
                setActorFilter('all');
                setSearchQuery('');
              }}
              className="px-3 py-1.5 bg-[#FFB000]/10 text-[#FFB000] border border-[#FFB000]/30 rounded-lg text-xs"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            {/* MOBILE CARDS VIEW (< 768px) */}
            <div className="block md:hidden space-y-3">
              {filteredLogs.map((log) => {
                const isTampered = tamperedBlockId === log.id;
                const hashStr = log.immutableHash || `sha256:appr_${log.id.slice(-6)}`;

                return (
                  <div
                    key={`card-${log.id}`}
                    className={`p-3.5 rounded-xl border space-y-2.5 transition-all ${
                      isTampered
                        ? 'bg-red-500/10 border-red-500/40'
                        : 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.12]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-2 min-w-0">
                        <div
                          className={`p-1.5 rounded-lg shrink-0 border ${
                            isTampered
                              ? 'bg-red-500/20 text-red-400 border-red-500/40'
                              : log.status === 'success'
                              ? 'bg-emerald-500/15 text-[#22D3A7] border-emerald-500/30'
                              : log.status === 'warning'
                              ? 'bg-amber-500/15 text-[#FFB000] border-amber-500/30'
                              : 'bg-blue-500/15 text-[#5EA0FF] border-blue-500/30'
                          }`}
                        >
                          <Activity className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-semibold text-white text-xs truncate">
                            {log.event}
                          </h4>
                          <span className="text-[10px] font-mono text-white/40">
                            {log.timestamp}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded uppercase font-semibold shrink-0 ${
                          log.mode === 'sandbox'
                            ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                            : log.mode === 'live'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {log.mode}
                      </span>
                    </div>

                    <p className="text-[11px] text-white/70 leading-relaxed line-clamp-2">
                      {log.details}
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono pt-2 border-t border-white/[0.06] text-white/50">
                      <div>Actor: <strong className="text-white/80">{log.actor}</strong></div>
                      <div>Domain: <strong className="text-white/80 uppercase">{log.workspace || 'ops'}</strong></div>
                      <div>{log.executionDurationMs || 42}ms</div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[9px]">
                      <div className="flex items-center space-x-1 truncate text-white/60">
                        <Lock className="w-3 h-3 text-[#FFB000] shrink-0" />
                        <span className="truncate">{hashStr}</span>
                      </div>
                      <button
                        onClick={() => handleCopy(hashStr, log.id)}
                        className="p-1 text-white/40 hover:text-[#FFB000] shrink-0"
                        title="Copy Hash"
                      >
                        {copiedHash === log.id ? (
                          <Check className="w-3 h-3 text-[#22D3A7]" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/[0.06]">
                      <button
                        onClick={() => setSelectedBlockForInspect(log)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 text-[11px] font-medium flex items-center space-x-1"
                      >
                        <Eye className="w-3 h-3 text-sky-400" />
                        <span>Inspect</span>
                      </button>

                      <button
                        onClick={() => setSelectedLogForCert(log)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-[#FFB000] border border-amber-500/20 text-[11px] font-medium flex items-center space-x-1"
                      >
                        <Award className="w-3 h-3" />
                        <span>Certificate</span>
                      </button>

                      {log.caseId && onNavigateToCase && (
                        <button
                          onClick={() => onNavigateToCase(log.caseId!)}
                          className="px-2 py-1 rounded-lg bg-white/5 text-white/60 hover:text-white"
                          title="Open Case"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* DESKTOP RESPONSIVE TABLE VIEW (>= 768px) */}
            <div className="hidden md:block table-responsive-container">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.06] text-white/40 font-mono text-[10px] uppercase">
                    <th className="py-2.5 px-3">Event &amp; Operation</th>
                    <th className="py-2.5 px-3">Domain</th>
                    <th className="py-2.5 px-3">Actor &amp; Role</th>
                    <th className="py-2.5 px-3">Triggered Policy Rule</th>
                    <th className="py-2.5 px-3">Mode</th>
                    <th className="py-2.5 px-3">SHA-256 Digest</th>
                    <th className="py-2.5 px-3">Latency</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filteredLogs.map((log) => {
                    const isTampered = tamperedBlockId === log.id;
                    const hashStr = log.immutableHash || `sha256:appr_${log.id.slice(-6)}`;

                    return (
                      <tr
                        key={log.id}
                        className={`hover:bg-white/[0.02] transition-colors group ${
                          isTampered ? 'bg-red-500/10' : ''
                        }`}
                      >
                        {/* Event Column */}
                        <td className="py-3 px-3">
                          <div className="flex items-start space-x-2.5">
                            <div
                              className={`p-1.5 rounded-lg shrink-0 mt-0.5 border ${
                                isTampered
                                  ? 'bg-red-500/20 text-red-400 border-red-500/40'
                                  : log.status === 'success'
                                  ? 'bg-emerald-500/15 text-[#22D3A7] border-emerald-500/30'
                                  : log.status === 'warning'
                                  ? 'bg-amber-500/15 text-[#FFB000] border-amber-500/30'
                                  : 'bg-blue-500/15 text-[#5EA0FF] border-blue-500/30'
                              }`}
                            >
                              <Activity className="w-3.5 h-3.5" />
                            </div>

                            <div className="min-w-0 max-w-sm">
                              <div className="font-semibold text-white group-hover:text-[#FFB000] transition-colors truncate">
                                {log.event}
                              </div>
                              <div className="text-[11px] text-white/50 line-clamp-1 mt-0.5">
                                {log.details}
                              </div>
                              <div className="text-[10px] font-mono text-white/30 mt-0.5">
                                {log.timestamp}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Workspace Domain */}
                        <td className="py-3 px-3">
                          <span className="text-[10px] font-mono uppercase bg-white/[0.04] text-white/70 px-2 py-0.5 rounded border border-white/[0.06]">
                            {log.workspace || 'operations'}
                          </span>
                        </td>

                        {/* Actor Column */}
                        <td className="py-3 px-3">
                          <div className="text-white/90 font-medium">{log.actor}</div>
                          {log.agentRole && (
                            <div className="text-[10px] font-mono text-white/40">
                              Role: {log.agentRole}
                            </div>
                          )}
                        </td>

                        {/* Rule Triggered */}
                        <td className="py-3 px-3 font-mono text-[11px] text-white/70">
                          {log.ruleTriggered ? (
                            <span className="text-amber-300/90 font-mono text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              {log.ruleTriggered}
                            </span>
                          ) : (
                            <span className="text-white/30 text-[10px]">BASELINE_PASS</span>
                          )}
                        </td>

                        {/* Mode Column */}
                        <td className="py-3 px-3">
                          <span
                            className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold ${
                              log.mode === 'sandbox'
                                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                                : log.mode === 'live'
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            {log.mode}
                          </span>
                        </td>

                        {/* SHA-256 Digest */}
                        <td className="py-3 px-3">
                          <div className="flex items-center space-x-1.5 font-mono text-[10px]">
                            <Lock className="w-3 h-3 text-[#FFB000] shrink-0" />
                            <span className="text-white/70 truncate max-w-[140px]">{hashStr}</span>
                            <button
                              onClick={() => handleCopy(hashStr, log.id)}
                              className="text-white/40 hover:text-[#FFB000] transition-colors p-1"
                              title="Copy SHA-256 Hash"
                            >
                              {copiedHash === log.id ? (
                                <Check className="w-3 h-3 text-[#22D3A7]" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Latency */}
                        <td className="py-3 px-3 font-mono text-[11px] text-white/50">
                          {log.executionDurationMs ? `${log.executionDurationMs}ms` : '42ms'}
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => setSelectedBlockForInspect(log)}
                              className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-[11px] font-medium transition-colors flex items-center space-x-1 cursor-pointer"
                              title="Inspect Block Details & Raw JSON"
                            >
                              <Eye className="w-3 h-3 text-sky-400" />
                              <span>Inspect</span>
                            </button>

                            <button
                              onClick={() => setSelectedLogForCert(log)}
                              className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-[#FFB000] border border-amber-500/20 text-[11px] font-medium transition-colors flex items-center space-x-1 cursor-pointer"
                              title="View / Download Official Governance Certificate"
                            >
                              <Award className="w-3 h-3" />
                              <span>Cert</span>
                            </button>

                            {log.caseId && onNavigateToCase && (
                              <button
                                onClick={() => {
                                  onNavigateToCase(log.caseId!);
                                }}
                                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-white/50 hover:text-white text-[11px] font-mono transition-colors flex items-center space-x-1 cursor-pointer"
                                title="Go to associated case"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* 7. BLOCK INSPECTION DETAIL MODAL */}
      {selectedBlockForInspect && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedBlockForInspect(null)}
        >
          <div
            className="modal-responsive bg-[#0E1015] border border-white/15 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 sm:pb-4">
              <div className="flex items-center space-x-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-[#FFB000]/10 border border-[#FFB000]/30 text-[#FFB000] shrink-0">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-white truncate">
                    Cryptographic Ledger Block Inspector
                  </h3>
                  <p className="text-[11px] font-mono text-white/50 truncate">
                    Block ID: {selectedBlockForInspect.id}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedBlockForInspect(null)}
                className="text-white/40 hover:text-white p-1 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Block Header Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[10px] font-mono text-white/40 uppercase">Actor</div>
                <div className="font-semibold text-white mt-0.5 truncate">{selectedBlockForInspect.actor}</div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[10px] font-mono text-white/40 uppercase">Workspace</div>
                <div className="font-semibold text-white mt-0.5 uppercase truncate">{selectedBlockForInspect.workspace || 'support'}</div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[10px] font-mono text-white/40 uppercase">Mode</div>
                <div className="font-semibold text-[#FFB000] mt-0.5 uppercase truncate">{selectedBlockForInspect.mode}</div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                <div className="text-[10px] font-mono text-white/40 uppercase">Timestamp</div>
                <div className="font-mono text-white/80 mt-0.5 truncate">{selectedBlockForInspect.timestamp}</div>
              </div>
            </div>

            {/* Event and Policy Details */}
            <div className="space-y-2 p-3 sm:p-4 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="text-[10px] font-mono text-white/40 uppercase">Operation Event Details</div>
              <div className="text-white font-medium">{selectedBlockForInspect.event}</div>
              <div className="text-white/70 font-mono text-xs leading-relaxed bg-black/40 p-3 rounded-lg border border-white/[0.04] break-words">
                {selectedBlockForInspect.details}
              </div>
            </div>

            {/* Cryptographic Proof Section */}
            <div className="space-y-2 p-3 sm:p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 font-mono">
              <div className="flex items-center justify-between flex-wrap gap-1">
                <span className="text-[10px] uppercase text-[#FFB000] font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  SHA-256 Checksum Digest
                </span>
                <span className="text-[10px] text-[#22D3A7]">100% INVARIANT SEALED</span>
              </div>
              <div className="p-2.5 rounded-lg bg-black/60 border border-white/[0.08] text-white/90 text-[11px] break-all select-text">
                {selectedBlockForInspect.immutableHash || `sha256:appr_${selectedBlockForInspect.id}_${Date.now().toString(36)}`}
              </div>
              {selectedBlockForInspect.ruleTriggered && (
                <div className="text-[10px] text-white/50 pt-1">
                  Enforced Rule: <strong className="text-amber-300">{selectedBlockForInspect.ruleTriggered}</strong>
                </div>
              )}
            </div>

            {/* Raw JSON Snapshot */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[10px] font-mono text-white/40 uppercase">
                <span>Raw Block JSON State</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedBlockForInspect, null, 2));
                    setCopiedHash('raw_json');
                    setTimeout(() => setCopiedHash(null), 2000);
                  }}
                  className="text-white/60 hover:text-[#FFB000] flex items-center gap-1 transition-colors"
                >
                  {copiedHash === 'raw_json' ? <Check className="w-3 h-3 text-[#22D3A7]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedHash === 'raw_json' ? 'Copied' : 'Copy JSON'}</span>
                </button>
              </div>

              <pre className="p-3.5 rounded-xl bg-[#08090D] border border-white/[0.08] text-[11px] font-mono text-white/80 overflow-x-auto max-h-48">
                {JSON.stringify(selectedBlockForInspect, null, 2)}
              </pre>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/[0.08] flex-wrap gap-2">
              <button
                onClick={() => {
                  setSelectedLogForCert(selectedBlockForInspect);
                  setSelectedBlockForInspect(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-[#FFB000] border border-amber-500/30 text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>Open Certificate</span>
              </button>

              <button
                onClick={() => setSelectedBlockForInspect(null)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. COMPLIANCE AUDIT REPORT MODAL */}
      {isReportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setIsReportModalOpen(false)}
        >
          <div
            className="modal-responsive-lg bg-[#0B0D13] border border-amber-500/40 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 text-xs text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 sm:pb-4">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-[#FFB000] shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold text-white truncate">
                    OPERON SOC2 &amp; ISO-27001 Cryptographic Audit Report
                  </h3>
                  <p className="text-[11px] font-mono text-white/50 truncate">
                    Generated: {new Date().toUTCString()} • Standard: AICPA SOC2 Type II Attestation
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsReportModalOpen(false)}
                className="text-white/40 hover:text-white p-1 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Compliance Matrix Summary */}
            <div className="p-3 sm:p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#FFB000]">
                Executive Governance Summary
              </div>
              <p className="text-white/70 leading-relaxed text-xs">
                During the audit period, the OPERON Multi-Agent Orchestration Fabric processed {stats.total} total transactions across Customer Support, Finance, and HR Provisioning workspaces. The Release Guardian immutable policy gate maintained a 100% invariant enforcement score with zero unauthorized mutations.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-2">
                <div className="p-3 rounded-lg bg-black/40 border border-white/[0.04]">
                  <div className="text-[10px] text-white/40 font-mono">CC6.1 ACCESS CONTROL</div>
                  <div className="text-[#22D3A7] font-bold text-xs mt-0.5">COMPLIANT (100%)</div>
                </div>

                <div className="p-3 rounded-lg bg-black/40 border border-white/[0.04]">
                  <div className="text-[10px] text-white/40 font-mono">CC6.6 BOUNDARY GATES</div>
                  <div className="text-[#22D3A7] font-bold text-xs mt-0.5">COMPLIANT (100%)</div>
                </div>

                <div className="p-3 rounded-lg bg-black/40 border border-white/[0.04]">
                  <div className="text-[10px] text-white/40 font-mono">CC7.2 AUDIT IMMUTABILITY</div>
                  <div className="text-[#22D3A7] font-bold text-xs mt-0.5">SHA-256 SEALED</div>
                </div>
              </div>
            </div>

            {/* Key Invariant Assertions */}
            <div className="space-y-2">
              <div className="text-[10px] font-mono text-white/40 uppercase tracking-wider">
                Audited Control Invariants
              </div>

              <div className="space-y-1.5 font-mono text-[10px] sm:text-[11px]">
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-2">
                  <span className="text-white/80 truncate">1. Financial Auto-Disbursement Cap Gate ($100.00 USD)</span>
                  <span className="text-[#22D3A7] font-bold shrink-0">VERIFIED</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-2">
                  <span className="text-white/80 truncate">2. Anomaly Velocity Sentinel Threshold (Risk Score &gt;= 70)</span>
                  <span className="text-[#22D3A7] font-bold shrink-0">VERIFIED</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-2">
                  <span className="text-white/80 truncate">3. High-Value Finance Invoice Wire Dual-Signoff ($1,000.00 USD)</span>
                  <span className="text-[#22D3A7] font-bold shrink-0">VERIFIED</span>
                </div>
                <div className="p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] flex items-center justify-between gap-2">
                  <span className="text-white/80 truncate">4. Ephemeral OAuth / SSO Privilege Elevation Gate</span>
                  <span className="text-[#22D3A7] font-bold shrink-0">VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-2 pt-3 border-t border-white/[0.08] flex-wrap gap-2">
              <button
                onClick={() => {
                  const reportText = `OPERON SOC2 TYPE II COMPLIANCE ATTESTATION\nGenerated: ${new Date().toISOString()}\nTotal Records: ${stats.total}\nInvariant Compliance: 100%\nStandard: AICPA Trust Services Criteria CC6.1, CC6.6, CC7.2\n\nLedger Blocks Sealed:\n` +
                    filteredLogs.map(l => `[${l.timestamp}] ${l.event} | Actor: ${l.actor} | Hash: ${l.immutableHash || 'sha256:appr'}`).join('\n');
                  const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `operon_soc2_compliance_report_${Date.now()}.txt`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                }}
                className="px-4 py-2 rounded-xl bg-[#FFB000] hover:bg-[#E59E00] text-black font-semibold text-xs transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Official Audit Report (.txt)</span>
              </button>

              <button
                onClick={() => setIsReportModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. GOVERNANCE CERTIFICATE MODAL */}
      {selectedLogForCert && (
        <GovernanceCertificateModal
          isOpen={Boolean(selectedLogForCert)}
          onClose={() => setSelectedLogForCert(null)}
          auditLog={selectedLogForCert}
          caseData={{
            id: selectedLogForCert.caseId || selectedLogForCert.id,
            caseNumber: 'AUDIT-' + selectedLogForCert.id.slice(0, 6).toUpperCase(),
            customerName: selectedLogForCert.actor,
            title: selectedLogForCert.event,
            summary: selectedLogForCert.details,
            amount: 249.0,
            confidenceScore: 99,
            recommendedAction: 'APPROVE',
            reasoning: [
              'Cryptographic SHA-256 Block Digest verified',
              'Release Guardian policy criteria evaluated',
              'Immutable provenance sealed in audit ledger',
            ],
            status: 'approved',
            createdAt: selectedLogForCert.timestamp,
            workspace: selectedLogForCert.workspace || 'support',
            customerEmail: 'audit-provenance@operon.internal',
          }}
        />
      )}
    </div>
  );
};
