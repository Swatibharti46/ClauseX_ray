import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Layers, ShieldAlert, TrendingUp, Users, X } from 'lucide-react';
import { BANK_OPTIONS, COUNTRY_OPTIONS, SEGMENT_LABELS } from '../klaviate/knowledgeBase.js';
import type { CustomerSegment, JurisdictionCode, WorkspaceTab } from '../klaviate/types.js';
import { RobotAvatar } from './KlaviRobot.js';

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (config: {
    country: JurisdictionCode;
    segment: CustomerSegment;
    bank: string;
    targetTab: WorkspaceTab;
  }) => void;
}

const STEP_TITLES = [
  '01 / Profile & Market',
  '02 / 3-Layer X-Ray',
  '03 / Stress & Corporate',
  '04 / Fraud & Advisors',
];

export function OnboardingWizard({ isOpen, onClose, onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [country, setCountry] = useState<JurisdictionCode>('IN');
  const [segment, setSegment] = useState<CustomerSegment>('startup_msme');
  const [bank, setBank] = useState<string>('ICICI Bank');
  const [firstAction, setFirstAction] = useState<WorkspaceTab>('analyzer');

  const availableBanks = BANK_OPTIONS.filter((b) => b.country === country);

  function goStep(next: number) {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  }

  function handleCountrySelect(c: JurisdictionCode) {
    setCountry(c);
    const matching = BANK_OPTIONS.find((b) => b.country === c);
    if (matching) setBank(matching.name);
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#111111]/80 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="w-full max-w-3xl bg-[#F3F0E6] text-[#111111] border-[2px] border-[#111111] overflow-hidden"
          >
            {/* Top Wizard Strip */}
            <div className="px-6 py-4 bg-[#111111] text-[#F3F0E6] flex items-center justify-between gap-4 border-b-[1.5px] border-[#111111]">
              <div className="flex items-center gap-3">
                <RobotAvatar mood={step === 3 ? 'happy' : step === 1 ? 'scanning' : 'curious'} size={40} />
                <div>
                  <p className="text-xs uppercase tracking-[0.1em] text-[#F4F03A] font-semibold">
                    clauseX-ray · Guided Onboarding
                  </p>
                  <h2 className="font-display text-lg font-bold">
                    Configure your financial protection workspace
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.06em] font-semibold border border-[#4A4842] text-[#E6E4DE] hover:text-[#F3F0E6] hover:border-[#F3F0E6]"
              >
                <span>Skip Tour</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step Progress Bar */}
            <div className="grid grid-cols-4 border-b-[1.5px] border-[#111111] bg-[#E6E4DE] divide-x-[1.5px] divide-[#111111]">
              {STEP_TITLES.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => goStep(idx)}
                  className={`py-3 px-3 text-left text-xs font-semibold tracking-[0.04em] transition-colors ${
                    step === idx
                      ? 'bg-[#F4F03A] text-[#111111] font-bold'
                      : idx < step
                        ? 'bg-[#B9F0C6] text-[#111111]'
                        : 'text-[#2C2B27]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Animated Step Content */}
            <div className="p-6 min-h-[340px] flex flex-col justify-between overflow-hidden">
              <AnimatePresence mode="wait" custom={direction}>
                {step === 0 && (
                  <motion.div
                    key="w-step-0"
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -28 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-display text-2xl font-bold">
                        1. Select your country, segment &amp; bank
                      </h3>
                      <p className="text-[15px] text-[#2C2B27] mt-1 leading-relaxed">
                        clauseX-ray loads the exact central-bank regulatory graph and contract
                        benchmarks for your selection.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {COUNTRY_OPTIONS.map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => handleCountrySelect(c.code)}
                          className={`p-3.5 text-left border-[1.5px] border-[#111111] blocks-btn ${
                            country === c.code
                              ? 'bg-[#111111] text-[#F4F03A]'
                              : 'bg-white text-[#111111] hover:bg-[#E6E4DE]'
                          }`}
                        >
                          <p className="font-display text-base font-bold">{c.label}</p>
                          <p
                            className={`text-xs mt-1 ${
                              country === c.code ? 'text-[#E6E4DE]' : 'text-[#2C2B27]'
                            }`}
                          >
                            {c.regulator}
                          </p>
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-xs uppercase tracking-[0.08em] font-bold text-[#2C2B27]">
                          Customer Segment
                        </label>
                        <div className="grid grid-cols-1 gap-2">
                          {(Object.keys(SEGMENT_LABELS) as CustomerSegment[]).map((seg) => (
                            <button
                              key={seg}
                              type="button"
                              onClick={() => setSegment(seg)}
                              className={`px-3.5 py-2.5 text-left text-sm font-semibold border-[1.5px] border-[#111111] ${
                                segment === seg
                                  ? 'bg-[#A9A2E0] text-[#111111] font-bold'
                                  : 'bg-white text-[#111111]'
                              }`}
                            >
                              {SEGMENT_LABELS[seg]}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs uppercase tracking-[0.08em] font-bold text-[#2C2B27]">
                          Primary Bank / Lender
                        </label>
                        <div className="grid grid-cols-1 gap-2">
                          {availableBanks.map((b) => (
                            <button
                              key={b.name}
                              type="button"
                              onClick={() => setBank(b.name)}
                              className={`px-3.5 py-2.5 text-left text-sm font-semibold border-[1.5px] border-[#111111] ${
                                bank === b.name
                                  ? 'bg-[#B9F0C6] text-[#111111] font-bold'
                                  : 'bg-white text-[#111111]'
                              }`}
                            >
                              {b.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 1 && (
                  <motion.div
                    key="w-step-1"
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -28 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs uppercase tracking-[0.08em] font-bold bg-[#F4F03A] px-2.5 py-1 border border-[#111111]">
                          Core Feature 01 · Document X-Ray Analyzer
                        </span>
                        <h3 className="font-display text-2xl font-bold mt-2.5">
                          Spot linguistic traps &amp; statutory violations in 4 dimensions
                        </h3>
                      </div>
                      <Layers className="w-7 h-7 shrink-0" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {[
                        {
                          bg: 'bg-white',
                          title: '01. Plain Meaning',
                          text: 'Strips legal jargon into direct financial reality.',
                        },
                        {
                          bg: 'bg-[#F4F03A]',
                          title: '02. Wordplay & Loophole X-Ray',
                          text: 'Flags traps like "sole discretion", "deemed consent", and "cross-default".',
                        },
                        {
                          bg: 'bg-[#B9F0C6]',
                          title: '03. Right vs. Wrong',
                          text: 'Cross-checks RBI Aug 2023 circulars, US Reg Z/E, and UK/EU FCA & GDPR.',
                        },
                        {
                          bg: 'bg-[#FF6B57]',
                          title: '04. Worst-Case Math + Spoken Audio',
                          text: 'Calculates exact ₹ / $ / £ loss + spoken Hindi, Tamil, Telugu, Kannada, Marathi.',
                        },
                      ].map((card) => (
                        <div
                          key={card.title}
                          className={`${card.bg} border-[1.5px] border-[#111111] p-4 space-y-1.5`}
                        >
                          <p className="text-sm font-bold">{card.title}</p>
                          <p className="text-sm leading-relaxed">{card.text}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="w-step-2"
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -28 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs uppercase tracking-[0.08em] font-bold bg-[#A9A2E0] px-2.5 py-1 border border-[#111111]">
                          Core Feature 02 · Stress Simulator &amp; Corporate Suite
                        </span>
                        <h3 className="font-display text-2xl font-bold mt-2.5">
                          Test life shocks, Bank Guarantees &amp; Agreed Bank Clauses before signing
                        </h3>
                      </div>
                      <TrendingUp className="w-7 h-7 shrink-0" />
                    </div>

                    <div className="bg-[#111111] text-[#F3F0E6] p-5 border-[1.5px] border-[#111111] space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                        <div className="p-3.5 bg-[#1C1C1B] border border-[#3A3A38]">
                          <p className="font-bold text-[#F4F03A]">What-If Stress Lab</p>
                          <p className="mt-1.5 text-[#E6E4DE] leading-relaxed">
                            Toggle 2-month job loss, Year-2 foreclosure, or +2% rate hikes.
                          </p>
                        </div>
                        <div className="p-3.5 bg-[#1C1C1B] border border-[#3A3A38]">
                          <p className="font-bold text-[#B9F0C6]">Commercial &amp; BG Suite</p>
                          <p className="mt-1.5 text-[#E6E4DE] leading-relaxed">
                            Audit Bank Guarantees, 48h margin calls &amp; Agreed Bank insurance clauses.
                          </p>
                        </div>
                        <div className="p-3.5 bg-[#1C1C1B] border border-[#3A3A38]">
                          <p className="font-bold text-[#FFA8E4]">Bank Comparison</p>
                          <p className="mt-1.5 text-[#E6E4DE] leading-relaxed">
                            Compare HDFC vs ICICI or Chase vs Amex safety beyond headline APR.
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="w-step-3"
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -28 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs uppercase tracking-[0.08em] font-bold bg-[#6BE8F2] px-2.5 py-1 border border-[#111111]">
                          Core Feature 03 · Fraud Shield &amp; CA / Advisor Network
                        </span>
                        <h3 className="font-display text-2xl font-bold mt-2.5">
                          Choose your first action in clauseX-ray
                        </h3>
                      </div>
                      <ShieldAlert className="w-7 h-7 shrink-0" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {[
                        {
                          tab: 'analyzer' as const,
                          title: `Inspect ${bank} Terms`,
                          desc: 'Run the 3-Layer X-Ray, native language guide & Ombudsman generator.',
                          bg: 'bg-[#F4F03A]',
                        },
                        {
                          tab: 'stress' as const,
                          title: 'Open Pre-Sign Stress Lab',
                          desc: 'Simulate job loss, early exit & collateral margin shock.',
                          bg: 'bg-[#FFA8E4]',
                        },
                        {
                          tab: 'fraud' as const,
                          title: 'Run Digital Fraud Shield',
                          desc: 'Check ₹0 / $0 liability rules & generate dispute emails.',
                          bg: 'bg-[#6BE8F2]',
                        },
                        {
                          tab: 'advisors' as const,
                          title: 'Consult CAs, DSAs & Partner Seats',
                          desc: 'Book Chartered Accountants or activate $49–$199/mo SaaS seats.',
                          bg: 'bg-[#B9F0C6]',
                        },
                      ].map((act) => (
                        <button
                          key={act.tab}
                          type="button"
                          onClick={() => setFirstAction(act.tab)}
                          className={`p-4 text-left border-[1.5px] border-[#111111] transition-transform blocks-btn ${
                            firstAction === act.tab
                              ? `${act.bg} ring-2 ring-[#111111]`
                              : 'bg-white hover:bg-[#E6E4DE]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-display text-base font-bold">{act.title}</p>
                            {firstAction === act.tab && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                          </div>
                          <p className="text-sm text-[#2C2B27] mt-1 leading-relaxed">{act.desc}</p>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 text-sm text-[#2C2B27]">
                      <Users className="w-4 h-4 shrink-0" />
                      <span>
                        Configured for <strong className="text-[#111111]">{country}</strong> ·{' '}
                        <strong className="text-[#111111]">{SEGMENT_LABELS[segment]}</strong> ·{' '}
                        <strong className="text-[#111111]">{bank}</strong>
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer Nav Buttons */}
              <div className="pt-5 mt-5 border-t-[1.5px] border-[#111111] flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => (step > 0 ? goStep(step - 1) : onClose())}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm uppercase tracking-[0.06em] font-semibold border-[1.5px] border-[#111111] bg-white hover:bg-[#E6E4DE] blocks-btn"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{step === 0 ? 'Close' : 'Back'}</span>
                </button>

                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => goStep(step + 1)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm uppercase tracking-[0.06em] font-bold bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] hover:bg-[#FF5A14] hover:text-[#111111] blocks-btn"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onComplete({
                        country,
                        segment,
                        bank,
                        targetTab: firstAction,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs sm:text-sm uppercase tracking-[0.06em] bg-[#FF5A14] text-[#111111] font-bold border-[1.5px] border-[#111111] hover:bg-[#F4F03A] blocks-btn"
                  >
                    <span>Launch First Action</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
