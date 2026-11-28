import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Briefcase, Building2, Calendar, CheckCircle2, FileCheck2, ShieldCheck, Users } from 'lucide-react';
import { ADVISOR_PROFILES, SAAS_PARTNER_TIERS } from '../klaviate/knowledgeBase.js';
import type { AdvisorProfile, DocumentAnalysis, JurisdictionCode, SaasPartnerTier } from '../klaviate/types.js';

interface AdvisorsPartnersViewProps {
  documents: DocumentAnalysis[];
  activeDocId: string;
  onSelectCorporateDoc: (docId: string) => void;
}

export function AdvisorsPartnersView({
  documents,
  activeDocId,
  onSelectCorporateDoc,
}: AdvisorsPartnersViewProps) {
  const [countryFilter, setCountryFilter] = useState<JurisdictionCode | 'ALL'>('ALL');
  const [selectedAdvisor, setSelectedAdvisor] = useState<AdvisorProfile | null>(null);
  const [bookingSlot, setBookingSlot] = useState('Tomorrow · 11:00 AM');
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookedConfirm, setBookedConfirm] = useState<string | null>(null);
  const [activatedTier, setActivatedTier] = useState<SaasPartnerTier | null>(null);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? documents[0]!;

  const filteredAdvisors = ADVISOR_PROFILES.filter(
    (adv) => countryFilter === 'ALL' || adv.jurisdictions.includes(countryFilter)
  );

  function handleConfirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAdvisor) return;
    setBookedConfirm(
      `Consultation confirmed with ${selectedAdvisor.name} (${bookingSlot}) · Attached: ${activeDoc.bank} (${activeDoc.productType}).`
    );
    setSelectedAdvisor(null);
    setBookingNotes('');
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] p-6 sm:p-8 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <p className="text-xs sm:text-sm uppercase tracking-[0.12em] text-[#F4F03A] font-semibold">
              Advisory Network · B2B2C Partner SaaS ($49–$199/mo) · Commercial Suite
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Consult Chartered Accountants, Loan DSAs &amp; Startup Mentors — Just In Case
            </h1>
            <p className="text-base text-[#E6E4DE] leading-relaxed">
              When AI spots a ₹45L cross-default or unconditional Bank Guarantee trap, hand off the
              redlined contract to a verified CA, debt broker, or wealth advisor—or license
              clauseX-ray seats for your firm.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectCorporateDoc('sbi-bg-insurance')}
              className="px-4 py-3 text-xs sm:text-sm uppercase tracking-[0.06em] bg-[#F4F03A] text-[#111111] font-bold border border-[#111111] hover:bg-[#B9F0C6] blocks-btn"
            >
              Inspect Bank Guarantee &amp; Insurance Suite
            </button>
          </div>
        </div>
      </section>

      {/* Commercial & Corporate Suite Spotlight (Notes #1, #2, #8, #10) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            bg: 'bg-[#A9A2E0]',
            tag: 'Commercial Suite · BG',
            title: 'Bank Guarantees & Unconditional Encashment',
            desc: 'Detects hair-trigger first-demand payment wording and builds 15-day documentary cure riders.',
            docId: 'sbi-bg-insurance',
          },
          {
            bg: 'bg-[#FFA8E4]',
            tag: 'Corporate Risk · Margin',
            title: 'Risk & Margin Top-Up Requirements',
            desc: 'Flags 48-hour rating-dip cash margin calls & 15% working-capital drawing-power freezes.',
            docId: 'icici-msme-udyam',
          },
          {
            bg: 'bg-[#B9F0C6]',
            tag: 'SME Insurance · Endorsement',
            title: 'Agreed Bank Clauses (Insurance)',
            desc: 'Prevents banks from diverting factory fire/damage insurance payouts toward unmatured debt.',
            docId: 'sbi-bg-insurance',
          },
        ].map((card) => (
          <div
            key={card.title}
            className={`${card.bg} text-[#111111] border-[1.5px] border-[#111111] p-5 sm:p-6 flex flex-col justify-between gap-4`}
          >
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.08em] font-bold">
                {card.tag}
              </p>
              <h2 className="font-display text-xl font-bold">{card.title}</h2>
              <p className="text-[15px] leading-relaxed">{card.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectCorporateDoc(card.docId)}
              className="self-start px-3.5 py-2 text-xs uppercase tracking-[0.06em] font-bold bg-[#111111] text-[#F3F0E6] hover:bg-white hover:text-[#111111] border border-[#111111] blocks-btn"
            >
              Open Sample Audit
            </button>
          </div>
        ))}
      </section>

      {/* Booking Confirmation Toast */}
      <AnimatePresence>
        {bookedConfirm && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 bg-[#B9F0C6] border-[1.5px] border-[#111111] flex items-center justify-between gap-3 text-xs font-medium text-[#111111]"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {bookedConfirm}
            </span>
            <button
              type="button"
              onClick={() => setBookedConfirm(null)}
              className="font-mono uppercase underline"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Consult Human Specialists Directory */}
      <section className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              Consult Verified CAs, Loan DSAs &amp; Wealth Advisors
            </h2>
            <p className="text-sm text-[#2C2B27]">
              Attach your redacted X-Ray report for same-day human review and bank RM negotiation.
            </p>
          </div>

          <div className="flex items-center border-[1.5px] border-[#111111] bg-white divide-x-[1.5px] divide-[#111111] self-start">
            {[
              { code: 'ALL' as const, label: 'All Markets' },
              { code: 'IN' as const, label: 'India' },
              { code: 'US' as const, label: 'US' },
              { code: 'UK' as const, label: 'UK & EU' },
            ].map((tab) => (
              <button
                key={tab.code}
                type="button"
                onClick={() => setCountryFilter(tab.code)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.06em] ${
                  countryFilter === tab.code ? 'bg-[#111111] text-[#F4F03A]' : 'text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAdvisors.map((adv) => (
            <div
              key={adv.id}
              className="bg-white border-[1.5px] border-[#111111] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs uppercase tracking-[0.06em] px-2.5 py-1 border border-[#111111] font-bold"
                    style={{ backgroundColor: adv.accentColor }}
                  >
                    {adv.role}
                  </span>
                  <span className="text-sm tabular-nums text-[#2C2B27] font-medium">
                    {adv.jurisdictions.join(' · ')} · {adv.reviewsCount} reviews
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#111111]">{adv.name}</h3>
                <p className="text-[15px] text-[#2C2B27] leading-relaxed">{adv.specialty}</p>
              </div>

              <div className="pt-3 border-t border-[#C9C5BA] flex items-center justify-between gap-3">
                <div className="text-sm tabular-nums">
                  <span className="font-bold text-[#111111]">{adv.feeLabel}</span>
                  <span className="text-[#2C2B27]"> · {adv.turnaround}</span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedAdvisor(adv)}
                  className="px-4 py-2 text-xs sm:text-sm uppercase tracking-[0.06em] font-bold bg-[#111111] text-[#F3F0E6] hover:bg-[#F4F03A] hover:text-[#111111] border border-[#111111] blocks-btn"
                >
                  Book Consultation
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* B2B2C SaaS Seats ($49 - $199/month) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.1em] font-bold text-[#2C2B27]">
              B2B2C Partner Program
            </p>
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              Partner SaaS Seats for CAs, Loan DSAs, Wealth Advisors &amp; Incubators
            </h2>
          </div>
          <span className="text-sm font-medium text-[#2C2B27]">
            Monthly MSME / Udyam &amp; Bank Guarantee review seats ($49–$199/mo)
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {SAAS_PARTNER_TIERS.map((tier) => {
            const isSelected = activatedTier?.id === tier.id;
            return (
              <div
                key={tier.id}
                className="border-[1.5px] border-[#111111] p-6 flex flex-col justify-between gap-5"
                style={{ backgroundColor: tier.accentBg }}
              >
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm uppercase tracking-[0.06em] font-bold">
                    {tier.audienceTitle}
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold tabular-nums">
                      ${tier.priceMonthly}
                    </span>
                    <span className="text-sm text-[#2C2B27]">/ month</span>
                  </div>
                  <p className="text-sm font-bold border-y border-[#111111] py-2">
                    {tier.monthlySeats} · {tier.docQuota}
                  </p>
                  <ul className="space-y-2.5 text-[15px]">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <FileCheck2 className="w-4 h-4 shrink-0 mt-1" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setActivatedTier(tier)}
                  className={`w-full py-3 text-xs sm:text-sm uppercase tracking-[0.06em] font-bold border-[1.5px] border-[#111111] blocks-btn ${
                    isSelected
                      ? 'bg-[#B9F0C6] text-[#111111]'
                      : 'bg-[#111111] text-[#F3F0E6] hover:bg-white hover:text-[#111111]'
                  }`}
                >
                  {isSelected ? 'Partner Seat Request Saved' : `Select $${tier.priceMonthly}/mo Seat`}
                </button>
              </div>
            );
          })}
        </div>

        {activatedTier && (
          <div className="p-4 bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#F4F03A]" />
              <span>
                Selected <strong>{activatedTier.audienceTitle}</strong> (${activatedTier.priceMonthly}/mo ·{' '}
                {activatedTier.monthlySeats}). Partner onboarding pack includes bulk MSME/BG upload
                API &amp; zero-retention PII audit log.
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActivatedTier(null)}
              className="uppercase font-bold text-[#F4F03A] underline"
            >
              Clear
            </button>
          </div>
        )}
      </section>

      {/* Consultation Booking Modal */}
      <AnimatePresence>
        {selectedAdvisor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#111111]/75 flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handleConfirmBooking}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="w-full max-w-lg bg-[#F3F0E6] border-[2px] border-[#111111] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.08em] font-bold text-[#2C2B27]">
                    {selectedAdvisor.role}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#111111]">
                    Book Review with {selectedAdvisor.name}
                  </h3>
                </div>
                <span className="text-sm font-bold bg-[#F4F03A] px-2.5 py-1 border border-[#111111]">
                  {selectedAdvisor.feeLabel}
                </span>
              </div>

              <div className="p-3.5 bg-white border border-[#111111] text-sm space-y-1">
                <p className="text-xs uppercase font-bold text-[#2C2B27]">
                  Attached Redacted Document
                </p>
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  {activeDoc.title} ({activeDoc.piiRedactedCount} PII fields masked)
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm uppercase tracking-[0.06em] font-bold flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  <span>Preferred Review Slot</span>
                </label>
                <select
                  value={bookingSlot}
                  onChange={(e) => setBookingSlot(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] bg-white border-[1.5px] border-[#111111]"
                >
                  <option>Today · 5:30 PM (Express)</option>
                  <option>Tomorrow · 11:00 AM</option>
                  <option>Tomorrow · 4:00 PM</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs sm:text-sm uppercase tracking-[0.06em] font-bold flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  <span>Questions for your advisor</span>
                </label>
                <textarea
                  rows={3}
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="E.g. Can we remove the 4% foreclosure lock-in or cross-default lien before signing?"
                  className="w-full p-3 text-[15px] bg-white border-[1.5px] border-[#111111]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAdvisor(null)}
                  className="px-4 py-2.5 text-sm uppercase font-semibold border-[1.5px] border-[#111111] bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 text-sm uppercase font-bold bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] inline-flex items-center gap-1.5"
                >
                  <Users className="w-4 h-4" />
                  <span>Confirm Consultation</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
