import { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, RotateCcw, Send, X } from 'lucide-react';
import type { CustomerSegment, JurisdictionCode, LanguageCode, WorkspaceTab } from '../klaviate/types.js';

export type RobotMood = 'idle' | 'curious' | 'scanning' | 'alert' | 'happy';

interface KlaviRobotProps {
  activeTab: WorkspaceTab;
  activeCountry: JurisdictionCode;
  isOpen: boolean;
  onToggleOpen: (open: boolean) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onSelectSampleDoc: (docId: string) => void;
  onSelectLanguage: (lang: LanguageCode) => void;
  onSelectSegment: (seg: CustomerSegment) => void;
  onPreconfigureStress: (scenarioId: string) => void;
  onPreconfigureFraud: (params: {
    jurisdiction: JurisdictionCode;
    hoursElapsed: number;
    faultSource: 'bank_breach' | 'third_party_no_otp' | 'shared_credentials';
  }) => void;
  onOpenUpload: () => void;
}

type TriageStep =
  | 'root'
  | 'review_country'
  | 'review_segment'
  | 'review_language'
  | 'stress_worry'
  | 'fraud_timing'
  | 'fraud_otp'
  | 'advisors_choice';

interface ChatTurn {
  role: 'agent' | 'user';
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function RobotAvatar({ mood = 'idle', size = 44 }: { mood?: RobotMood; size?: number }) {
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBlink(true);
      window.setTimeout(() => setBlink(false), 150);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  const eyeColor =
    mood === 'alert'
      ? '#FF5A14'
      : mood === 'scanning'
        ? '#6BE8F2'
        : mood === 'happy'
          ? '#B9F0C6'
          : '#F4F03A';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={{ y: [0, -2.5, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      {/* Antenna */}
      <line x1="32" y1="7" x2="32" y2="15" stroke="#F3F0E6" strokeWidth="2.5" strokeLinecap="square" />
      <motion.rect
        x="29"
        y="3"
        width="6"
        height="6"
        fill={eyeColor}
        stroke="#111111"
        strokeWidth="1.5"
        animate={{ scale: mood === 'scanning' ? [1, 1.25, 1] : [1, 1.1, 1] }}
        transition={{ duration: mood === 'scanning' ? 0.8 : 2.1, repeat: Infinity }}
      />

      {/* Sharp Architectural Head */}
      <rect x="12" y="15" width="40" height="32" fill="#111111" stroke="#F3F0E6" strokeWidth="2" />
      <rect x="6" y="25" width="6" height="12" fill="#F4F03A" stroke="#111111" strokeWidth="1.5" />
      <rect x="52" y="25" width="6" height="12" fill="#F4F03A" stroke="#111111" strokeWidth="1.5" />

      {/* Visor */}
      <rect x="17" y="21" width="30" height="17" fill="#1C1C1B" stroke="#3A3A38" strokeWidth="1.5" />

      {/* Eyes */}
      {blink ? (
        <>
          <line x1="21" y1="29.5" x2="28" y2="29.5" stroke={eyeColor} strokeWidth="2.5" />
          <line x1="36" y1="29.5" x2="43" y2="29.5" stroke={eyeColor} strokeWidth="2.5" />
        </>
      ) : mood === 'happy' ? (
        <>
          <path d="M21 31 L24.5 27 L28 31" stroke={eyeColor} strokeWidth="2.4" fill="none" />
          <path d="M36 31 L39.5 27 L43 31" stroke={eyeColor} strokeWidth="2.4" fill="none" />
        </>
      ) : (
        <>
          <motion.rect
            x="22"
            y="26.5"
            width="5.5"
            height="5.5"
            fill={eyeColor}
            animate={mood === 'curious' ? { x: [21.5, 23, 22] } : undefined}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.rect
            x="36.5"
            y="26.5"
            width="5.5"
            height="5.5"
            fill={eyeColor}
            animate={mood === 'curious' ? { x: [36, 37.5, 36.5] } : undefined}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </>
      )}

      {/* Speaker Bar */}
      <rect x="25" y="41.5" width="14" height="2" fill="#B8B4A9" />
      <rect x="23" y="48" width="18" height="6" fill="#2C2C2A" stroke="#F3F0E6" strokeWidth="1.5" />
    </motion.svg>
  );
}

export function KlaviRobot({
  activeTab,
  activeCountry,
  isOpen,
  onToggleOpen,
  onNavigateTab,
  onSelectSampleDoc,
  onSelectLanguage,
  onSelectSegment,
  onPreconfigureStress,
  onPreconfigureFraud,
  onOpenUpload,
}: KlaviRobotProps) {
  const [step, setStep] = useState<TriageStep>('root');
  const [mood, setMood] = useState<RobotMood>('curious');
  const [selectedCountry, setSelectedCountry] = useState<JurisdictionCode>(activeCountry);
  const [selectedDocId, setSelectedDocId] = useState<string>('hdfc-personal-loan');
  const [fraudHours, setFraudHours] = useState<number>(36);
  const [chatInput, setChatInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [step, chatHistory, isOpen]);

  function resetWizard() {
    setStep('root');
    setMood('curious');
    setChatHistory([]);
  }

  async function handleAskCustom(e: React.FormEvent) {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q || isSending) return;
    setChatInput('');
    setMood('scanning');
    setChatHistory((prev) => [...prev, { role: 'user', text: q }]);
    setIsSending(true);

    try {
      const resp = await fetch('/api/klaviate/robot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: q,
          activeTab,
          country: selectedCountry,
        }),
      });

      if (resp.ok) {
        const data = (await resp.json()) as {
          reply: string;
          recommendedTab: WorkspaceTab;
          suggestedDocId?: string;
          nextQuestion: string;
        };
        setMood('happy');
        setChatHistory((prev) => [
          ...prev,
          {
            role: 'agent',
            text: `${data.reply} ${data.nextQuestion}`,
            actionLabel: `Open ${
              data.recommendedTab === 'stress'
                ? 'Stress Lab'
                : data.recommendedTab === 'fraud'
                  ? 'Fraud Shield'
                  : data.recommendedTab === 'compare'
                    ? 'Compare Mode'
                    : data.recommendedTab === 'library'
                      ? 'Clause Library'
                      : data.recommendedTab === 'advisors'
                        ? 'CAs & Agents'
                        : 'X-Ray Analyzer'
            }`,
            onAction: () => {
              if (data.suggestedDocId) {
                onSelectSampleDoc(data.suggestedDocId);
              }
              onNavigateTab(data.recommendedTab);
            },
          },
        ]);
      } else {
        const lower = q.toLowerCase();
        const recTab: WorkspaceTab =
          lower.includes('ca') || lower.includes('advisor') || lower.includes('dsa') || lower.includes('seat')
            ? 'advisors'
            : lower.includes('fraud') || lower.includes('scam') || lower.includes('upi')
              ? 'fraud'
              : lower.includes('compare') || lower.includes('vs')
                ? 'compare'
                : lower.includes('job') || lower.includes('foreclos') || lower.includes('rate')
                  ? 'stress'
                  : lower.includes('clause') || lower.includes('library')
                    ? 'library'
                    : 'analyzer';

        setMood('curious');
        setChatHistory((prev) => [
          ...prev,
          {
            role: 'agent',
            text: `Got it — let's open ${recTab === 'advisors' ? 'CAs & Agents' : recTab} for that question. Want to filter by India, US, or UK/EU?`,
            actionLabel: 'Open Workspace',
            onAction: () => onNavigateTab(recTab),
          },
        ]);
      }
    } catch {
      setMood('alert');
      setChatHistory((prev) => [
        ...prev,
        {
          role: 'agent',
          text: 'Use the quick-select buttons above and I will configure your workspace right away.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            aria-label="clauseX-ray Financial Agent"
            className="mb-3 w-[410px] max-w-[calc(100vw-2.5rem)] bg-[#F3F0E6] border-[2px] border-[#111111] shadow-[6px_6px_0px_#111111] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#111111] text-[#F3F0E6] border-b-[1.5px] border-[#111111] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <RobotAvatar mood={mood} size={38} />
                <div className="min-w-0">
                  <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#F4F03A] font-bold">
                    X-Ray Financial Agent
                  </p>
                  <p className="text-xs text-[#E6E4DE] truncate">
                    Guided triage · Country &amp; CA router
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={resetWizard}
                  title="Restart questions"
                  className="p-1.5 text-[#E6E4DE] hover:text-[#F4F03A]"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleOpen(false)}
                  aria-label="Close Financial Agent"
                  className="p-1.5 text-[#E6E4DE] hover:text-[#F4F03A]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div ref={scrollRef} className="p-4 max-h-[410px] overflow-y-auto space-y-4">
              <AnimatePresence mode="wait">
                {step === 'root' && (
                  <motion.div
                    key="step-root"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111] leading-relaxed">
                      Hi, I&apos;m your clauseX-ray agent. Which feature or review do you need
                      right now?
                    </p>
                    <div className="space-y-2">
                      {[
                        {
                          label: 'X-Ray a loan, card, BG, or MSME agreement',
                          bg: 'bg-[#F4F03A]',
                          onClick: () => {
                            setMood('curious');
                            setStep('review_country');
                          },
                        },
                        {
                          label: 'Simulate job loss, foreclosure, or rate hike',
                          bg: 'bg-[#FFA8E4]',
                          onClick: () => {
                            setMood('scanning');
                            setStep('stress_worry');
                          },
                        },
                        {
                          label: 'Report unauthorized fraud & check ₹0/$0 liability',
                          bg: 'bg-[#6BE8F2]',
                          onClick: () => {
                            setMood('alert');
                            setStep('fraud_timing');
                          },
                        },
                        {
                          label: 'Consult a CA, Loan DSA, Wealth Advisor, or Partner Seat',
                          bg: 'bg-[#B9F0C6]',
                          onClick: () => {
                            setMood('happy');
                            setStep('advisors_choice');
                          },
                        },
                        {
                          label: 'Upload my own PDF / photo / contract text',
                          bg: 'bg-white',
                          onClick: () => {
                            onOpenUpload();
                            onToggleOpen(false);
                          },
                        },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={opt.onClick}
                          className={`w-full text-left px-3.5 py-2.5 ${opt.bg} border-[1.5px] border-[#111111] text-sm font-semibold text-[#111111] hover:bg-[#111111] hover:text-[#F4F03A] transition-colors flex items-center justify-between gap-2 blocks-btn`}
                        >
                          <span>{opt.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'review_country' && (
                  <motion.div
                    key="step-country"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">
                      Which country &amp; regulator applies to your agreement?
                    </p>
                    <div className="space-y-2">
                      {[
                        { code: 'IN' as const, label: 'India (RBI · IRDAI · HDFC / ICICI / SBI)' },
                        { code: 'US' as const, label: 'United States (CFPB · Reg Z · Chase / Amex)' },
                        { code: 'UK' as const, label: 'UK & EU (FCA Consumer Duty · GDPR · Barclays)' },
                      ].map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setSelectedCountry(c.code);
                            setStep('review_segment');
                          }}
                          className="w-full text-left px-3.5 py-2.5 bg-white border-[1.5px] border-[#111111] text-sm font-semibold hover:bg-[#F4F03A] flex items-center justify-between gap-2"
                        >
                          <span>{c.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'review_segment' && (
                  <motion.div
                    key="step-segment"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">
                      Are you reviewing this for Retail, a Startup / MSME, or Corporate / Commercial?
                    </p>
                    <div className="space-y-2">
                      {[
                        {
                          seg: 'retail' as const,
                          label: 'Retail Borrower (Personal Loan / Credit Card)',
                          docId: selectedCountry === 'US' ? 'chase-sapphire-card' : 'hdfc-personal-loan',
                        },
                        {
                          seg: 'startup_msme' as const,
                          label: 'Startups & MSME (Udyam Loan / Amex Business)',
                          docId: selectedCountry === 'US' ? 'amex-business-gold' : 'icici-msme-udyam',
                        },
                        {
                          seg: 'corporate_commercial' as const,
                          label: 'Corporate & Commercial (Bank Guarantee / Insurance / UK SME)',
                          docId: selectedCountry === 'UK' ? 'barclays-uk-sme' : 'sbi-bg-insurance',
                        },
                      ].map((item) => (
                        <button
                          key={item.seg}
                          type="button"
                          onClick={() => {
                            setSelectedDocId(item.docId);
                            onSelectSegment(item.seg);
                            onSelectSampleDoc(item.docId);
                            onNavigateTab('analyzer');
                            setMood('happy');
                            setStep('review_language');
                          }}
                          className="w-full text-left px-3.5 py-2.5 bg-white border-[1.5px] border-[#111111] text-sm font-semibold hover:bg-[#B9F0C6] flex items-center justify-between gap-2"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'review_language' && (
                  <motion.div
                    key="step-lang"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">
                      Loaded into the X-Ray Analyzer! Pick your spoken explanation language:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { code: 'en' as const, label: 'English' },
                        { code: 'hi' as const, label: 'हिन्दी (Hindi)' },
                        { code: 'ta' as const, label: 'தமிழ் (Tamil)' },
                        { code: 'te' as const, label: 'తెలుగు (Telugu)' },
                        { code: 'kn' as const, label: 'ಕನ್ನಡ (Kannada)' },
                        { code: 'mr' as const, label: 'मराठी (Marathi)' },
                      ].map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => {
                            onSelectSampleDoc(selectedDocId);
                            onSelectLanguage(lang.code);
                            onNavigateTab('analyzer');
                            onToggleOpen(false);
                          }}
                          className="px-3 py-2.5 bg-white border-[1.5px] border-[#111111] text-sm font-semibold hover:bg-[#F4F03A] text-left"
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'stress_worry' && (
                  <motion.div
                    key="step-stress"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">
                      Which worst-case scenario do you want to stress-test first?
                    </p>
                    <div className="space-y-2">
                      {[
                        { id: 'job-loss', label: 'Income pause / job loss (2 months)' },
                        { id: 'early-exit', label: 'Year-2 loan foreclosure' },
                        { id: 'rate-hike', label: 'Interest rate hike (+2.00%)' },
                        { id: 'margin-call', label: 'Collateral / rating drop (-15% margin call)' },
                      ].map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => {
                            onPreconfigureStress(sc.id);
                            onNavigateTab('stress');
                            onToggleOpen(false);
                          }}
                          className="w-full text-left px-3.5 py-2.5 bg-white border-[1.5px] border-[#111111] text-sm font-semibold hover:bg-[#FFA8E4] flex items-center justify-between gap-2"
                        >
                          <span>{sc.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'fraud_timing' && (
                  <motion.div
                    key="step-fraud-time"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">
                      How long ago did the unauthorized debit happen?
                    </p>
                    <div className="space-y-2">
                      {[
                        { hours: 12, label: 'Within 24 hours (Same day)' },
                        { hours: 48, label: 'Within 2–3 working days' },
                        { hours: 120, label: 'Between 4 and 7 working days' },
                        { hours: 216, label: 'Over 7 working days ago' },
                      ].map((item) => (
                        <button
                          key={item.hours}
                          type="button"
                          onClick={() => {
                            setFraudHours(item.hours);
                            setStep('fraud_otp');
                          }}
                          className="w-full text-left px-3.5 py-2.5 bg-white border-[1.5px] border-[#111111] text-sm font-semibold hover:bg-[#6BE8F2] flex items-center justify-between gap-2"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'fraud_otp' && (
                  <motion.div
                    key="step-fraud-otp"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">
                      Was an OTP/PIN entered or was it an unauthorized breach?
                    </p>
                    <div className="space-y-2">
                      {[
                        {
                          fault: 'third_party_no_otp' as const,
                          label: 'No OTP/PIN shared (Third-party / SIM-swap breach)',
                        },
                        {
                          fault: 'bank_breach' as const,
                          label: 'Bank system failure / internal unauthorized debit',
                        },
                        {
                          fault: 'shared_credentials' as const,
                          label: 'Tricked into sharing OTP / phishing link',
                        },
                      ].map((item) => (
                        <button
                          key={item.fault}
                          type="button"
                          onClick={() => {
                            onPreconfigureFraud({
                              jurisdiction: selectedCountry,
                              hoursElapsed: fraudHours,
                              faultSource: item.fault,
                            });
                            onNavigateTab('fraud');
                            onToggleOpen(false);
                          }}
                          className="w-full text-left px-3.5 py-2.5 bg-white border-[1.5px] border-[#111111] text-sm font-semibold hover:bg-[#B9F0C6] flex items-center justify-between gap-2"
                        >
                          <span>{item.label}</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {step === 'advisors_choice' && (
                  <motion.div
                    key="step-advisors"
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    className="space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111] leading-relaxed">
                      Would you like to book a Chartered Accountant / Loan DSA review, or explore
                      $49–$199/mo partner SaaS seats?
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateTab('advisors');
                        onToggleOpen(false);
                      }}
                      className="w-full px-4 py-2.5 bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.06em]"
                    >
                      Open CAs, Agents &amp; Partner Seats
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {chatHistory.length > 0 && (
                <div className="pt-3 border-t border-[#C9C5BA] space-y-2.5">
                  {chatHistory.map((turn, idx) => (
                    <div
                      key={idx}
                      className={`text-sm leading-relaxed p-3 border border-[#111111] ${
                        turn.role === 'user'
                          ? 'bg-[#111111] text-[#F3F0E6] ml-6'
                          : 'bg-white text-[#111111] mr-4'
                      }`}
                    >
                      <p>{turn.text}</p>
                      {turn.actionLabel && turn.onAction && (
                        <button
                          type="button"
                          onClick={turn.onAction}
                          className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F4F03A] border border-[#111111] text-[#111111] font-mono text-xs uppercase font-bold"
                        >
                          <span>{turn.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Free-form prompt */}
            <form
              onSubmit={handleAskCustom}
              className="p-3 bg-[#E6E4DE] border-t-[1.5px] border-[#111111] flex items-center gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask X-Ray Agent anything..."
                className="flex-1 text-sm text-[#111111] placeholder:text-[#2C2B27] px-3 py-2 bg-white border-[1.5px] border-[#111111] focus:outline-none"
              />
              <button
                type="submit"
                disabled={isSending || !chatInput.trim()}
                aria-label="Send message to X-Ray Agent"
                className="p-2.5 bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] disabled:opacity-40 blocks-btn"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Docked Blocks Trigger */}
      <motion.button
        type="button"
        onClick={() => onToggleOpen(!isOpen)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2.5 pl-3 pr-4 py-2.5 bg-[#111111] text-[#F4F03A] border-[2px] border-[#111111] shadow-[4px_4px_0px_#F4F03A] hover:shadow-[6px_6px_0px_#FF5A14] transition-shadow"
      >
        <RobotAvatar mood={isOpen ? 'happy' : mood} size={34} />
        <span className="font-mono text-xs uppercase tracking-[0.08em] font-bold whitespace-nowrap">
          {isOpen ? 'Hide Agent' : 'Ask X-Ray Bot'}
        </span>
      </motion.button>
    </div>
  );
}
