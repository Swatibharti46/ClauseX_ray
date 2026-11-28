export type JurisdictionCode = 'IN' | 'US' | 'UK';

export type CustomerSegment = 'retail' | 'startup_msme' | 'corporate_commercial';

export type ProductType =
  | 'Personal Loan'
  | 'Credit Card'
  | 'MSME / Udyam Loan'
  | 'Bank Guarantee'
  | 'Agreed Bank Clause (Insurance)';

export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'kn' | 'mr';

export type ClauseSeverity = 'predatory' | 'caution' | 'compliant';

export type ComplianceStatus = 'Violation' | 'Grey Zone' | 'Compliant';

export type TaxonomyCategory =
  | 'Interest Reset & Benchmark'
  | 'Prepayment & Foreclosure Penalty'
  | 'Cross-Default & Collateral Lien'
  | 'Penal Charges & Compounding'
  | 'Digital Fraud & Liability'
  | 'Unilateral Modification & Deemed Consent'
  | 'Margin Requirement & Bank Guarantee'
  | 'Dispute Resolution & Arbitral Seat';

export interface RegulatoryCitation {
  id: string;
  jurisdiction: JurisdictionCode;
  regulator: string;
  circularCode: string;
  title: string;
  effectiveDate: string;
  bindingRule: string;
  consumerRemedy: string;
}

export interface ClauseDimensions {
  plainMeaning: string;
  trapWordplay: string;
  rightVsWrong: {
    status: ComplianceStatus;
    lawCitation: string;
    explanation: string;
  };
  worstCaseMath: {
    scenarioLabel: string;
    estimatedImpact: string;
    numericImpact: number;
    creditImpact: string;
  };
}

export interface AnalyzedClause {
  id: string;
  taxonomyCategory: TaxonomyCategory;
  clauseTitle: string;
  sectionRef: string;
  rawText: string;
  highlightedTraps: string[];
  severity: ClauseSeverity;
  dimensions: ClauseDimensions;
  translations: Partial<Record<LanguageCode, string>>;
  redlineCounterProposal: string;
  ombudsmanEscalation: string;
}

export interface DocumentAnalysis {
  id: string;
  title: string;
  country: JurisdictionCode;
  countryName: string;
  bank: string;
  segment: CustomerSegment;
  productType: ProductType;
  currencySymbol: string;
  currencyCode: 'INR' | 'USD' | 'GBP';
  principalAmount: number;
  headlineApr: number;
  tenureMonths: number;
  summaryVerdict: string;
  riskLevel: 'High Risk' | 'Moderate Caution' | 'Low Risk';
  piiRedactedCount: number;
  piiDetectedTypes: string[];
  clauses: AnalyzedClause[];
  analyzedSource?: 'library' | 'gemini' | 'heuristic';
}

export interface StressScenario {
  id: string;
  label: string;
  shortDesc: string;
  triggerCategories: TaxonomyCategory[];
  computeImpact: (doc: DocumentAnalysis) => {
    extraCost: number;
    monthlyDelta: number;
    creditImpact: string;
    triggeredClauseIds: string[];
    explanation: string;
    mitigationTip: string;
  };
}

export interface ClauseLibraryItem {
  id: string;
  jurisdiction: JurisdictionCode;
  bank: string;
  segment: CustomerSegment;
  productType: ProductType;
  taxonomyCategory: TaxonomyCategory;
  seoSlug: string;
  title: string;
  bankPattern: string;
  predatoryText: string;
  standardFairText: string;
  trapSignal: string;
  lawCitation: string;
  worstCaseExample: string;
  isCustom?: boolean;
}

export interface AdvisorProfile {
  id: string;
  name: string;
  role: 'Chartered Accountant (CA)' | 'Loan DSA / Debt Broker' | 'Wealth Advisor' | 'Startup Incubator Mentor';
  jurisdictions: JurisdictionCode[];
  specialty: string;
  turnaround: string;
  feeLabel: string;
  reviewsCount: number;
  accentColor: string;
}

export interface SaasPartnerTier {
  id: string;
  audienceTitle: string;
  priceMonthly: number;
  monthlySeats: string;
  docQuota: string;
  features: string[];
  accentBg: string;
}

export interface PiiRedactionResult {
  redactedText: string;
  redactedCount: number;
  detectedTypes: string[];
  maskedTokens: Array<{ type: string; masked: string }>;
}

export type WorkspaceTab = 'landing' | 'analyzer' | 'stress' | 'compare' | 'fraud' | 'library' | 'advisors';
