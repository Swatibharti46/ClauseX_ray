import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { computeDigitalFraudVerdict } from '../klaviate/knowledgeBase.js';
import type { JurisdictionCode } from '../klaviate/types.js';

interface FraudShieldViewProps {
  jurisdiction: JurisdictionCode;
  onChangeJurisdiction: (j: JurisdictionCode) => void;
  hoursElapsed: number;
  onChangeHours: (h: number) => void;
  faultSource: 'bank_breach' | 'third_party_no_otp' | 'shared_credentials';
  onChangeFaultSource: (f: 'bank_breach' | 'third_party_no_otp' | 'shared_credentials') => void;
}

export function FraudShieldView({
  jurisdiction,
  onChangeJurisdiction,
  hoursElapsed,
  onChangeHours,
  faultSource,
  onChangeFaultSource,
}: FraudShieldViewProps) {
  const [amount, setAmount] = useState<number>(85000);
  const [accountTier, setAccountTier] = useState<
    'retail_savings' | 'credit_card_or_od' | 'bsbda'
  >('retail_savings');
  const [copied, setCopied] = useState(false);

  const verdict = computeDigitalFraudVerdict({
    jurisdiction,
    hoursElapsed,
    amount: Math.max(0, amount),
    faultSource,
    accountTier,
  });

  function handleCopyEmail() {
    void navigator.clipboard.writeText(verdict.disputeEmail);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="space-y-6">
      <section className="bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] p-6 sm:p-8 space-y-2.5">
        <p className="text-xs sm:text-sm uppercase tracking-[0.12em] text-[#6BE8F2] font-semibold">
          Zero-Liability Engine · RBI 2017 · US Reg Z/E · UK PSR 2017
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          Digital Fraud &amp; Statutory Liability Shield
        </h1>
        <p className="text-base text-[#E6E4DE] max-w-3xl leading-relaxed">
          Map unauthorized UPI, card, or wire transactions directly against central-bank zero
          liability frameworks to prove your exact legal exposure and draft a formal dispute email.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-[#F3F0E6] border-[1.5px] border-[#111111] p-6 space-y-5">
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#2C2B27]">
              Country &amp; Central Bank Rules
            </label>
            <div className="grid grid-cols-3 border-[1.5px] border-[#111111] bg-white divide-x-[1.5px] divide-[#111111]">
              {[
                { code: 'IN' as const, label: 'India (RBI)' },
                { code: 'US' as const, label: 'US (CFPB)' },
                { code: 'UK' as const, label: 'UK (PSR)' },
              ].map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeJurisdiction(item.code)}
                  className={`py-2.5 px-2 text-xs sm:text-sm font-semibold transition-colors ${
                    jurisdiction === item.code
                      ? 'bg-[#111111] text-[#F4F03A]'
                      : 'text-[#111111] hover:bg-[#E6E4DE]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="fraud-amount" className="block text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#2C2B27]">
              Disputed Amount ({verdict.currencySymbol})
            </label>
            <input
              id="fraud-amount"
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-base tabular-nums bg-white border-[1.5px] border-[#111111] focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="fraud-hours" className="text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#2C2B27]">
                Reporting Delay
              </label>
              <span className="font-bold tabular-nums">
                {hoursElapsed} hrs ({(hoursElapsed / 24).toFixed(1)} days)
              </span>
            </div>
            <input
              id="fraud-hours"
              type="range"
              min={1}
              max={240}
              value={hoursElapsed}
              onChange={(e) => onChangeHours(Number(e.target.value))}
              className="w-full accent-[#111111]"
            />
            <div className="flex justify-between text-xs text-[#2C2B27]">
              <span>1 hr</span>
              <span className="bg-[#B9F0C6] px-2 py-0.5 border border-[#111111] text-[#111111] font-semibold">
                72h Zero-Liability Cutoff
              </span>
              <span>10 days</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#2C2B27]">
              Breach Source
            </label>
            <div className="space-y-2">
              {[
                {
                  id: 'third_party_no_otp' as const,
                  label: 'Third-party breach (No OTP/PIN shared)',
                },
                {
                  id: 'bank_breach' as const,
                  label: 'Bank system failure / unauthorized debit',
                },
                {
                  id: 'shared_credentials' as const,
                  label: 'Credentials or OTP entered on phishing page',
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeFaultSource(opt.id)}
                  className={`w-full text-left px-4 py-3 text-sm font-medium border-[1.5px] border-[#111111] blocks-btn ${
                    faultSource === opt.id
                      ? 'bg-[#111111] text-[#F4F03A]'
                      : 'bg-white text-[#111111] hover:bg-[#E6E4DE]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="acct-tier" className="block text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#2C2B27]">
              Account Type
            </label>
            <select
              id="acct-tier"
              value={accountTier}
              onChange={(e) =>
                setAccountTier(
                  e.target.value as 'retail_savings' | 'credit_card_or_od' | 'bsbda'
                )
              }
              className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-white border-[1.5px] border-[#111111]"
            >
              <option value="retail_savings">Savings / Retail Checking / UPI</option>
              <option value="credit_card_or_od">Credit Card / Overdraft / Business Current</option>
              <option value="bsbda">Basic Savings (BSBDA / Micro Account)</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                <h2 className="font-display text-xl font-bold">
                  Your Statutory Liability Verdict
                </h2>
              </div>
              <span className="text-xs sm:text-sm bg-[#6BE8F2] px-3 py-1 border border-[#111111] font-semibold">
                {verdict.citation}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                className={`p-4 border-[1.5px] border-[#111111] space-y-1 ${
                  verdict.liabilityAmount === 0 ? 'bg-[#B9F0C6]' : 'bg-[#F4F03A]'
                }`}
              >
                <p className="text-xs uppercase font-bold">
                  Your Legal Liability
                </p>
                <motion.p
                  key={verdict.liabilityAmount}
                  initial={{ opacity: 0.4, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-3xl font-bold tabular-nums"
                >
                  {verdict.currencySymbol}
                  {verdict.liabilityAmount.toLocaleString(
                    jurisdiction === 'IN' ? 'en-IN' : jurisdiction === 'UK' ? 'en-GB' : 'en-US'
                  )}
                </motion.p>
                <p className="text-sm font-semibold">{verdict.tierLabel}</p>
              </div>

              <div className="p-4 bg-white border-[1.5px] border-[#111111] space-y-1">
                <p className="text-xs uppercase font-bold text-[#2C2B27]">
                  Bank Must Reverse
                </p>
                <p className="text-3xl font-bold tabular-nums">
                  {verdict.currencySymbol}
                  {Math.max(0, amount - verdict.liabilityAmount).toLocaleString(
                    jurisdiction === 'IN' ? 'en-IN' : jurisdiction === 'UK' ? 'en-GB' : 'en-US'
                  )}
                </p>
                <p className="text-sm text-[#2C2B27]">{verdict.resolutionWindow}</p>
              </div>
            </div>

            <p className="text-[15px] text-[#111111] leading-relaxed">{verdict.explanation}</p>
          </div>

          <div className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm uppercase tracking-[0.08em] font-bold">
                Formal Dispute &amp; Reversal Email
              </h3>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#111111] text-[#F4F03A] border border-[#111111] blocks-btn"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy Dispute Email'}</span>
              </button>
            </div>
            <pre className="p-4 bg-white border-[1.5px] border-[#111111] text-sm whitespace-pre-wrap leading-relaxed">
              {verdict.disputeEmail}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}
