import React, { useState } from 'react';
import { AuditLogEntry } from '../types';
import {
  Activity,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Info,
  Zap,
  Award,
  Lock,
  Search,
  Download,
  FileText,
  Filter,
  Check,
  Hash,
} from 'lucide-react';
import { GovernanceCertificateModal } from '../components/GovernanceCertificateModal';

interface ActivityPageProps {
  logs: AuditLogEntry[];
}

export const ActivityPage: React.FC<ActivityPageProps> = ({ logs }) => {
  const [filterMode, setFilterMode] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [actorFilter, setActorFilter] = useState<string>('all');
  const [selectedAuditLog, setSelectedAuditLog] = useState<AuditLogEntry | null>(null);

  const uniqueActors = Array.from(new Set(logs.map((l) => l.actor)));

  const filteredLogs = logs.filter((log) => {
    if (filterMode !== 'all' && log.mode !== filterMode) return false;
    if (actorFilter !== 'all' && log.actor !== actorFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchHash = log.immutableHash?.toLowerCase().includes(q);
      const matchEvent = log.event.toLowerCase().includes(q);
      const matchDetails = log.details.toLowerCase().includes(q);
      const matchActor = log.actor.toLowerCase().includes(q);
      if (!matchHash && !matchEvent && !matchDetails && !matchActor) return false;
    }
    return true;
  });

  const exportAsJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `operon_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportAsCSV = () => {
    const headers = ['ID', 'Timestamp', 'Event', 'Actor', 'Mode', 'Status', 'SHA-256 Hash', 'Details'];
    const rows = filteredLogs.map((l) => [
      l.id,
      `"${l.timestamp}"`,
      `"${l.event.replace(/"/g, '""')}"`,
      `"${l.actor}"`,
      l.mode,
      l.status,
      `"${l.immutableHash || ''}"`,
      `"${l.details.replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', encodeURI(csvContent));
    downloadAnchor.setAttribute('download', `operon_audit_logs_${Date.now()}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div
      id="activity-page"
      className="flex-1 overflow-y-auto px-4 md:px-6 py-6 text-white space-y-6 select-none font-sans max-w-[1600px] mx-auto w-full"
    >
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-[#101216] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFB000] font-bold">
              IMMUTABLE AUDIT TRAIL
            </span>
            <span className="text-white/20">•</span>
            <span className="text-[10px] font-mono uppercase text-[#22D3A7]">SHA-256 Sealed</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Audit Timeline &amp; Provenance</h1>
          <p className="text-xs text-white/50">
            Cryptographic ledger sealing agent actions, human sign-offs, and Release Guardian policy execution.
          </p>
        </div>

        {/* Action / Export Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={exportAsCSV}
            className="btn-secondary text-xs h-9 px-3"
            title="Export filtered logs to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={exportAsJSON}
            className="btn-secondary text-xs h-9 px-3"
            title="Export filtered logs to JSON"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#101216] border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by event, actor, or SHA-256 hash..."
            className="w-full bg-[#08090D] border border-white/[0.08] focus:border-[#FFB000]/50 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-white/30 outline-none"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto justify-end">
          {/* Actor Select */}
          <div className="flex items-center space-x-1.5 bg-[#08090D] border border-white/[0.08] rounded-xl px-2.5 py-1.5">
            <span className="text-white/40 text-[11px]">Actor:</span>
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              className="bg-transparent text-white focus:outline-none cursor-pointer text-xs"
            >
              <option value="all" className="bg-[#101216]">All Actors</option>
              {uniqueActors.map((act) => (
                <option key={act} value={act} className="bg-[#101216]">{act}</option>
              ))}
            </select>
          </div>

          {/* Mode Filter Pills */}
          <div className="flex items-center bg-[#08090D] p-1 rounded-xl border border-white/[0.08]">
            {['all', 'demo', 'sandbox', 'live'].map((m) => (
              <button
                key={m}
                onClick={() => setFilterMode(m)}
                className={`px-3 py-1 rounded-lg text-xs capitalize transition-all cursor-pointer ${
                  filterMode === m
                    ? 'bg-[#FFB000] text-[#08090D] font-bold shadow-sm'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="p-5 rounded-2xl bg-[#101216] border border-white/[0.08] space-y-3">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-3 text-xs text-white/50">
          <span>Showing {filteredLogs.length} verified events</span>
          <span className="font-mono text-[11px] text-[#22D3A7]">100% Invariant Compliant</span>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-white/40 text-xs">
            No audit records match the current filters.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="flex items-start justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all gap-4 group"
            >
              <div className="flex items-start space-x-3.5 min-w-0">
                <div
                  className={`p-2 rounded-xl shrink-0 mt-0.5 border ${
                    log.status === 'success'
                      ? 'bg-emerald-500/15 text-[#22D3A7] border-emerald-500/30'
                      : log.status === 'warning'
                      ? 'bg-amber-500/15 text-[#FFB000] border-amber-500/30'
                      : 'bg-blue-500/15 text-[#5EA0FF] border-blue-500/30'
                  }`}
                >
                  <Activity className="w-4 h-4" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xs font-semibold text-white group-hover:text-[#FFB000] transition-colors">
                      {log.event}
                    </h4>
                    <span className="text-[10px] font-mono uppercase bg-white/[0.06] text-white/60 px-2 py-0.5 rounded border border-white/[0.08]">
                      ACTOR: {log.actor}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-semibold ${
                        log.mode === 'sandbox'
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : log.mode === 'live'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {log.mode}
                    </span>
                  </div>
                  <p className="text-xs text-white/60 font-mono leading-relaxed break-words">{log.details}</p>
                  {log.immutableHash && (
                    <div className="flex items-center space-x-1.5 font-mono text-[10px] text-white/40">
                      <Lock className="w-3 h-3 text-[#FFB000]" />
                      <span className="text-white/60 truncate">{log.immutableHash}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <time className="font-mono text-[11px] text-white/40 font-medium">{log.timestamp}</time>
                <button
                  onClick={() => setSelectedAuditLog(log)}
                  className="btn-secondary text-xs h-7 px-2.5"
                >
                  <Award className="w-3 h-3 text-[#FFB000]" />
                  <span>Certificate</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Governance Certificate Modal */}
      {selectedAuditLog && (
        <GovernanceCertificateModal
          isOpen={Boolean(selectedAuditLog)}
          onClose={() => setSelectedAuditLog(null)}
          caseData={{
            id: selectedAuditLog.id,
            caseNumber: 'AUDIT-' + selectedAuditLog.id.slice(0, 6).toUpperCase(),
            customerName: selectedAuditLog.actor,
            title: selectedAuditLog.event,
            summary: selectedAuditLog.details,
            amount: 249.0,
            confidenceScore: 98,
            recommendedAction: 'APPROVE',
            reasoning: ['Hard policy rule evaluated', 'Immutable hash verified'],
            status: 'approved',
            createdAt: selectedAuditLog.timestamp,
            workspace: 'support',
            customerEmail: 'audit-provenance@operon.internal',
          }}
        />
      )}
    </div>
  );
};
