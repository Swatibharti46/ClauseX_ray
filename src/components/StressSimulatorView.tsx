import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ShieldAlert, TrendingUp } from 'lucide-react';
import { formatMoney, SEGMENT_LABELS, STRESS_SCENARIOS } from '../klaviate/knowledgeBase.js';
import type { DocumentAnalysis } from '../klaviate/types.js';

interface StressSimulatorViewProps {
  documents: DocumentAnalysis[];
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  activeScenarios: string[];
  onToggleScenario: (scenarioId: string) => void;
}

export function StressSimulatorView({
  documents,
  activeDocId,
  onSelectDoc,
  activeScenarios,
  onToggleScenario,
}: StressSimulatorViewProps) {
  const doc = documents.find((d) => d.id === activeDocId) ?? documents[0]!;

  const computed = STRESS_SCENARIOS.filter((s) => activeScenarios.includes(s.id)).map((s) => ({
    scenario: s,
    result: s.computeImpact(doc),
  }));

  const totalExtraShock = computed.reduce((acc, item) => acc + item.result.extraCost, 0);
  const totalMonthlyDelta = computed.reduce((acc, item) => acc + item.result.monthlyDelta, 0);
  const allTriggeredIds = Array.from(
    new Set(computed.flatMap((item) => item.result.triggeredClauseIds))
  );

  return (
    <div className="space-y-6">
      <section className="bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs sm:text-sm uppercase tracking-[0.12em] text-[#FFA8E4] font-semibold">
              Pre-Sign Stress Lab · Worst-Case Financial Math
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
              Pre-Sign &ldquo;What-If&rdquo; Stress Simulator
            </h1>
            <p className="text-base text-[#E6E4DE] leading-relaxed">
              Toggle real-life or business shocks to see exact triggered clauses across retail,
              startups, and corporate guarantees.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {documents.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectDoc(d.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm tracking-[0.04em] border whitespace-nowrap blocks-btn ${
                  d.id === doc.id
                    ? 'bg-[#F4F03A] text-[#111111] border-[#F4F03A] font-bold'
                    : 'bg-[#1C1C1B] text-[#F3F0E6] border-[#3A3A38] hover:border-[#F3F0E6]'
                }`}
              >
                {d.bank} · {d.country}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column Blocks KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
          <div className="p-4 bg-[#F3F0E6] text-[#111111] border border-[#111111] space-y-1">
            <p className="text-xs uppercase font-bold text-[#2C2B27]">Active Facility</p>
            <p className="font-display text-base font-bold truncate">
              {doc.bank} · {doc.productType}
            </p>
            <p className="text-sm tabular-nums text-[#2C2B27]">
              {SEGMENT_LABELS[doc.segment]} · {doc.headlineApr}% APR
            </p>
          </div>

          <div className="p-4 bg-[#FF6B57] text-[#111111] border border-[#111111] space-y-1">
            <p className="text-xs uppercase font-bold">Combined Shock Cost</p>
            <motion.p
              key={totalExtraShock}
              initial={{ opacity: 0.4, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl sm:text-3xl font-bold tabular-nums"
            >
              {formatMoney(totalExtraShock, doc.currencySymbol, doc.currencyCode)}
            </motion.p>
            <p className="text-sm font-medium">Total extra penalty / exit exposure</p>
          </div>

          <div className="p-4 bg-[#F4F03A] text-[#111111] border border-[#111111] space-y-1">
            <p className="text-xs uppercase font-bold">Monthly Payment Delta</p>
            <motion.p
              key={totalMonthlyDelta}
              initial={{ opacity: 0.4, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl sm:text-3xl font-bold tabular-nums"
            >
              +{formatMoney(totalMonthlyDelta, doc.currencySymbol, doc.currencyCode)}/mo
            </motion.p>
            <p className="text-sm font-medium">Cashflow spike during stress</p>
          </div>

          <div className="p-4 bg-[#B9F0C6] text-[#111111] border border-[#111111] space-y-1">
            <p className="text-xs uppercase font-bold">Clauses Triggered</p>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums">
              {allTriggeredIds.length} / {doc.clauses.length}
            </p>
            <p className="text-sm font-medium">Contract traps activated</p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-sm uppercase tracking-[0.08em] font-bold">
            Toggle Stress Events
          </h2>
          {STRESS_SCENARIOS.map((sc) => {
            const active = activeScenarios.includes(sc.id);
            const impact = sc.computeImpact(doc);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onToggleScenario(sc.id)}
                className={`w-full text-left p-4 border-[1.5px] border-[#111111] transition-colors blocks-btn ${
                  active
                    ? 'bg-[#111111] text-[#F4F03A]'
                    : 'bg-[#F3F0E6] text-[#111111] hover:bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-display text-base font-bold">{sc.label}</p>
                    <p className={`text-sm ${active ? 'text-[#E6E4DE]' : 'text-[#2C2B27]'}`}>
                      {sc.shortDesc}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums shrink-0 ${
                      active ? 'text-[#F4F03A]' : 'text-[#111111]'
                    }`}
                  >
                    {formatMoney(impact.extraCost, doc.currencySymbol, doc.currencyCode)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-sm uppercase tracking-[0.08em] font-bold">
            Triggered Clauses &amp; Mitigation Playbook
          </h2>

          {computed.length === 0 ? (
            <div className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-8 text-center space-y-2">
              <TrendingUp className="w-6 h-6 mx-auto" />
              <p className="font-display text-lg font-bold">No stress scenarios selected</p>
              <p className="text-sm text-[#2C2B27]">
                Select one or more life events on the left to compute exact triggers.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {computed.map(({ scenario, result }) => (
                <motion.div
                  key={scenario.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-5 sm:p-6 space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">{scenario.label}</h3>
                    <span className="text-sm font-bold tabular-nums bg-[#FF6B57] px-3 py-1 border border-[#111111]">
                      {formatMoney(result.extraCost, doc.currencySymbol, doc.currencyCode)} impact
                    </span>
                  </div>

                  <p className="text-[15px] text-[#111111] leading-relaxed">{result.explanation}</p>

                  <div className="text-sm bg-[#F4F03A] border border-[#111111] p-3.5 flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs uppercase font-bold">
                        Credit Bureau Consequence
                      </p>
                      <p>{result.creditImpact}</p>
                    </div>
                  </div>

                  <div className="text-sm bg-[#B9F0C6] border border-[#111111] p-3.5 flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs uppercase font-bold">
                        Pre-Sign Mitigation
                      </p>
                      <p>{result.mitigationTip}</p>
                    </div>
                  </div>

                  {result.triggeredClauseIds.length > 0 && (
                    <div className="pt-2.5 border-t border-[#C9C5BA] space-y-2">
                      <p className="text-xs uppercase font-bold text-[#2C2B27]">
                        Clauses Activated:
                      </p>
                      {doc.clauses
                        .filter((c) => result.triggeredClauseIds.includes(c.id))
                        .map((clause) => (
                          <div
                            key={clause.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <span className="inline-flex items-center gap-1.5 font-medium">
                              <ShieldAlert className="w-4 h-4 text-[#FF5A14]" />
                              {clause.sectionRef} — {clause.clauseTitle}
                            </span>
                            <span className="text-xs font-bold">
                              {clause.dimensions.rightVsWrong.status}
                            </span>
                          </div>
                        ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
