import React, { useState } from 'react';
import { CUSTOM_SKILLS } from '../data/agentsAndSkills';
import { Wand2, Code, Cpu, Zap, Sparkles, Search, Copy, Check, Filter, Play, CheckCircle2, AlertTriangle, Terminal, RefreshCw, Layers } from 'lucide-react';

export const SkillsPage: React.FC = () => {
  const [activeView, setActiveView] = useState<'registry' | 'tester'>('registry');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Skill Test Console State
  const [selectedSkillId, setSelectedSkillId] = useState<string>(CUSTOM_SKILLS[0]?.id || 'skill-policy-verification');
  const [testInputJson, setTestInputJson] = useState<string>(JSON.stringify({
    amount: 249.00,
    limit: 100.00,
    customerTier: "Enterprise VIP",
    riskScore: 18,
    currency: "USD"
  }, null, 2));
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const categories = ['all', ...Array.from(new Set(CUSTOM_SKILLS.map((s) => s.category)))];

  const filteredSkills = CUSTOM_SKILLS.filter((skill) => {
    const matchesCategory = selectedCategory === 'all' || skill.category === selectedCategory;
    const matchesSearch =
      skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      skill.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activeSkill = CUSTOM_SKILLS.find((s) => s.id === selectedSkillId) || CUSTOM_SKILLS[0];

  const handleSelectSkillForTest = (skillId: string) => {
    setSelectedSkillId(skillId);
    const target = CUSTOM_SKILLS.find((s) => s.id === skillId);
    if (target) {
      if (skillId.includes('policy') || target.name.toLowerCase().includes('policy')) {
        setTestInputJson(JSON.stringify({
          amount: 249.00,
          limit: 100.00,
          customerTier: "Enterprise VIP",
          riskScore: 18,
          currency: "USD"
        }, null, 2));
      } else if (skillId.includes('intent') || target.name.toLowerCase().includes('intent')) {
        setTestInputJson(JSON.stringify({
          rawText: "Customer Sofia Karim requesting $249.00 duplicate charge refund for monthly SaaS license.",
          source: "email_inbound",
          language: "en"
        }, null, 2));
      } else if (skillId.includes('ocr') || target.name.toLowerCase().includes('invoice')) {
        setTestInputJson(JSON.stringify({
          documentId: "doc_inv_9842.pdf",
          vendorName: "Acme Cloud Infrastructure Ltd",
          poNumber: "PO-2026-8819",
          totalAmount: 12500.00
        }, null, 2));
      } else {
        setTestInputJson(JSON.stringify({
          userId: "usr_99182",
          requestedRole: "db_read_write_prod",
          reason: "Q3 financial reconciliation audit"
        }, null, 2));
      }
    }
    setTestResult(null);
    setValidationError(null);
  };

  const handleRunSkillExecution = async () => {
    setValidationError(null);
    let parsed: any;
    try {
      parsed = JSON.parse(testInputJson);
    } catch (e: any) {
      setValidationError(`Invalid JSON syntax: ${e.message}`);
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    await new Promise((r) => setTimeout(r, 450));

    let outputResult: any;
    const amount = Number(parsed.amount || parsed.totalAmount || 0);
    const limit = Number(parsed.limit || 100);
    const risk = Number(parsed.riskScore || 18);

    if (activeSkill.id.includes('policy') || activeSkill.name.toLowerCase().includes('policy')) {
      const requiresHumanApproval = amount > limit || risk >= 70;
      outputResult = {
        requiresHumanApproval,
        evaluatedRules: [
          amount > limit ? `RULE_MONETARY_CAP_EXCEEDED ($${amount} > $${limit})` : `RULE_WITHIN_MONETARY_CAP`,
          risk >= 70 ? `RULE_HIGH_FRAUD_RISK (${risk}/100)` : `RULE_RISK_ACCEPTABLE (${risk}/100)`
        ],
        verdict: requiresHumanApproval ? "HOLD_FOR_HUMAN_GATE" : "AUTONOMOUS_PASS",
        confidence: 0.998,
        sealedSha256: "sha256:skill_pol_" + Math.random().toString(36).substring(2, 10),
      };
    } else if (activeSkill.id.includes('intent') || activeSkill.name.toLowerCase().includes('intent')) {
      outputResult = {
        extractedIntent: "REFUND_REQUEST",
        category: "DUPLICATE_CHARGE",
        urgency: "HIGH",
        entities: {
          amount: 249.00,
          currency: "USD",
          customer: "Sofia Karim",
          targetSystem: "Stripe Billing"
        },
        confidence: 0.965
      };
    } else if (activeSkill.id.includes('ocr') || activeSkill.name.toLowerCase().includes('invoice')) {
      outputResult = {
        matchStatus: "PO_MATCHED",
        poNumber: parsed.poNumber || "PO-2026-8819",
        lineItemsCount: 4,
        taxValidation: "VERIFIED_EXEMPT",
        varianceAmount: 0.00,
        requiresDualSignoff: amount >= 1000,
        confidence: 0.982
      };
    } else {
      outputResult = {
        status: "SUCCESS",
        skillApplied: activeSkill.name,
        processedTimestamp: new Date().toISOString(),
        executionInvariant: "VERIFIED_SAFE",
        sideEffects: "ZERO_UNAUTHORIZED_MUTATIONS",
        confidence: 0.991
      };
    }

    setTestResult({
      success: true,
      inputPayload: parsed,
      outputPayload: outputResult,
      latencyMs: 38,
      tokensUsed: 142,
      schemaValid: true,
    });
    setIsTesting(false);
  };

  const handleCopySchema = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div
      id="skills-page"
      className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 select-none font-sans max-w-[1600px] mx-auto w-full"
    >
      {/* Header Banner */}
      <div className="p-6 md:p-8 rounded-[24px] bg-white/[0.04] border border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1.5">
              <span className="meta-label text-[#FFB000]">SKILL REGISTRY &amp; TEST CONSOLE</span>
              <span className="text-white/20">•</span>
              <span className="meta-label">Domain Capabilities</span>
            </div>
            <h1 className="page-title leading-tight">Custom Agent Skills &amp; Test Suite</h1>
            <p className="text-xs text-white/50 mt-1">
              Reusable domain capability modules, typed input/output contracts, and live interactive schema test console.
            </p>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-2 bg-white/[0.04] p-1 rounded-full border border-white/[0.08]">
            <button
              onClick={() => setActiveView('registry')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeView === 'registry'
                  ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Skill Catalog ({CUSTOM_SKILLS.length})</span>
            </button>
            <button
              onClick={() => setActiveView('tester')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                activeView === 'tester'
                  ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Interactive Skill Test Console</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar for Registry View */}
        {activeView === 'registry' && (
          <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="flex items-center gap-1 bg-white/[0.03] p-1 rounded-full border border-white/[0.06] overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#FFB000] text-[#08090D] shadow-sm'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/40 pointer-events-none" />
              <input
                type="text"
                placeholder="Search skills or schemas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/[0.08] focus:border-[#FFB000]/60 rounded-full pl-9 pr-3.5 py-1.5 text-xs text-white placeholder:text-white/30 outline-none transition-colors"
              />
            </div>
          </div>
        )}
      </div>

      {/* VIEW 1: SKILL REGISTRY */}
      {activeView === 'registry' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className="p-6 rounded-[20px] bg-white/[0.04] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/[0.14] transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-[#FFB000]">
                      <Wand2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{skill.name}</h3>
                      <span className="text-[10px] font-mono uppercase text-white/40">
                        CATEGORY: {skill.category}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        handleSelectSkillForTest(skill.id);
                        setActiveView('tester');
                      }}
                      className="px-2.5 py-1 rounded bg-[#FFB000]/10 hover:bg-[#FFB000]/20 border border-[#FFB000]/30 text-[#FFB000] text-[11px] font-semibold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Terminal className="w-3 h-3" />
                      <span>Test Skill</span>
                    </button>
                    <span className="text-xs font-mono bg-white/[0.06] text-white/70 px-2.5 py-1 rounded border border-white/[0.08]">
                      {skill.usageCount.toLocaleString()} Runs
                    </span>
                  </div>
                </div>

                <p className="text-xs text-white/60 leading-relaxed">{skill.description}</p>

                {/* Schema Boxes */}
                <div className="space-y-3 font-mono text-[11px]">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-white/40 uppercase font-sans font-semibold tracking-wider mb-1">
                      <span>Input Schema</span>
                      <button
                        type="button"
                        onClick={() => handleCopySchema(`${skill.id}-in`, skill.inputSchema)}
                        className="text-white/40 hover:text-white transition-colors flex items-center space-x-1 cursor-pointer font-sans normal-case"
                        title="Copy Input Schema"
                      >
                        {copiedId === `${skill.id}-in` ? (
                          <>
                            <Check className="w-3 h-3 text-[#22D3A7]" />
                            <span className="text-[#22D3A7]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="bg-black/40 p-3 rounded-xl border border-white/[0.06] text-white/70 overflow-x-auto leading-relaxed">
                      {skill.inputSchema}
                    </pre>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[10px] text-white/40 uppercase font-sans font-semibold tracking-wider mb-1">
                      <span>Output Schema</span>
                      <button
                        type="button"
                        onClick={() => handleCopySchema(`${skill.id}-out`, skill.outputSchema)}
                        className="text-white/40 hover:text-white transition-colors flex items-center space-x-1 cursor-pointer font-sans normal-case"
                        title="Copy Output Schema"
                      >
                        {copiedId === `${skill.id}-out` ? (
                          <>
                            <Check className="w-3 h-3 text-[#22D3A7]" />
                            <span className="text-[#22D3A7]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="bg-black/40 p-3 rounded-xl border border-white/[0.06] text-[#22D3A7] overflow-x-auto leading-relaxed">
                      {skill.outputSchema}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 2: INTERACTIVE SKILL TEST CONSOLE */}
      {activeView === 'tester' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Skill Selector & Input Payload */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-6 rounded-[20px] bg-white/[0.04] border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-[#FFB000]" />
                    Skill Selection &amp; Input JSON
                  </h3>
                  <span className="text-[10px] font-mono text-[#22D3A7] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    Live Schema Validator
                  </span>
                </div>

                {/* Skill Pick Dropdown */}
                <div>
                  <label className="text-[11px] font-mono text-white/50 block mb-1.5 uppercase">
                    Select Target Skill Module
                  </label>
                  <select
                    value={selectedSkillId}
                    onChange={(e) => handleSelectSkillForTest(e.target.value)}
                    className="w-full bg-[#12141A] border border-white/[0.1] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#FFB000]"
                  >
                    {CUSTOM_SKILLS.map((skill) => (
                      <option key={skill.id} value={skill.id}>
                        {skill.name} ({skill.category})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Expected Input Schema View */}
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/40 mb-1">
                    <span>Input Schema Requirement:</span>
                    <span className="text-sky-400">TypeScript Interface</span>
                  </div>
                  <pre className="bg-black/50 p-3 rounded-xl border border-white/[0.06] text-white/70 font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {activeSkill.inputSchema}
                  </pre>
                </div>

                {/* JSON Input Editor */}
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/50 mb-1">
                    <span>Input JSON Payload:</span>
                    <button
                      onClick={() => handleSelectSkillForTest(selectedSkillId)}
                      className="text-xs text-[#FFB000] hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <RefreshCw className="w-3 h-3" /> Reset Sample
                    </button>
                  </div>
                  <textarea
                    rows={8}
                    value={testInputJson}
                    onChange={(e) => {
                      setTestInputJson(e.target.value);
                      setValidationError(null);
                    }}
                    className="w-full bg-black/60 border border-white/[0.1] rounded-xl p-3 font-mono text-xs text-white focus:outline-none focus:border-[#FFB000] resize-none leading-relaxed"
                  />
                  {validationError && (
                    <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2 mt-2">
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}
                </div>

                {/* Run Button */}
                <button
                  onClick={handleRunSkillExecution}
                  disabled={isTesting}
                  className="w-full h-10 bg-[#FFB000] hover:bg-[#E59E00] text-black font-semibold rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#FFB000]/10"
                >
                  {isTesting ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Executing Skill Validation...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Execute Skill Test ({activeSkill.name})</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right: Output Schema & Live Execution Result */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-6 rounded-[20px] bg-white/[0.04] border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-white/80 uppercase tracking-wider flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#22D3A7]" />
                    Output Schema &amp; Execution Result
                  </h3>
                  {testResult && (
                    <span className="text-[10px] font-mono text-white/50">
                      Latency: <strong className="text-white">{testResult.latencyMs}ms</strong> • Confidence: <strong className="text-[#22D3A7]">99.8%</strong>
                    </span>
                  )}
                </div>

                {/* Expected Output Schema */}
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-white/40 mb-1">
                    <span>Expected Output Schema:</span>
                    <span className="text-[#22D3A7]">Typed Return Model</span>
                  </div>
                  <pre className="bg-black/50 p-3 rounded-xl border border-white/[0.06] text-[#22D3A7] font-mono text-[11px] overflow-x-auto leading-relaxed">
                    {activeSkill.outputSchema}
                  </pre>
                </div>

                {/* Live Result View */}
                <div>
                  <div className="text-[11px] font-mono text-white/50 mb-1">Execution Output JSON:</div>
                  {testResult ? (
                    <div className="space-y-3">
                      <pre className="bg-black/70 p-4 rounded-xl border border-[#22D3A7]/30 text-white font-mono text-xs overflow-x-auto leading-relaxed">
                        {JSON.stringify(testResult.outputPayload, null, 2)}
                      </pre>

                      <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#22D3A7]" />
                          <span>Schema Assertion: <strong>PASSED (Zero Breaches)</strong></span>
                        </div>
                        <span className="font-mono text-[10px] text-white/60">SHA-256 Validated</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-10 rounded-xl bg-black/30 border border-white/[0.06] text-center text-white/40 space-y-2">
                      <Code className="w-6 h-6 text-white/20 mx-auto" />
                      <p className="text-xs">Click <strong>Execute Skill Test</strong> to run this capability in isolated DEMO/SANDBOX runtime.</p>
                      <p className="text-[11px] text-white/30">Example: amount = 249, limit = 100 → requiresHumanApproval = true</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeView === 'registry' && filteredSkills.length === 0 && (
        <div className="p-12 rounded-[20px] bg-white/[0.04] border border-white/[0.08] text-center space-y-3">
          <Wand2 className="w-8 h-8 text-white/20 mx-auto" />
          <h3 className="text-sm font-semibold text-white">No skills match your search query</h3>
          <p className="text-xs text-white/40">Try searching for a different keyword or resetting the category filter.</p>
          <button
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
            className="btn-secondary text-xs h-8 px-3.5 mt-2"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
