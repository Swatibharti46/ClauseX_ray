import { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Languages,
  Layers,
  Lock,
  Scale,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  COUNTRY_OPTIONS,
  formatMoney,
  LANGUAGE_LABELS,
  SEGMENT_LABELS,
} from '../klaviate/knowledgeBase.js';
import type {
  AnalyzedClause,
  CustomerSegment,
  DocumentAnalysis,
  JurisdictionCode,
  LanguageCode,
} from '../klaviate/types.js';
import { RobotAvatar } from './KlaviRobot.js';

interface DocumentAnalyzerViewProps {
  documents: DocumentAnalysis[];
  activeDocId: string;
  onSelectDoc: (id: string) => void;
  selectedCountry: JurisdictionCode | 'ALL';
  onSelectCountry: (c: JurisdictionCode | 'ALL') => void;
  selectedSegment: CustomerSegment | 'ALL';
  onSelectSegment: (s: CustomerSegment | 'ALL') => void;
  selectedBank: string;
  onSelectBank: (b: string) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenRobot: () => void;
  onOpenUpload: () => void;
  onConsultAdvisor: () => void;
}

function renderHighlightedClause(text: string, traps: string[]) {
  if (!traps.length) return <span>{text}</span>;
  const escaped = traps
    .filter((t) => t.trim().length > 0)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return <span>{text}</span>;
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) => {
        const isTrap = traps.some((t) => t.toLowerCase() === part.toLowerCase());
        if (isTrap) {
          return (
            <mark
              key={idx}
              className="bg-[#F4F03A] text-[#111111] px-1 py-0.5 font-semibold border-b-[2px] border-[#FF5A14]"
            >
              {part}
            </mark>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

export function DocumentAnalyzerView({
  documents,
  activeDocId,
  onSelectDoc,
  selectedCountry,
  onSelectCountry,
  selectedSegment,
  onSelectSegment,
  selectedBank,
  onSelectBank,
  language,
  onChangeLanguage,
  onOpenRobot,
  onOpenUpload,
  onConsultAdvisor,
}: DocumentAnalyzerViewProps) {
  const filteredDocs = useMemo(() => {
    return documents.filter((d) => {
      if (selectedCountry !== 'ALL' && d.country !== selectedCountry) return false;
      if (selectedSegment !== 'ALL' && d.segment !== selectedSegment) return false;
      if (selectedBank !== 'ALL' && d.bank !== selectedBank) return false;
      return true;
    });
  }, [documents, selectedCountry, selectedSegment, selectedBank]);

  const activeDoc =
    filteredDocs.find((d) => d.id === activeDocId) ??
    filteredDocs[0] ??
    documents.find((d) => d.id === activeDocId) ??
    documents[0]!;

  const distinctBanks = useMemo(
    () => Array.from(new Set(documents.map((d) => d.bank))),
    [documents]
  );

  const [selectedClauseId, setSelectedClauseId] = useState<string>(activeDoc.clauses[0]?.id ?? '');
  const [activeLayer, setActiveLayer] = useState<1 | 2 | 3>(3);
  const [scriptMode, setScriptMode] = useState<'ombudsman' | 'redline'>('ombudsman');
  const [copiedScript, setCopiedScript] = useState(false);
  const [showPiiLog, setShowPiiLog] = useState(false);
  const [liveTranslations, setLiveTranslations] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeDoc.clauses.some((c) => c.id === selectedClauseId)) {
      setSelectedClauseId(activeDoc.clauses[0]?.id ?? '');
    }
  }, [activeDoc, selectedClauseId]);

  const activeClause: AnalyzedClause | undefined =
    activeDoc.clauses.find((c) => c.id === selectedClauseId) ?? activeDoc.clauses[0];

  const translationKey = activeClause ? `${activeClause.id}:${language}` : '';
  const resolvedTranslation = activeClause
    ? activeClause.translations[language] ||
      liveTranslations[translationKey] ||
      activeClause.dimensions.plainMeaning
    : '';

  useEffect(() => {
    if (!activeClause || language === 'en') {
      setTranslateError(null);
      return;
    }
    if (activeClause.translations[language] || liveTranslations[translationKey]) {
      setTranslateError(null);
      return;
    }

    let cancelled = false;
    setIsTranslating(true);
    setTranslateError(null);

    fetch('/api/klaviate/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clauseTitle: activeClause.clauseTitle,
        plainMeaning: activeClause.dimensions.plainMeaning,
        worstCaseImpact: activeClause.dimensions.worstCaseMath.estimatedImpact,
        targetLanguage: language,
      }),
    })
      .then(async (r) => {
        const data = (await r.json()) as { translatedText?: string; error?: string };
        if (!r.ok || !data.translatedText) {
          throw new Error(data.error || 'Live translation unavailable');
        }
        if (!cancelled) {
          setLiveTranslations((prev) => ({ ...prev, [translationKey]: data.translatedText! }));
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setTranslateError(err instanceof Error ? err.message : 'Translation failed');
        }
      })
      .finally(() => {
        if (!cancelled) setIsTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeClause, language, translationKey, liveTranslations]);

  function handleCopyScript() {
    if (!activeClause) return;
    const content =
      scriptMode === 'ombudsman'
        ? activeClause.ombudsmanEscalation
        : activeClause.redlineCounterProposal;
    void navigator.clipboard.writeText(content);
    setCopiedScript(true);
    window.setTimeout(() => setCopiedScript(false), 1800);
  }

  function handleDownloadScript() {
    if (!activeClause) return;
    const content =
      scriptMode === 'ombudsman'
        ? activeClause.ombudsmanEscalation
        : activeClause.redlineCounterProposal;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.bank.toLowerCase().replace(/\s+/g, '-')}-${scriptMode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const predatoryCount = activeDoc.clauses.filter((c) => c.severity === 'predatory').length;
  const cautionCount = activeDoc.clauses.filter((c) => c.severity === 'caution').length;

  return (
    <div className="space-y-6">
      {/* Interactive Country, Segment & Bank Selection Strip (Requested explicitly) */}
      <section className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3.5">
          <div className="flex items-center gap-2">
            <label htmlFor="sel-country" className="text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold text-[#2C2B27]">
              Country:
            </label>
            <select
              id="sel-country"
              value={selectedCountry}
              onChange={(e) => {
                onSelectCountry(e.target.value as JurisdictionCode | 'ALL');
                onSelectBank('ALL');
              }}
              className="min-h-[42px] px-3 py-2 text-sm font-medium bg-white border-[1.5px] border-[#111111]"
            >
              <option value="ALL">All Jurisdictions</option>
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label} ({c.regulator})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sel-segment" className="text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold text-[#2C2B27]">
              Segment:
            </label>
            <select
              id="sel-segment"
              value={selectedSegment}
              onChange={(e) => onSelectSegment(e.target.value as CustomerSegment | 'ALL')}
              className="min-h-[42px] px-3 py-2 text-sm font-medium bg-white border-[1.5px] border-[#111111]"
            >
              <option value="ALL">All Segments</option>
              {(Object.keys(SEGMENT_LABELS) as CustomerSegment[]).map((seg) => (
                <option key={seg} value={seg}>
                  {SEGMENT_LABELS[seg]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sel-bank" className="text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold text-[#2C2B27]">
              Bank:
            </label>
            <select
              id="sel-bank"
              value={selectedBank}
              onChange={(e) => onSelectBank(e.target.value)}
              className="min-h-[42px] px-3 py-2 text-sm font-medium bg-white border-[1.5px] border-[#111111]"
            >
              <option value="ALL">All Banks</option>
              {distinctBanks.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={onConsultAdvisor}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm uppercase tracking-[0.06em] bg-[#B9F0C6] text-[#111111] font-bold border-[1.5px] border-[#111111] hover:bg-[#F4F03A] blocks-btn whitespace-nowrap shrink-0"
        >
          <Users className="w-4 h-4" />
          <span>Consult CA / Advisor</span>
        </button>
      </section>

      {/* Hero Blocks Stage + Financial Agent Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm uppercase tracking-[0.06em] text-[#D8D4C8]">
              <span className="text-[#F4F03A] font-bold">{activeDoc.countryName}</span>
              <span aria-hidden="true">·</span>
              <span>{activeDoc.bank}</span>
              <span aria-hidden="true">·</span>
              <span>{SEGMENT_LABELS[activeDoc.segment]}</span>
              <span aria-hidden="true">·</span>
              <span>{activeDoc.productType}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#F3F0E6] font-semibold">
                {formatMoney(activeDoc.principalAmount, activeDoc.currencySymbol, activeDoc.currencyCode)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold">{activeDoc.headlineApr}% APR</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance leading-[1.15]">
              {activeDoc.title}
            </h1>
            <p className="text-base sm:text-[17px] text-[#E6E4DE] leading-relaxed max-w-3xl">
              {activeDoc.summaryVerdict}
            </p>
          </div>

          <div className="pt-4 border-t border-[#3A3A38] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {(filteredDocs.length > 0 ? filteredDocs : documents).map((doc) => {
                const selected = doc.id === activeDoc.id;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onSelectDoc(doc.id)}
                    className={`px-3.5 py-2 text-xs sm:text-sm tracking-[0.04em] border transition-colors whitespace-nowrap shrink-0 blocks-btn ${
                      selected
                        ? 'bg-[#F4F03A] text-[#111111] border-[#F4F03A] font-bold'
                        : 'bg-[#1C1C1B] text-[#F3F0E6] border-[#3A3A38] hover:border-[#F3F0E6]'
                    }`}
                  >
                    {doc.bank} · {doc.country}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowPiiLog((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#B9F0C6] hover:underline whitespace-nowrap shrink-0"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span className="tabular-nums">
                {activeDoc.piiRedactedCount} PII fields scrubbed · Zero-retention
              </span>
            </button>
          </div>

          <AnimatePresence>
            {showPiiLog && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-3.5 bg-[#1C1C1B] border border-[#3A3A38] text-sm text-[#F3F0E6] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Redacted prior to AI reasoning:{' '}
                    <strong className="text-[#B9F0C6]">
                      {activeDoc.piiDetectedTypes.join(', ') || 'None'}
                    </strong>
                  </span>
                  <span className="text-[#D8D4C8]">Memory-only · Auto-purged</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Hero Block: Interactive Financial Agent */}
        <div className="lg:col-span-4 bg-[#F4F03A] text-[#111111] border-[1.5px] border-[#111111] p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="shrink-0">
              <RobotAvatar mood="curious" size={50} />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs uppercase tracking-[0.08em] font-bold">
                Interactive Financial Agent
              </p>
              <h2 className="font-display text-xl font-bold leading-snug">
                Need help picking a feature or checking a trap?
              </h2>
              <p className="text-sm leading-relaxed">
                X-Ray Bot asks 2 smart questions based on your bank, country &amp; worry, then
                configures the exact tool.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onOpenRobot}
              className="flex-1 px-4 py-2.5 text-xs sm:text-sm uppercase tracking-[0.06em] font-bold bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] hover:bg-[#FF5A14] hover:text-[#111111] blocks-btn whitespace-nowrap"
            >
              Ask X-Ray Bot
            </button>
            <button
              type="button"
              onClick={onOpenUpload}
              className="px-4 py-2.5 text-xs sm:text-sm uppercase tracking-[0.06em] font-bold bg-[#F3F0E6] text-[#111111] border-[1.5px] border-[#111111] hover:bg-white blocks-btn whitespace-nowrap"
            >
              Scan PDF
            </button>
          </div>
        </div>
      </section>

      {/* 3-Layer Knowledge Architecture Blocks */}
      <section className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-sm uppercase tracking-[0.1em] font-bold">
              3-Layer Knowledge Architecture
            </h2>
          </div>
          <div className="text-xs sm:text-sm tabular-nums flex items-center gap-3">
            <span className="bg-[#FF6B57] px-2.5 py-1 border border-[#111111] font-bold">
              {predatoryCount} Predatory
            </span>
            <span className="bg-[#E3A83C] px-2.5 py-1 border border-[#111111] font-bold">
              {cautionCount} Caution
            </span>
            <span className="font-semibold">{activeDoc.clauses.length} Clauses Audited</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            {
              layer: 1 as const,
              bg: 'bg-white',
              title: '01. Universal Financial Taxonomy',
              desc: `Mapped ${activeDoc.productType} terms into structural primitives (${Array.from(
                new Set(activeDoc.clauses.map((c) => c.taxonomyCategory))
              )
                .slice(0, 2)
                .join(', ')}).`,
            },
            {
              layer: 2 as const,
              bg: 'bg-[#A9A2E0]',
              title: '02. Jurisdiction & Regulatory Graph',
              desc: `Cross-checked against binding ${activeDoc.countryName} central-bank circulars & statutory liability caps.`,
            },
            {
              layer: 3 as const,
              bg: 'bg-[#B9F0C6]',
              title: '03. Document-Specific Verdict',
              desc: `Evaluated ${activeDoc.bank}'s exact rates (${activeDoc.headlineApr}% APR) into 4 dimensions & spoken guides.`,
            },
          ].map((item) => {
            const isSelected = activeLayer === item.layer;
            return (
              <button
                key={item.layer}
                type="button"
                onClick={() => setActiveLayer(item.layer)}
                className={`text-left p-4 border-[1.5px] border-[#111111] transition-transform blocks-btn ${
                  isSelected ? `${item.bg} ring-2 ring-[#111111]` : 'bg-white hover:bg-[#E6E4DE]'
                }`}
              >
                <p className="text-xs uppercase tracking-[0.06em] font-bold mb-1.5">
                  {item.title}
                </p>
                <p className="text-sm leading-relaxed text-[#111111]">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Left Wordplay X-Ray | Right All Dimensions + Native Spoken + Ombudsman */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Wordplay & Loophole X-Ray */}
        <div className="lg:col-span-5 bg-[#F3F0E6] border-[1.5px] border-[#111111] overflow-hidden">
          <div className="px-5 py-4 bg-[#E6E4DE] border-b-[1.5px] border-[#111111]">
            <h2 className="font-display text-lg font-bold">
              Wordplay &amp; Loophole X-Ray
            </h2>
            <p className="text-sm text-[#2C2B27]">
              Select a flagged clause to inspect all 4 dimensions &amp; spoken explanation
            </p>
          </div>

          <div className="divide-y-[1.5px] divide-[#111111]">
            {activeDoc.clauses.map((clause) => {
              const isSelected = clause.id === activeClause?.id;
              return (
                <button
                  key={clause.id}
                  type="button"
                  onClick={() => setSelectedClauseId(clause.id)}
                  className={`w-full text-left p-5 transition-colors duration-150 ${
                    isSelected ? 'bg-white' : 'bg-[#F3F0E6] hover:bg-white/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2">
                    <span className="text-[#2C2B27] font-semibold">{clause.sectionRef}</span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs uppercase px-2.5 py-0.5 border border-[#111111] font-bold ${
                        clause.severity === 'predatory'
                          ? 'bg-[#FF6B57]'
                          : clause.severity === 'caution'
                            ? 'bg-[#E3A83C]'
                            : 'bg-[#B9F0C6]'
                      }`}
                    >
                      {clause.severity === 'predatory' ? (
                        <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : clause.severity === 'caution' ? (
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {clause.severity === 'predatory'
                        ? 'Predatory'
                        : clause.severity === 'caution'
                          ? 'Caution'
                          : 'Compliant'}
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-[#111111] mb-2">
                    {clause.clauseTitle}
                  </h3>

                  <p className="text-[15px] text-[#111111] leading-relaxed">
                    {renderHighlightedClause(clause.rawText, clause.highlightedTraps)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: 4-Dimension Breakdown + Spoken Translation + Scripts */}
        <div className="lg:col-span-7 space-y-5">
          {activeClause && (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeClause.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
                {/* Spoken Native Language Switcher */}
                <div className="bg-[#A9A2E0] border-[1.5px] border-[#111111] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Languages className="w-5 h-5" aria-hidden="true" />
                      <h3 className="text-sm uppercase tracking-[0.06em] font-bold">
                        Spoken-Style Language Guide
                      </h3>
                    </div>

                    <div className="flex items-center flex-wrap border-[1.5px] border-[#111111] bg-[#F3F0E6] divide-x divide-[#111111]">
                      {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => onChangeLanguage(code)}
                          className={`px-3 py-1.5 text-xs uppercase transition-colors whitespace-nowrap ${
                            language === code
                              ? 'bg-[#111111] text-[#F4F03A] font-bold'
                              : 'text-[#111111] hover:bg-[#E6E4DE] font-semibold'
                          }`}
                        >
                          {LANGUAGE_LABELS[code].name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 bg-[#F3F0E6] border-[1.5px] border-[#111111]">
                    {isTranslating ? (
                      <p className="text-sm text-[#2C2B27]">
                        Generating conversational phrasing in {LANGUAGE_LABELS[language].name}...
                      </p>
                    ) : translateError ? (
                      <div className="space-y-1.5">
                        <p className="text-sm text-[#C93800] font-semibold">{translateError}</p>
                        <p className="text-base leading-relaxed">
                          {activeClause.dimensions.plainMeaning}
                        </p>
                      </div>
                    ) : (
                      <p className="text-base text-[#111111] leading-relaxed font-medium">
                        {resolvedTranslation}
                      </p>
                    )}
                  </div>
                </div>

                {/* All Dimensions 4-Card Blocks Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white border-[1.5px] border-[#111111] p-5 space-y-2">
                    <p className="text-xs uppercase tracking-[0.08em] font-bold text-[#2C2B27]">
                      01. Plain Meaning
                    </p>
                    <h4 className="font-display text-base font-bold">What it actually says</h4>
                    <p className="text-[15px] text-[#111111] leading-relaxed">
                      {activeClause.dimensions.plainMeaning}
                    </p>
                  </div>

                  <div className="bg-[#F4F03A] border-[1.5px] border-[#111111] p-5 space-y-2">
                    <p className="text-xs uppercase tracking-[0.08em] font-bold">
                      02. The Trap &amp; Wordplay
                    </p>
                    <h4 className="font-display text-base font-bold">
                      Where the bank plays with words
                    </h4>
                    <p className="text-[15px] text-[#111111] leading-relaxed">
                      {activeClause.dimensions.trapWordplay}
                    </p>
                  </div>

                  <div className="bg-[#B9F0C6] border-[1.5px] border-[#111111] p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs uppercase tracking-[0.08em] font-bold">
                        03. Right vs. Wrong
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs uppercase px-2.5 py-0.5 bg-[#111111] text-[#F3F0E6] font-bold">
                        <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                        {activeClause.dimensions.rightVsWrong.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#111111]">
                      {activeClause.dimensions.rightVsWrong.lawCitation}
                    </h4>
                    <p className="text-[15px] text-[#111111] leading-relaxed">
                      {activeClause.dimensions.rightVsWrong.explanation}
                    </p>
                  </div>

                  <div className="bg-[#FF6B57] border-[1.5px] border-[#111111] p-5 space-y-2">
                    <p className="text-xs uppercase tracking-[0.08em] font-bold">
                      04. Worst-Case Math
                    </p>
                    <h4 className="text-xl font-bold tabular-nums">
                      {activeClause.dimensions.worstCaseMath.estimatedImpact}
                    </h4>
                    <p className="text-[15px] font-semibold">
                      {activeClause.dimensions.worstCaseMath.scenarioLabel}
                    </p>
                    <p className="text-sm pt-2 border-t border-[#111111]">
                      Bureau Impact: {activeClause.dimensions.worstCaseMath.creditImpact}
                    </p>
                  </div>
                </div>

                {/* Ombudsman & Redline Script Generator */}
                <div className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                      <h3 className="text-sm uppercase tracking-[0.06em] font-bold">
                        One-Click Escalation &amp; Redline Generator
                      </h3>
                    </div>

                    <div className="flex items-center border-[1.5px] border-[#111111] bg-white divide-x-[1.5px] divide-[#111111]">
                      <button
                        type="button"
                        onClick={() => setScriptMode('ombudsman')}
                        className={`px-3.5 py-2 text-xs uppercase tracking-[0.05em] font-semibold whitespace-nowrap ${
                          scriptMode === 'ombudsman'
                            ? 'bg-[#111111] text-[#F4F03A] font-bold'
                            : 'text-[#111111]'
                        }`}
                      >
                        Ombudsman Letter
                      </button>
                      <button
                        type="button"
                        onClick={() => setScriptMode('redline')}
                        className={`px-3.5 py-2 text-xs uppercase tracking-[0.05em] font-semibold whitespace-nowrap ${
                          scriptMode === 'redline'
                            ? 'bg-[#111111] text-[#F4F03A] font-bold'
                            : 'text-[#111111]'
                        }`}
                      >
                        RM Redline Proposal
                      </button>
                    </div>
                  </div>

                  <pre className="p-4 bg-white border-[1.5px] border-[#111111] text-sm text-[#111111] whitespace-pre-wrap leading-relaxed">
                    {scriptMode === 'ombudsman'
                      ? activeClause.ombudsmanEscalation
                      : activeClause.redlineCounterProposal}
                  </pre>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-[#2C2B27] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      Ready to paste to Bank Nodal Officer, RBI CMS, CFPB, or FOS
                    </p>

                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleDownloadScript}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.06em] font-semibold bg-white border-[1.5px] border-[#111111] hover:bg-[#E6E4DE] blocks-btn"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>Download .TXT</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyScript}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.06em] font-bold bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] hover:bg-[#FF5A14] hover:text-[#111111] blocks-btn"
                      >
                        {copiedScript ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            <span>Copy Script</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>
    </div>
  );
}
