import { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  BANK_OPTIONS,
  CLAUSE_LIBRARY,
  COUNTRY_OPTIONS,
  REGULATORY_GRAPH,
  SEGMENT_LABELS,
} from '../klaviate/knowledgeBase.js';
import type {
  ClauseLibraryItem,
  CustomerSegment,
  JurisdictionCode,
  ProductType,
  TaxonomyCategory,
} from '../klaviate/types.js';

const STORAGE_KEY = 'clausexray_custom_clauses_v1';

const PRODUCT_TYPES: ProductType[] = [
  'Personal Loan',
  'Credit Card',
  'MSME / Udyam Loan',
  'Bank Guarantee',
  'Agreed Bank Clause (Insurance)',
];

const TAXONOMY_CATEGORIES: TaxonomyCategory[] = [
  'Interest Reset & Benchmark',
  'Prepayment & Foreclosure Penalty',
  'Cross-Default & Collateral Lien',
  'Penal Charges & Compounding',
  'Digital Fraud & Liability',
  'Unilateral Modification & Deemed Consent',
  'Margin Requirement & Bank Guarantee',
  'Dispute Resolution & Arbitral Seat',
];

const EXTRA_MARKET_BANKS: Record<JurisdictionCode, string[]> = {
  IN: ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank', 'Kotak Mahindra Bank'],
  US: ['JPMorgan Chase', 'American Express', 'Bank of America', 'Citibank', 'Silicon Valley Commercial'],
  UK: ['Barclays Bank UK', 'HSBC UK', 'Lloyds Bank', 'NatWest Commercial', 'Revolut Business'],
};

function defaultCitationForMarket(market: JurisdictionCode): string {
  const match = REGULATORY_GRAPH.find((r) => r.jurisdiction === market);
  return match ? `${match.circularCode}` : 'Local Central Bank Fair Practices Code';
}

function slugifyPart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

function loadCustomClauses(): ClauseLibraryItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ClauseLibraryItem[]) : [];
  } catch {
    return [];
  }
}

export function ClauseLibraryView() {
  const [customClauses, setCustomClauses] = useState<ClauseLibraryItem[]>(() => loadCustomClauses());
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState<JurisdictionCode | 'ALL'>('ALL');
  const [bankFilter, setBankFilter] = useState<string>('ALL');
  const [segmentFilter, setSegmentFilter] = useState<CustomerSegment | 'ALL'>('ALL');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  // Add Clause Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [formMarket, setFormMarket] = useState<JurisdictionCode>('IN');
  const [formSegment, setFormSegment] = useState<CustomerSegment>('startup_msme');
  const [formBank, setFormBank] = useState<string>('HDFC Bank');
  const [useCustomBank, setUseCustomBank] = useState(false);
  const [customBankName, setCustomBankName] = useState('');
  const [formProductType, setFormProductType] = useState<ProductType>('MSME / Udyam Loan');
  const [formCategory, setFormCategory] = useState<TaxonomyCategory>('Penal Charges & Compounding');
  const [formTitle, setFormTitle] = useState('');
  const [formPredatoryText, setFormPredatoryText] = useState('');
  const [formTrapSignal, setFormTrapSignal] = useState('');
  const [formStandardText, setFormStandardText] = useState('');
  const [formCitation, setFormCitation] = useState(() => defaultCitationForMarket('IN'));
  const [formWorstCase, setFormWorstCase] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customClauses));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [customClauses]);

  const allClauses = useMemo(() => [...customClauses, ...CLAUSE_LIBRARY], [customClauses]);

  const availableFilterBanks = useMemo(() => {
    const names = new Set<string>(BANK_OPTIONS.map((b) => b.name));
    for (const item of allClauses) {
      if (countryFilter === 'ALL' || item.jurisdiction === countryFilter) {
        names.add(item.bank);
      }
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [allClauses, countryFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allClauses.filter((item) => {
      if (countryFilter !== 'ALL' && item.jurisdiction !== countryFilter) return false;
      if (bankFilter !== 'ALL' && item.bank !== bankFilter) return false;
      if (segmentFilter !== 'ALL' && item.segment !== segmentFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.bank.toLowerCase().includes(q) ||
        item.taxonomyCategory.toLowerCase().includes(q) ||
        item.predatoryText.toLowerCase().includes(q) ||
        item.standardFairText.toLowerCase().includes(q) ||
        item.lawCitation.toLowerCase().includes(q) ||
        item.productType.toLowerCase().includes(q)
      );
    });
  }, [allClauses, search, countryFilter, bankFilter, segmentFilter]);

  function handleCopySeoUrl(slug: string) {
    void navigator.clipboard.writeText(`https://clausex-ray.io/clauses/${slug}`);
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug(null), 1600);
  }

  function openAddModalWithActiveFilters() {
    const targetMarket: JurisdictionCode = countryFilter !== 'ALL' ? countryFilter : 'IN';
    const targetSegment: CustomerSegment = segmentFilter !== 'ALL' ? segmentFilter : 'startup_msme';
    const marketBanks = EXTRA_MARKET_BANKS[targetMarket];
    const targetBank =
      bankFilter !== 'ALL' && marketBanks.includes(bankFilter)
        ? bankFilter
        : bankFilter !== 'ALL'
          ? bankFilter
          : marketBanks[0]!;

    setFormMarket(targetMarket);
    setFormSegment(targetSegment);
    if (marketBanks.includes(targetBank)) {
      setUseCustomBank(false);
      setFormBank(targetBank);
      setCustomBankName('');
    } else {
      setUseCustomBank(true);
      setCustomBankName(targetBank);
    }
    setFormCitation(defaultCitationForMarket(targetMarket));
    setFormError(null);
    setIsAddOpen(true);
  }

  function handleMarketSelectInModal(market: JurisdictionCode) {
    setFormMarket(market);
    const banks = EXTRA_MARKET_BANKS[market];
    if (!useCustomBank) {
      setFormBank(banks[0]!);
    }
    setFormCitation(defaultCitationForMarket(market));
  }

  function handleFillTemplate() {
    const resolvedBank = useCustomBank ? customBankName.trim() || 'Partner Bank' : formBank;
    const currency = formMarket === 'IN' ? '₹' : formMarket === 'UK' ? '£' : '$';
    const sampleAmount = formMarket === 'IN' ? '₹42,000' : formMarket === 'UK' ? '£1,850' : '$2,400';

    if (formSegment === 'corporate_commercial') {
      setFormTitle(`${resolvedBank} — Uncapped Margin Call & Auto-Renewal Fee`);
      setFormProductType('Bank Guarantee');
      setFormCategory('Margin Requirement & Bank Guarantee');
      setFormPredatoryText(
        `Bank may demand 100% cash collateral top-up within 24 hours on any internal rating review, and automatically renew annual facility fees without borrower confirmation.`
      );
      setFormTrapSignal('"within 24 hours" + "internal rating review"');
      setFormStandardText(
        `Margin top-up requires objective external downgrade notice with 15 business days cure period; annual renewal fee applies only upon signed continuation consent.`
      );
      setFormWorstCase(`Prevents emergency ${sampleAmount}0 liquidity freeze and silent fee lock-in`);
    } else if (formSegment === 'startup_msme') {
      setFormTitle(`${resolvedBank} — Sudden Credit Line Freeze Without Notice`);
      setFormProductType('MSME / Udyam Loan');
      setFormCategory('Unilateral Modification & Deemed Consent');
      setFormPredatoryText(
        `Lender reserves the right to reduce sanctioned working capital limits or alter spread margins with immediate effect via website notice alone.`
      );
      setFormTrapSignal('"immediate effect" + "website notice alone"');
      setFormStandardText(
        `Any non-default limit revision requires 30 calendar days prior written notice by email/SMS with documented credit underwriting rationale.`
      );
      setFormWorstCase(`Protects ${currency} working capital payroll cycles from overnight cuts`);
    } else {
      setFormTitle(`${resolvedBank} — Bundled Credit Insurance & Deemed Consent`);
      setFormProductType('Personal Loan');
      setFormCategory('Unilateral Modification & Deemed Consent');
      setFormPredatoryText(
        `By signing this sanction letter, Borrower automatically consents to third-party loan shield insurance financed into principal unless opted out within 24 hours.`
      );
      setFormTrapSignal('"automatically consents" + "financed into principal"');
      setFormStandardText(
        `Optional insurance requires explicit separate affirmative opt-in signature and may never be bundled into loan disbursement principal.`
      );
      setFormWorstCase(`Saves ${sampleAmount} in hidden financed insurance premiums + interest`);
    }
    setFormError(null);
  }

  function handleSaveNewClause(e: React.FormEvent) {
    e.preventDefault();
    const resolvedBank = (useCustomBank ? customBankName : formBank).trim();
    if (!resolvedBank) {
      setFormError('Please select a bank or enter a custom bank name.');
      return;
    }
    if (!formTitle.trim()) {
      setFormError('Please enter a descriptive clause title.');
      return;
    }
    if (!formPredatoryText.trim() || !formStandardText.trim()) {
      setFormError('Please provide both the predatory phrasing and the compliant phrasing.');
      return;
    }

    const marketPrefix = formMarket === 'IN' ? 'india' : formMarket === 'US' ? 'us' : 'uk';
    const slug = `${marketPrefix}/${slugifyPart(resolvedBank)}-${slugifyPart(formTitle)}`;

    const newItem: ClauseLibraryItem = {
      id: `custom-${Date.now()}`,
      jurisdiction: formMarket,
      bank: resolvedBank,
      segment: formSegment,
      productType: formProductType,
      taxonomyCategory: formCategory,
      seoSlug: slug,
      title: formTitle.trim(),
      bankPattern: `${resolvedBank} · ${SEGMENT_LABELS[formSegment]}`,
      predatoryText: formPredatoryText.trim(),
      standardFairText: formStandardText.trim(),
      trapSignal: formTrapSignal.trim() || 'Unilateral discretionary wording',
      lawCitation: formCitation.trim() || defaultCitationForMarket(formMarket),
      worstCaseExample: formWorstCase.trim() || 'Prevents hidden penalties and asymmetric exit costs',
      isCustom: true,
    };

    setCustomClauses((prev) => [newItem, ...prev]);

    // Ensure active filters do not hide the newly added clause
    if (countryFilter !== 'ALL' && countryFilter !== newItem.jurisdiction) {
      setCountryFilter(newItem.jurisdiction);
    }
    if (segmentFilter !== 'ALL' && segmentFilter !== newItem.segment) {
      setSegmentFilter(newItem.segment);
    }
    if (bankFilter !== 'ALL' && bankFilter !== newItem.bank) {
      setBankFilter(newItem.bank);
    }

    setBannerMessage(
      `Added "${newItem.title}" under ${newItem.bank} · ${SEGMENT_LABELS[newItem.segment]} (${newItem.jurisdiction}).`
    );

    // Reset text fields for next entry
    setFormTitle('');
    setFormPredatoryText('');
    setFormTrapSignal('');
    setFormStandardText('');
    setFormWorstCase('');
    setFormError(null);
    setIsAddOpen(false);
  }

  function handleDeleteCustomClause(id: string) {
    setCustomClauses((prev) => prev.filter((item) => item.id !== id));
    setBannerMessage('Removed custom clause from library.');
  }

  return (
    <div className="space-y-6 font-body">
      {/* Header & Search Controls */}
      <section className="bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
          <div className="space-y-2.5 max-w-3xl">
            <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.12em] text-[#F4F03A] font-semibold">
              Public SEO Clause Index · Standard vs. Predatory
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F3F0E6] leading-[1.15]">
              Interactive Clause Library by Bank, Market &amp; Segment
            </h1>
            <p className="text-base sm:text-[17px] text-[#EAE7DE] leading-relaxed font-normal">
              Search real-world predatory clauses across banks, customer segments, and regulatory markets—or
              add your own benchmark clause directly into the index.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="font-mono text-sm font-semibold bg-[#1C1C1B] border-[1.5px] border-[#4A4842] px-4 py-2.5 text-[#B9F0C6] whitespace-nowrap">
              {filtered.length} Indexed Clauses
            </span>
            <button
              type="button"
              onClick={openAddModalWithActiveFilters}
              className="blocks-btn inline-flex items-center gap-2 bg-[#F4F03A] text-[#111111] hover:bg-[#D7F246] border-[1.5px] border-[#F4F03A] px-5 py-2.5 text-sm sm:text-base font-bold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F03A]"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
              <span>+ Add Clause</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-2">
          <div className="md:col-span-5 space-y-1.5">
            <label
              htmlFor="clause-search"
              className="block font-mono text-xs uppercase tracking-[0.08em] text-[#D8D4C8] font-semibold"
            >
              Search Clauses, Citations or Traps
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#4A4842] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="clause-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search penal interest, cross-default, GDPR, BG..."
                className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-[15px] font-medium bg-[#F3F0E6] text-[#111111] placeholder:text-[#4A4842] border-[1.5px] border-[#F3F0E6] focus:outline-none focus:ring-2 focus:ring-[#F4F03A]"
              />
            </div>
          </div>

          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="filter-bank"
              className="block font-mono text-xs uppercase tracking-[0.08em] text-[#D8D4C8] font-semibold"
            >
              Bank
            </label>
            <select
              id="filter-bank"
              aria-label="Filter by bank"
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value)}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-[15px] font-medium bg-[#F3F0E6] text-[#111111] border-[1.5px] border-[#F3F0E6] focus:outline-none focus:ring-2 focus:ring-[#F4F03A]"
            >
              <option value="ALL">All Banks</option>
              {availableFilterBanks.map((bankName) => (
                <option key={bankName} value={bankName}>
                  {bankName}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="filter-segment"
              className="block font-mono text-xs uppercase tracking-[0.08em] text-[#D8D4C8] font-semibold"
            >
              Segment
            </label>
            <select
              id="filter-segment"
              aria-label="Filter by segment"
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value as CustomerSegment | 'ALL')}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-[15px] font-medium bg-[#F3F0E6] text-[#111111] border-[1.5px] border-[#F3F0E6] focus:outline-none focus:ring-2 focus:ring-[#F4F03A]"
            >
              <option value="ALL">All Segments</option>
              {(Object.keys(SEGMENT_LABELS) as CustomerSegment[]).map((seg) => (
                <option key={seg} value={seg}>
                  {SEGMENT_LABELS[seg]}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label
              htmlFor="filter-market"
              className="block font-mono text-xs uppercase tracking-[0.08em] text-[#F4F03A] font-semibold"
            >
              Market
            </label>
            <select
              id="filter-market"
              aria-label="Filter by market"
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value as JurisdictionCode | 'ALL')}
              className="w-full min-h-[46px] px-3.5 py-2.5 text-[15px] bg-[#F4F03A] text-[#111111] font-bold border-[1.5px] border-[#F4F03A] focus:outline-none"
            >
              <option value="ALL">All Markets</option>
              <option value="IN">India (RBI)</option>
              <option value="US">US (CFPB)</option>
              <option value="UK">UK/EU (FCA)</option>
            </select>
          </div>
        </div>
      </section>

      {bannerMessage && (
        <div className="bg-[#B9F0C6] border-[1.5px] border-[#111111] px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-[15px] font-semibold text-[#111111]">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{bannerMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-sm font-mono font-bold underline underline-offset-4 text-[#111111] shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-[#111111]">No matching clauses found</p>
          <p className="text-base text-[#2C2B27] max-w-xl mx-auto leading-relaxed">
            No indexed clause matches your current Market, Bank, or Segment filters yet. You can add a new
            clause for this combination or reset filters.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={openAddModalWithActiveFilters}
              className="blocks-btn inline-flex items-center gap-2 bg-[#F4F03A] text-[#111111] border-[1.5px] border-[#111111] px-5 py-2.5 text-[15px] font-bold"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ Add Clause for This Filter</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCountryFilter('ALL');
                setBankFilter('ALL');
                setSegmentFilter('ALL');
              }}
              className="blocks-btn inline-flex items-center gap-2 bg-[#E6E4DE] text-[#111111] border-[1.5px] border-[#111111] px-5 py-2.5 text-[15px] font-semibold"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <section className="space-y-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-[#F3F0E6] border-[1.5px] border-[#111111] p-6 sm:p-7 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:text-sm uppercase tracking-[0.05em] text-[#2C2B27] font-medium">
                    <span className="font-bold text-[#111111]">{item.bank}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.jurisdiction === 'IN'
                        ? 'India (RBI)'
                        : item.jurisdiction === 'US'
                          ? 'US (CFPB)'
                          : 'UK/EU (FCA)'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{SEGMENT_LABELS[item.segment]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.productType}</span>
                    {item.isCustom && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#111111] underline decoration-2 decoration-[#F4F03A] underline-offset-4">
                          Custom Entry
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111111] leading-snug">
                    {item.title}
                  </h2>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                  <span className="font-mono text-xs sm:text-sm bg-[#6E8BFF] text-[#111111] px-3 py-1.5 border-[1.5px] border-[#111111] font-bold">
                    {item.lawCitation}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopySeoUrl(item.seoSlug)}
                      className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm font-medium text-[#2C2B27] hover:text-[#111111]"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>/clauses/{item.seoSlug}</span>
                      {copiedSlug === item.seoSlug ? (
                        <Check className="w-4 h-4 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {item.isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomClause(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#111111] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#FDEAE7] border-[1.5px] border-[#111111] flex flex-col">
                  <div className="px-4 py-2.5 bg-[#FF6B57] border-b-[1.5px] border-[#111111] flex items-center gap-2 font-mono text-xs sm:text-sm uppercase font-bold tracking-[0.05em] text-[#111111]">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>Predatory Bank Phrasing</span>
                  </div>
                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <p className="font-body text-[15px] sm:text-base font-medium text-[#111111] leading-relaxed">
                      {item.predatoryText}
                    </p>
                    <p className="font-mono text-xs sm:text-sm font-semibold text-[#111111] pt-2.5 border-t-[1.5px] border-[#111111]/25">
                      Trap signal: {item.trapSignal}
                    </p>
                  </div>
                </div>

                <div className="bg-[#ECFBF0] border-[1.5px] border-[#111111] flex flex-col">
                  <div className="px-4 py-2.5 bg-[#B9F0C6] border-b-[1.5px] border-[#111111] flex items-center gap-2 font-mono text-xs sm:text-sm uppercase font-bold tracking-[0.05em] text-[#111111]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Standard / Regulator-Compliant Phrasing</span>
                  </div>
                  <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                    <p className="font-body text-[15px] sm:text-base font-medium text-[#111111] leading-relaxed">
                      {item.standardFairText}
                    </p>
                    <p className="font-mono text-xs sm:text-sm font-semibold text-[#111111] pt-2.5 border-t-[1.5px] border-[#111111]/25">
                      Avoids: {item.worstCaseExample}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* + Add Clause Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 bg-[#111111]/80 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-clause-heading"
              className="w-full max-w-3xl bg-[#F3F0E6] text-[#111111] border-[2px] border-[#111111] my-6"
            >
              <div className="bg-[#111111] text-[#F3F0E6] px-6 py-4 flex items-center justify-between gap-4 border-b-[1.5px] border-[#111111]">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#F4F03A] font-semibold">
                    Clause Library Builder · Bank, Market &amp; Segment
                  </p>
                  <h2 id="add-clause-heading" className="font-display text-xl sm:text-2xl font-bold">
                    Add New Standard vs. Predatory Clause
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  aria-label="Close modal"
                  className="p-2 text-[#F3F0E6] hover:text-[#F4F03A] border border-[#3A3A38]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveNewClause} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                {/* 1. Market Selection */}
                <div className="space-y-2">
                  <span className="block font-mono text-xs uppercase tracking-[0.08em] font-bold text-[#111111]">
                    1. Select Regulatory Market
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {COUNTRY_OPTIONS.map((opt) => {
                      const active = formMarket === opt.code;
                      return (
                        <button
                          key={opt.code}
                          type="button"
                          onClick={() => handleMarketSelectInModal(opt.code)}
                          className={`p-3 text-left border-[1.5px] border-[#111111] transition-colors ${
                            active
                              ? 'bg-[#F4F03A] text-[#111111]'
                              : 'bg-[#E6E4DE] text-[#111111] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          <div className="text-[15px] font-bold">{opt.label}</div>
                          <div className="font-mono text-xs text-[#2C2B27]">{opt.regulator}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Segment Selection */}
                <div className="space-y-2">
                  <span className="block font-mono text-xs uppercase tracking-[0.08em] font-bold text-[#111111]">
                    2. Select Customer Segment
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(Object.keys(SEGMENT_LABELS) as CustomerSegment[]).map((seg) => {
                      const active = formSegment === seg;
                      return (
                        <button
                          key={seg}
                          type="button"
                          onClick={() => setFormSegment(seg)}
                          className={`px-3.5 py-3 text-left border-[1.5px] border-[#111111] text-[15px] font-bold transition-colors ${
                            active
                              ? 'bg-[#111111] text-[#F4F03A]'
                              : 'bg-[#E6E4DE] text-[#111111] hover:bg-[#FFFFFF]'
                          }`}
                        >
                          {SEGMENT_LABELS[seg]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Bank Selection */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs uppercase tracking-[0.08em] font-bold text-[#111111]">
                      3. Select Bank or Add Custom Institution
                    </span>
                    <button
                      type="button"
                      onClick={handleFillTemplate}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold bg-[#B9F0C6] text-[#111111] border border-[#111111] px-2.5 py-1 hover:bg-[#9BE6AD]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Prefill Market Example</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {EXTRA_MARKET_BANKS[formMarket].map((bankName) => {
                      const active = !useCustomBank && formBank === bankName;
                      return (
                        <button
                          key={bankName}
                          type="button"
                          onClick={() => {
                            setUseCustomBank(false);
                            setFormBank(bankName);
                          }}
                          className={`px-3.5 py-2 text-sm font-semibold border-[1.5px] border-[#111111] transition-colors ${
                            active
                              ? 'bg-[#6E8BFF] text-[#111111]'
                              : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E6E4DE]'
                          }`}
                        >
                          {bankName}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setUseCustomBank(true)}
                      className={`px-3.5 py-2 text-sm font-semibold border-[1.5px] border-[#111111] transition-colors ${
                        useCustomBank
                          ? 'bg-[#FFA8E4] text-[#111111]'
                          : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#E6E4DE]'
                      }`}
                    >
                      + Custom Bank Name
                    </button>
                  </div>

                  {useCustomBank && (
                    <input
                      type="text"
                      value={customBankName}
                      onChange={(e) => setCustomBankName(e.target.value)}
                      placeholder="Enter bank or NBFC name (e.g. Kotak Mahindra, Wells Fargo, Monzo)"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                  )}
                </div>

                {/* 4. Product & Taxonomy */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-product-type"
                      className="block font-mono text-xs uppercase font-bold text-[#111111]"
                    >
                      Product Type
                    </label>
                    <select
                      id="add-product-type"
                      value={formProductType}
                      onChange={(e) => setFormProductType(e.target.value as ProductType)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    >
                      {PRODUCT_TYPES.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-taxonomy-cat"
                      className="block font-mono text-xs uppercase font-bold text-[#111111]"
                    >
                      Taxonomy Category
                    </label>
                    <select
                      id="add-taxonomy-cat"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as TaxonomyCategory)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    >
                      {TAXONOMY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 5. Title & Citation */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-clause-title"
                      className="block font-mono text-xs uppercase font-bold text-[#111111]"
                    >
                      Clause Title *
                    </label>
                    <input
                      id="add-clause-title"
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Retroactive Penal Interest Capitalization"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="add-law-citation"
                      className="block font-mono text-xs uppercase font-bold text-[#111111]"
                    >
                      Regulatory Citation
                    </label>
                    <input
                      id="add-law-citation"
                      type="text"
                      value={formCitation}
                      onChange={(e) => setFormCitation(e.target.value)}
                      placeholder="e.g. RBI/2023-24/53 DoR.MCS.REC.28"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-mono font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                  </div>
                </div>

                {/* 6. Predatory vs Compliant Texts */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2 p-3.5 bg-[#FDEAE7] border-[1.5px] border-[#111111]">
                    <label
                      htmlFor="add-predatory-text"
                      className="block font-mono text-xs uppercase font-bold text-[#111111]"
                    >
                      Predatory Bank Phrasing *
                    </label>
                    <textarea
                      id="add-predatory-text"
                      rows={3}
                      value={formPredatoryText}
                      onChange={(e) => setFormPredatoryText(e.target.value)}
                      placeholder="Paste or describe the risky bank wording..."
                      className="w-full p-3 text-[15px] font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                    <input
                      type="text"
                      aria-label="Trap signal words"
                      value={formTrapSignal}
                      onChange={(e) => setFormTrapSignal(e.target.value)}
                      placeholder='Trap signal (e.g. "sole discretion")'
                      className="w-full px-3 py-2 text-sm font-mono bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                  </div>

                  <div className="space-y-2 p-3.5 bg-[#ECFBF0] border-[1.5px] border-[#111111]">
                    <label
                      htmlFor="add-standard-text"
                      className="block font-mono text-xs uppercase font-bold text-[#111111]"
                    >
                      Standard / Compliant Phrasing *
                    </label>
                    <textarea
                      id="add-standard-text"
                      rows={3}
                      value={formStandardText}
                      onChange={(e) => setFormStandardText(e.target.value)}
                      placeholder="Enter fair regulator-aligned counter-wording..."
                      className="w-full p-3 text-[15px] font-medium bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                    <input
                      type="text"
                      aria-label="Worst case impact avoided"
                      value={formWorstCase}
                      onChange={(e) => setFormWorstCase(e.target.value)}
                      placeholder="Impact avoided (e.g. Saves ₹15,000 fee)"
                      className="w-full px-3 py-2 text-sm font-mono bg-[#FFFFFF] text-[#111111] border-[1.5px] border-[#111111]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="p-3 bg-[#FF6B57] border-[1.5px] border-[#111111] text-sm font-bold text-[#111111]">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t-[1.5px] border-[#111111]">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="blocks-btn px-5 py-2.5 text-[15px] font-semibold bg-[#E6E4DE] text-[#111111] border-[1.5px] border-[#111111]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="blocks-btn inline-flex items-center gap-2 px-6 py-2.5 text-[15px] font-bold bg-[#F4F03A] text-[#111111] border-[1.5px] border-[#111111] hover:bg-[#D7F246]"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Save to Clause Library</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
