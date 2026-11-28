import { GoogleGenAI, Type } from '@google/genai';
import { redactFinancialPii } from '../src/klaviate/pii.js';
import type {
  AnalyzedClause,
  CustomerSegment,
  DocumentAnalysis,
  JurisdictionCode,
  LanguageCode,
  ProductType,
  TaxonomyCategory,
} from '../src/klaviate/types.js';
import type { ServerConfig } from './config.js';

const KLAVIATE_MODEL = 'gemini-4-hydrogen';

function createClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getCurrencyForCountry(country: JurisdictionCode): {
  symbol: string;
  code: 'INR' | 'USD' | 'GBP';
  countryName: string;
} {
  if (country === 'US') {
    return { symbol: '$', code: 'USD', countryName: 'United States (CFPB)' };
  }
  if (country === 'UK') {
    return { symbol: '£', code: 'GBP', countryName: 'United Kingdom (FCA)' };
  }
  return { symbol: '₹', code: 'INR', countryName: 'India (RBI)' };
}

export async function analyzeFinancialDocumentWithGemini(
  input: {
    text?: string;
    fileBase64?: string;
    mimeType?: string;
    fileName?: string;
    preferredCountry?: JurisdictionCode;
    preferredLanguage?: LanguageCode;
  },
  config: ServerConfig
): Promise<DocumentAnalysis> {
  if (!config.apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured in Settings > Secrets. Add an API key to analyze custom uploaded documents with Gemini.'
    );
  }

  const rawText = (input.text ?? '').trim();
  const piiResult = redactFinancialPii(rawText);
  const ai = createClient(config.apiKey);

  const systemInstruction = `You are clauseX-ray's 3-Layer Financial Document Intelligence Engine.
Operate strictly on three layers:
1. Universal Financial Taxonomy: Classify customer segment ("retail" | "startup_msme" | "corporate_commercial") and document type (Personal Loan, Credit Card, MSME / Udyam Loan, Bank Guarantee, or Agreed Bank Clause (Insurance)) and categorize clauses into standardized taxonomy categories.
2. Jurisdiction & Regulatory Graph: Auto-detect country (IN = India RBI/IRDAI, US = CFPB/TILA Reg Z/Reg E/Chase/Amex, UK = FCA Consumer Duty/PSR 2017/UK-EU GDPR Art. 22) and check every risky clause against binding central-bank circulars.
3. Document-Specific Reasoning: For each risky or notable clause (output 2 to 5 clauses), produce:
   - highlightedTraps: exact suspicious substrings quoted verbatim from rawText (e.g. "sole discretion", "compounded monthly", "cross-default", "Agreed Bank Clause")
   - plainMeaning: clear human explanation without legal jargon
   - trapWordplay: where the bank is playing with words or hiding asymmetry
   - rightVsWrong: status ("Violation" | "Grey Zone" | "Compliant"), exact lawCitation, and explanation
   - worstCaseMath: concrete currency impact scenarioLabel, estimatedImpact string, numericImpact integer, creditImpact
   - translations: conversational, spoken-style everyday phrasing in Hindi (hi) and Tamil (ta) (plus requested language if specified) — NOT stiff literal translation
   - redlineCounterProposal: negotiation counter-clause
   - ombudsmanEscalation: formal regulatory escalation letter citing the circular.`;

  const parts: Array<Record<string, unknown>> = [];
  if (input.fileBase64 && input.mimeType) {
    parts.push({
      inlineData: {
        mimeType: input.mimeType,
        data: input.fileBase64,
      },
    });
  }
  parts.push({
    text: `Analyze this financial agreement (${input.fileName ?? 'Uploaded Document'}).
Preferred Country Hint: ${input.preferredCountry ?? 'Auto-detect'}
Preferred Explanation Language: ${input.preferredLanguage ?? 'en'}
PII already redacted before processing: ${piiResult.redactedCount} items (${piiResult.detectedTypes.join(', ') || 'none'}).

Document Text:
${piiResult.redactedText || 'Analyze the attached binary financial document/image.'}`,
  });

  const response = await ai.models.generateContent({
    model: KLAVIATE_MODEL,
    contents: { parts },
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          country: { type: Type.STRING, description: 'IN, US, or UK' },
          bank: { type: Type.STRING },
          segment: { type: Type.STRING, description: 'retail, startup_msme, or corporate_commercial' },
          productType: { type: Type.STRING },
          principalAmount: { type: Type.NUMBER },
          headlineApr: { type: Type.NUMBER },
          tenureMonths: { type: Type.NUMBER },
          summaryVerdict: { type: Type.STRING },
          riskLevel: { type: Type.STRING, description: 'High Risk, Moderate Caution, or Low Risk' },
          clauses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                taxonomyCategory: { type: Type.STRING },
                clauseTitle: { type: Type.STRING },
                sectionRef: { type: Type.STRING },
                rawText: { type: Type.STRING },
                highlightedTraps: { type: Type.ARRAY, items: { type: Type.STRING } },
                severity: { type: Type.STRING, description: 'predatory, caution, or compliant' },
                plainMeaning: { type: Type.STRING },
                trapWordplay: { type: Type.STRING },
                complianceStatus: { type: Type.STRING, description: 'Violation, Grey Zone, or Compliant' },
                lawCitation: { type: Type.STRING },
                complianceExplanation: { type: Type.STRING },
                scenarioLabel: { type: Type.STRING },
                estimatedImpact: { type: Type.STRING },
                numericImpact: { type: Type.NUMBER },
                creditImpact: { type: Type.STRING },
                spokenHindi: { type: Type.STRING },
                spokenTamil: { type: Type.STRING },
                redlineCounterProposal: { type: Type.STRING },
                ombudsmanEscalation: { type: Type.STRING },
              },
              required: [
                'clauseTitle',
                'rawText',
                'severity',
                'plainMeaning',
                'trapWordplay',
                'complianceStatus',
                'lawCitation',
                'estimatedImpact',
              ],
            },
          },
        },
        required: ['title', 'country', 'bank', 'productType', 'summaryVerdict', 'clauses'],
      },
    },
  });

  const textOut = (response.text ?? '').trim();
  if (!textOut) {
    throw new Error('Empty response returned from Gemini document analyzer.');
  }

  const parsed = JSON.parse(textOut) as {
    title?: string;
    country?: string;
    bank?: string;
    segment?: string;
    productType?: string;
    principalAmount?: number;
    headlineApr?: number;
    tenureMonths?: number;
    summaryVerdict?: string;
    riskLevel?: string;
    clauses?: Array<Record<string, unknown>>;
  };

  const countryRaw = (parsed.country ?? input.preferredCountry ?? 'IN').toUpperCase();
  const country: JurisdictionCode =
    countryRaw === 'US' || countryRaw === 'UK' || countryRaw === 'IN' ? countryRaw : 'IN';
  const currency = getCurrencyForCountry(country);

  const validRisk =
    parsed.riskLevel === 'High Risk' ||
    parsed.riskLevel === 'Moderate Caution' ||
    parsed.riskLevel === 'Low Risk'
      ? parsed.riskLevel
      : 'Moderate Caution';

  const clauses: AnalyzedClause[] = (parsed.clauses ?? []).map((c, idx) => {
    const sev =
      c.severity === 'predatory' || c.severity === 'caution' || c.severity === 'compliant'
        ? c.severity
        : 'caution';
    const status =
      c.complianceStatus === 'Violation' ||
      c.complianceStatus === 'Grey Zone' ||
      c.complianceStatus === 'Compliant'
        ? c.complianceStatus
        : 'Grey Zone';

    return {
      id: typeof c.id === 'string' && c.id ? c.id : `custom-c-${idx + 1}`,
      taxonomyCategory: (typeof c.taxonomyCategory === 'string' && c.taxonomyCategory
        ? c.taxonomyCategory
        : 'Penal Charges & Compounding') as TaxonomyCategory,
      clauseTitle: String(c.clauseTitle ?? `Clause ${idx + 1}`),
      sectionRef: String(c.sectionRef ?? `Section ${idx + 1}`),
      rawText: String(c.rawText ?? ''),
      highlightedTraps: Array.isArray(c.highlightedTraps)
        ? c.highlightedTraps.filter((t): t is string => typeof t === 'string')
        : [],
      severity: sev,
      dimensions: {
        plainMeaning: String(c.plainMeaning ?? ''),
        trapWordplay: String(c.trapWordplay ?? ''),
        rightVsWrong: {
          status,
          lawCitation: String(c.lawCitation ?? 'Applicable Banking Regulation'),
          explanation: String(c.complianceExplanation ?? ''),
        },
        worstCaseMath: {
          scenarioLabel: String(c.scenarioLabel ?? 'Adverse Trigger Scenario'),
          estimatedImpact: String(c.estimatedImpact ?? 'Variable impact'),
          numericImpact: typeof c.numericImpact === 'number' ? c.numericImpact : 0,
          creditImpact: String(c.creditImpact ?? 'Potential bureau impact'),
        },
      },
      translations: {
        en: String(c.plainMeaning ?? ''),
        ...(typeof c.spokenHindi === 'string' && c.spokenHindi ? { hi: c.spokenHindi } : {}),
        ...(typeof c.spokenTamil === 'string' && c.spokenTamil ? { ta: c.spokenTamil } : {}),
      },
      redlineCounterProposal: String(
        c.redlineCounterProposal ?? 'Request written removal of unilateral discretion language.'
      ),
      ombudsmanEscalation: String(
        c.ombudsmanEscalation ??
          'Dear Nodal Officer, please review this clause for regulatory compliance.'
      ),
    };
  });

  return {
    id: `custom-${Date.now()}`,
    title: parsed.title || input.fileName || 'Analyzed Financial Agreement',
    country,
    countryName: currency.countryName,
    bank: parsed.bank || 'Detected Lender',
    segment: (parsed.segment === 'startup_msme' || parsed.segment === 'corporate_commercial'
      ? parsed.segment
      : 'retail') as CustomerSegment,
    productType: (parsed.productType as ProductType) || 'Personal Loan',
    currencySymbol: currency.symbol,
    currencyCode: currency.code,
    principalAmount: typeof parsed.principalAmount === 'number' && parsed.principalAmount > 0 ? parsed.principalAmount : 500000,
    headlineApr: typeof parsed.headlineApr === 'number' && parsed.headlineApr > 0 ? parsed.headlineApr : 11.5,
    tenureMonths: typeof parsed.tenureMonths === 'number' && parsed.tenureMonths > 0 ? parsed.tenureMonths : 36,
    summaryVerdict: parsed.summaryVerdict || 'Clause analysis completed across 3 regulatory layers.',
    riskLevel: validRisk,
    piiRedactedCount: piiResult.redactedCount,
    piiDetectedTypes: piiResult.detectedTypes,
    clauses,
    analyzedSource: 'gemini',
  };
}

export async function translateClauseConversational(
  input: {
    clauseTitle: string;
    plainMeaning: string;
    worstCaseImpact: string;
    targetLanguage: LanguageCode;
  },
  config: ServerConfig
): Promise<{ translatedText: string }> {
  if (!config.apiKey) {
    throw new Error('GEMINI_API_KEY is required for live conversational clause translation.');
  }

  const languageNames: Record<LanguageCode, string> = {
    en: 'English',
    hi: 'Conversational spoken Hindi (Devanagari script, friendly everyday phrasing like a trusted CA friend, NOT stiff textbook translation)',
    ta: 'Conversational spoken Tamil (Tamil script, natural everyday phrasing)',
    te: 'Conversational spoken Telugu (Telugu script, natural everyday phrasing)',
    kn: 'Conversational spoken Kannada (Kannada script, natural everyday phrasing)',
    mr: 'Conversational spoken Marathi (Devanagari script, natural everyday phrasing)',
  };

  const ai = createClient(config.apiKey);
  const response = await ai.models.generateContent({
    model: KLAVIATE_MODEL,
    contents: `Translate and explain this financial clause in ${languageNames[input.targetLanguage]} in 2–3 clear, natural spoken sentences:
Clause: ${input.clauseTitle}
Meaning: ${input.plainMeaning}
Financial Impact: ${input.worstCaseImpact}`,
    config: {
      systemInstruction:
        'You explain bank loan clauses in warm, crystal-clear spoken language so everyday borrowers immediately grasp the financial catch. Return only the translated explanation.',
    },
  });

  return {
    translatedText: (response.text ?? input.plainMeaning).trim(),
  };
}

export async function askKlaviRobotWithGemini(
  input: {
    message: string;
    activeTab: string;
    country?: JurisdictionCode;
  },
  config: ServerConfig
): Promise<{
  reply: string;
  recommendedTab: 'analyzer' | 'stress' | 'compare' | 'fraud' | 'library' | 'advisors';
  suggestedDocId?: string;
  nextQuestion: string;
}> {
  if (!config.apiKey) {
    throw new Error('GEMINI_API_KEY is not configured for live clauseX-ray financial agent Q&A.');
  }

  const ai = createClient(config.apiKey);
  const response = await ai.models.generateContent({
    model: KLAVIATE_MODEL,
    contents: `User message: "${input.message}"
Current workspace: ${input.activeTab}
Jurisdiction preference: ${input.country ?? 'IN'}`,
    config: {
      systemInstruction: `You are X-Ray Bot, clauseX-ray's interactive financial agent.
Your job is to ask smart clarifying questions based on what feature the user needs and route them to the right clauseX-ray workspace:
- "analyzer": Inspect a loan, credit card, MSME/Udyam loan, Bank Guarantee, or Agreed Bank Clause (Insurance) for hidden wordplay, RBI/CFPB/FCA-GDPR violations, spoken translations, or Ombudsman scripts.
- "stress": Simulate "What-If" life events (2-month job loss, Year-2 foreclosure, +2% rate hike, 15% collateral drop).
- "compare": Compare two bank offers side-by-side beyond headline interest rate.
- "fraud": Calculate exact legal liability (₹0 vs capped) for unauthorized digital fraud/UPI/card scams and draft dispute email.
- "library": Browse Standard vs. Predatory clauses by bank and country.
- "advisors": Consult Chartered Accountants (CAs), loan DSAs/brokers, wealth advisors, startup incubators, or explore $49-$199/mo SaaS partner seats.

Keep reply crisp (2-3 sentences max) and always include one smart follow-up question in "nextQuestion".`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          recommendedTab: { type: Type.STRING },
          suggestedDocId: { type: Type.STRING },
          nextQuestion: { type: Type.STRING },
        },
        required: ['reply', 'recommendedTab', 'nextQuestion'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    reply?: string;
    recommendedTab?: string;
    suggestedDocId?: string;
    nextQuestion?: string;
  };

  const tab =
    parsed.recommendedTab === 'analyzer' ||
    parsed.recommendedTab === 'stress' ||
    parsed.recommendedTab === 'compare' ||
    parsed.recommendedTab === 'fraud' ||
    parsed.recommendedTab === 'library' ||
    parsed.recommendedTab === 'advisors'
      ? parsed.recommendedTab
      : 'analyzer';

  return {
    reply: parsed.reply || 'I can help route you to the right financial protection tool.',
    recommendedTab: tab,
    suggestedDocId: parsed.suggestedDocId,
    nextQuestion: parsed.nextQuestion || 'Which bank, country, or segment are you checking today?',
  };
}
