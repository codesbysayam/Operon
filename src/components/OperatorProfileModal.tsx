import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  KeyRound,
  Lock,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Download,
  Fingerprint,
  Radio,
  FileCheck2,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { WorkspaceType, ExecutionMode } from '../types';

interface OperatorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeWorkspace: WorkspaceType;
  setActiveWorkspace: (ws: WorkspaceType) => void;
  executionMode: ExecutionMode;
  setExecutionMode: (mode: ExecutionMode) => void;
}

export const OperatorProfileModal: React.FC<OperatorProfileModalProps> = ({
  isOpen,
  onClose,
  activeWorkspace,
  setActiveWorkspace,
  executionMode,
  setExecutionMode,
}) => {
  const [emergencyLockdownActive, setEmergencyLockdownActive] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen) return null;

  const handleExportDossier = () => {
    const operatorDossier = {
      operator: {
        name: 'Sayam Mukherjee',
        role: 'Operations Lead & Release Guardian Authority',
        id: 'OPR-OPERATOR-9482-SM',
        tier: 'Tier-3 Sovereign Sign-off',
        activeWorkspace,
        executionMode,
      },
      credentials: {
        authenticatorType: 'FIDO2 WebAuthn Hardware Security Token',
        hardwareSerial: 'YubiKey-5C-NFC-9482-1082-OPERON',
        keyAlgorithm: 'ECDSA P-256 with SHA-256',
        sessionStatus: 'ACTIVE_VERIFIED',
        lastAttestation: new Date().toISOString(),
      },
      governanceBoundaries: {
        autoRefundCapUSD: 100.0,
        highValueInvoiceGateUSD: 1000.0,
        elevatedPrivilegeGate: 'STRICT_HUMAN_MANDATORY',
        emergencyLockdown: emergencyLockdownActive ? 'ENGAGED' : 'DISENGAGED',
        immutableAuditSeal: 'HMAC_SHA256_ACTIVE',
      },
      exportedAt: new Date().toISOString(),
    };

    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(JSON.stringify(operatorDossier, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `operon-operator-credential-sayam.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div
      id="operator-profile-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md select-none font-sans"
      onClick={onClose}
    >
      <div
        id="operator-profile-modal-container"
        className="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto bg-[#0E1015] border border-white/[0.12] rounded-2xl shadow-2xl p-4 sm:p-6 space-y-5 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFB000] text-[#090A0C] font-bold text-base shadow-[0_2px_12px_rgba(255,176,0,0.35)]">
                SM
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#22D3A7] ring-2 ring-[#0E1015]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-white">Sayam Mukherjee</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#22D3A7]/15 text-[#22D3A7] border border-[#22D3A7]/30 font-semibold">
                  VERIFIED OPERATOR
                </span>
              </div>
              <p className="text-xs text-white/50">Lead Operations Officer &amp; Release Guardian Authority</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="Close Profile Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cryptographic Key Hardware Dossier */}
        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#FFB000]" />
              HARDWARE SECURITY MODULE (HSM) CREDENTIALS
            </span>
            <span className="text-[10px] font-mono text-[#22D3A7] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              WebAuthn FIDO2 Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 font-mono text-[11px]">
            <div className="bg-black/30 p-2.5 rounded-lg border border-white/[0.04]">
              <span className="text-white/40 block text-[9px] uppercase">Token Serial</span>
              <span className="text-white font-semibold">YubiKey-5C-NFC-9482</span>
            </div>
            <div className="bg-black/30 p-2.5 rounded-lg border border-white/[0.04]">
              <span className="text-white/40 block text-[9px] uppercase">Governance Tier</span>
              <span className="text-[#FFB000] font-semibold">Tier-3 Sovereign</span>
            </div>
            <div className="bg-black/30 p-2.5 rounded-lg border border-white/[0.04]">
              <span className="text-white/40 block text-[9px] uppercase">Key Algorithm</span>
              <span className="text-white font-semibold">ECDSA P-256 (SHA-256)</span>
            </div>
            <div className="bg-black/30 p-2.5 rounded-lg border border-white/[0.04]">
              <span className="text-white/40 block text-[9px] uppercase">Session Provenance</span>
              <span className="text-[#22D3A7] font-semibold">Immutable Digest Sealed</span>
            </div>
          </div>
        </div>

        {/* Quick Workspace Selection */}
        <div className="space-y-2 text-xs">
          <label className="text-[10px] font-mono font-semibold uppercase tracking-wider text-white/50 block">
            Switch Active Operating Domain
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['support', 'finance', 'hr', 'operations'] as WorkspaceType[]).map((ws) => (
              <button
                key={ws}
                type="button"
                onClick={() => setActiveWorkspace(ws)}
                className={`py-2 px-2.5 rounded-xl font-semibold text-xs capitalize transition-all border cursor-pointer ${
                  activeWorkspace === ws
                    ? 'bg-[#FFB000] text-[#08090D] border-amber-300 shadow-sm'
                    : 'bg-white/[0.04] text-white/70 border-white/[0.08] hover:text-white hover:bg-white/[0.08]'
                }`}
              >
                {ws}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Execution Tier Selection */}
        <div className="space-y-2 text-xs">
          <label className="text-[10px] font-mono font-semibold uppercase tracking-wider text-white/50 block">
            Execution Environment Tier
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setExecutionMode('demo')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                executionMode === 'demo'
                  ? 'bg-amber-500/15 border-[#FFB000] text-amber-300'
                  : 'bg-white/[0.02] border-white/[0.06] text-white/60 hover:text-white'
              }`}
            >
              <div className="font-bold text-xs">DEMO</div>
              <div className="text-[10px] text-white/40 mt-0.5">Simulated, zero side-effects</div>
            </button>

            <button
              onClick={() => setExecutionMode('sandbox')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                executionMode === 'sandbox'
                  ? 'bg-sky-500/15 border-sky-400 text-sky-300'
                  : 'bg-white/[0.02] border-white/[0.06] text-white/60 hover:text-white'
              }`}
            >
              <div className="font-bold text-xs">SANDBOX</div>
              <div className="text-[10px] text-white/40 mt-0.5">Test APIs &amp; mock ledgers</div>
            </button>

            <button
              onClick={() => setExecutionMode('live')}
              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                executionMode === 'live'
                  ? 'bg-emerald-500/15 border-emerald-400 text-emerald-300'
                  : 'bg-white/[0.02] border-white/[0.06] text-white/60 hover:text-white'
              }`}
            >
              <div className="font-bold text-xs">LIVE</div>
              <div className="text-[10px] text-white/40 mt-0.5">Production release gate</div>
            </button>
          </div>
        </div>

        {/* Emergency System Control */}
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span className="font-bold text-rose-300">Global Safety Invariant Lockdown</span>
            </div>
            <button
              onClick={() => setEmergencyLockdownActive((prev) => !prev)}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                emergencyLockdownActive
                  ? 'bg-rose-500 text-white shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                  : 'bg-white/10 hover:bg-white/15 text-white/80'
              }`}
            >
              {emergencyLockdownActive ? 'LOCKDOWN ENGAGED' : 'ENGAGE LOCKDOWN'}
            </button>
          </div>
          <p className="text-[11px] text-white/60 leading-relaxed">
            {emergencyLockdownActive
              ? 'EMERGENCY SHIELD ACTIVE: All 8 autonomous agents paused from external mutations. Human explicit co-sign required on every event.'
              : 'Standby: In the event of velocity anomalies, click to halt all agent transactions and route all queue items to human review.'}
          </p>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-xs">
          <button
            onClick={handleExportDossier}
            className="btn-secondary h-9 px-3.5 text-xs flex items-center gap-1.5 cursor-pointer text-white/80 hover:text-white"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloadSuccess ? 'Downloaded!' : 'Export Governance Dossier'}</span>
          </button>

          <button
            onClick={onClose}
            className="btn-primary h-9 px-4 text-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
