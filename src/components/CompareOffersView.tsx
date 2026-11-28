import { useState } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { formatMoney } from '../klaviate/knowledgeBase.js';
import type { DocumentAnalysis, TaxonomyCategory } from '../klaviate/types.js';

interface CompareOffersViewProps {
  documents: DocumentAnalysis[];
}

const COMPARE_CATEGORIES: TaxonomyCategory[] = [
  'Penal Charges & Compounding',
  'Prepayment & Foreclosure Penalty',
  'Cross-Default & Collateral Lien',
  'Digital Fraud & Liability',
  'Unilateral Modification & Deemed Consent',
  'Margin Requirement & Bank Guarantee',
  'Dispute Resolution & Arbitral Seat',
];

function computeContractSafetyScore(doc: DocumentAnalysis): number {
  let score = 92;
  for (const c of doc.clauses) {
    if (c.severity === 'predatory') score -= 16;
    if (c.severity === 'caution') score -= 7;
    if (c.dimensions.rightVsWrong.status === 'Violation') score -= 8;
  }
  return Math.max(18, Math.min(98, score));
}

export function CompareOffersView({ documents }: CompareOffersViewProps) {
  const [offerAId, setOfferAId] = useState<string>(documents[0]?.id ?? '');
  const [offerBId, setOfferBId] = useState<string>(documents[1]?.id ?? documents[0]?.id ?? '');

  const offerA = documents.find((d) => d.id === offerAId) ?? documents[0]!;
  const offerB = documents.find((d) => d.id === offerBId) ?? documents[1] ?? documents[0]!;

  const safetyA = computeContractSafetyScore(offerA);
  const safetyB = computeContractSafetyScore(offerB);
  const saferOffer = safetyA >= safetyB ? offerA : offerB;

  return (
    <div className="space-y-6">
      <section className="bg-[#111111] text-[#F3F0E6] border-[1.5px] border-[#111111] p-6 space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs sm:text-sm uppercase tracking-[0.1em] text-[#B9F0C6] font-semibold">
            Side-By-Side Contract Scorecard
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Bank-to-Bank Offer Comparison Mode
          </h1>
          <p className="text-base text-[#E6E4DE] leading-relaxed">
            Compare two offers (e.g., HDFC vs. ICICI or Chase vs. Amex) to see which contract is
            legally safer, not just which carries a lower headline APR.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="offer-a" className="block text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#F4F03A]">
              Offer A
            </label>
            <select
              id="offer-a"
              value={offerA.id}
              onChange={(e) => setOfferAId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-[#F3F0E6] text-[#111111] border-[1.5px] border-[#F3F0E6]"
            >
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.headlineApr}% APR)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="offer-b" className="block text-xs sm:text-sm uppercase tracking-[0.08em] font-semibold text-[#FFA8E4]">
              Offer B
            </label>
            <select
              id="offer-b"
              value={offerB.id}
              onChange={(e) => setOfferBId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-[15px] font-medium bg-[#F3F0E6] text-[#111111] border-[1.5px] border-[#F3F0E6]"
            >
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.headlineApr}% APR)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-4 bg-[#B9F0C6] text-[#111111] border border-[#111111] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-display text-base font-bold">
                Safer Contract Structure: {saferOffer.bank} ({saferOffer.productType})
              </p>
              <p className="text-sm text-[#111111]">
                {safetyA === safetyB
                  ? 'Both contracts carry similar clause exposure; negotiate redlines before executing.'
                  : `${saferOffer.bank} carries fewer statutory violations and lower worst-case exit penalties.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm tabular-nums">
            <div>
              <span>{offerA.bank}: </span>
              <strong>{safetyA}/100</strong>
            </div>
            <div>
              <span>{offerB.bank}: </span>
              <strong>{safetyB}/100</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F3F0E6] border-[1.5px] border-[#111111] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-[1.5px] border-[#111111] bg-[#E6E4DE] text-xs sm:text-sm uppercase tracking-[0.06em] font-bold">
                <th className="py-4 px-5 w-1/4">Clause Dimension</th>
                <th className="py-4 px-5 w-[37.5%]">
                  {offerA.bank} · {offerA.country}
                </th>
                <th className="py-4 px-5 w-[37.5%]">
                  {offerB.bank} · {offerB.country}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#111111] text-[15px]">
              <tr className="bg-white">
                <td className="py-4 px-5 font-semibold">Headline Rate &amp; Principal</td>
                <td className="py-4 px-5 tabular-nums font-medium">
                  {offerA.headlineApr}% APR ·{' '}
                  {formatMoney(offerA.principalAmount, offerA.currencySymbol, offerA.currencyCode)}
                </td>
                <td className="py-4 px-5 tabular-nums font-medium">
                  {offerB.headlineApr}% APR ·{' '}
                  {formatMoney(offerB.principalAmount, offerB.currencySymbol, offerB.currencyCode)}
                </td>
              </tr>

              <tr>
                <td className="py-4 px-5 font-semibold">Predatory Clauses Flagged</td>
                <td className="py-4 px-5 tabular-nums text-[#C93800] font-bold">
                  {offerA.clauses.filter((c) => c.severity === 'predatory').length} Predatory /{' '}
                  {offerA.clauses.length} Audited
                </td>
                <td className="py-4 px-5 tabular-nums text-[#C93800] font-bold">
                  {offerB.clauses.filter((c) => c.severity === 'predatory').length} Predatory /{' '}
                  {offerB.clauses.length} Audited
                </td>
              </tr>

              {COMPARE_CATEGORIES.map((cat) => {
                const clauseA = offerA.clauses.find((c) => c.taxonomyCategory === cat);
                const clauseB = offerB.clauses.find((c) => c.taxonomyCategory === cat);
                if (!clauseA && !clauseB) return null;

                return (
                  <tr key={cat} className="align-top bg-white">
                    <td className="py-4 px-5 font-semibold text-[#111111]">{cat}</td>
                    <td className="py-4 px-5 space-y-1.5">
                      {clauseA ? (
                        <>
                          <div className="flex items-center gap-2 font-semibold">
                            <ShieldAlert
                              className={`w-4 h-4 shrink-0 ${
                                clauseA.severity === 'predatory' ? 'text-[#FF5A14]' : 'text-[#E3A83C]'
                              }`}
                            />
                            <span>
                              {clauseA.dimensions.rightVsWrong.status} · {clauseA.clauseTitle}
                            </span>
                          </div>
                          <p className="text-sm text-[#2C2B27] leading-relaxed">
                            {clauseA.dimensions.worstCaseMath.estimatedImpact}
                          </p>
                        </>
                      ) : (
                        <span className="text-xs font-semibold bg-[#B9F0C6] px-2.5 py-1 border border-[#111111]">
                          No adverse trap detected
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 space-y-1.5">
                      {clauseB ? (
                        <>
                          <div className="flex items-center gap-2 font-semibold">
                            <ShieldAlert
                              className={`w-4 h-4 shrink-0 ${
                                clauseB.severity === 'predatory' ? 'text-[#FF5A14]' : 'text-[#E3A83C]'
                              }`}
                            />
                            <span>
                              {clauseB.dimensions.rightVsWrong.status} · {clauseB.clauseTitle}
                            </span>
                          </div>
                          <p className="text-sm text-[#2C2B27] leading-relaxed">
                            {clauseB.dimensions.worstCaseMath.estimatedImpact}
                          </p>
                        </>
                      ) : (
                        <span className="text-xs font-semibold bg-[#B9F0C6] px-2.5 py-1 border border-[#111111]">
                          No adverse trap detected
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
