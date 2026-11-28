import type {
  AdvisorProfile,
  ClauseLibraryItem,
  CustomerSegment,
  DocumentAnalysis,
  JurisdictionCode,
  LanguageCode,
  RegulatoryCitation,
  SaasPartnerTier,
  StressScenario,
} from './types.js';

export const LANGUAGE_LABELS: Record<LanguageCode, { name: string; native: string }> = {
  en: { name: 'English', native: 'English' },
  hi: { name: 'Hindi', native: 'हिन्दी (Spoken)' },
  ta: { name: 'Tamil', native: 'தமிழ் (Spoken)' },
  te: { name: 'Telugu', native: 'తెలుగు (Spoken)' },
  kn: { name: 'Kannada', native: 'ಕನ್ನಡ (Spoken)' },
  mr: { name: 'Marathi', native: 'मराठी (Spoken)' },
};

export const SEGMENT_LABELS: Record<CustomerSegment, string> = {
  retail: 'Retail & Personal',
  startup_msme: 'Startups & MSME',
  corporate_commercial: 'Corporate & Commercial',
};

export const COUNTRY_OPTIONS: Array<{ code: JurisdictionCode; label: string; regulator: string }> = [
  { code: 'IN', label: 'India', regulator: 'RBI · IRDAI · SEBI' },
  { code: 'US', label: 'United States', regulator: 'CFPB · Reg Z · Reg E' },
  { code: 'UK', label: 'UK & EU', regulator: 'FCA · PSR · GDPR' },
];

export const BANK_OPTIONS: Array<{ name: string; country: JurisdictionCode }> = [
  { name: 'HDFC Bank', country: 'IN' },
  { name: 'ICICI Bank', country: 'IN' },
  { name: 'State Bank of India', country: 'IN' },
  { name: 'JPMorgan Chase', country: 'US' },
  { name: 'American Express', country: 'US' },
  { name: 'Barclays Bank UK', country: 'UK' },
];

export const REGULATORY_GRAPH: RegulatoryCitation[] = [
  {
    id: 'rbi-penal-2023',
    jurisdiction: 'IN',
    regulator: 'Reserve Bank of India (RBI)',
    circularCode: 'RBI/2023-24/53 DoR.MCS.REC.28/01.01.001/2023-24',
    title: 'Fair Lending Practice — Penal Charges in Loan Accounts',
    effectiveDate: '2024-04-01',
    bindingRule:
      'Penalty for non-compliance/late EMI must be treated as "penal charges" and NOT "penal interest" added to the interest rate. No capitalization/compounding of penal charges is permitted.',
    consumerRemedy:
      'Demand immediate reversal of compounded penal interest and conversion to a flat, reasonable non-compounding charge.',
  },
  {
    id: 'rbi-foreclosure-2014',
    jurisdiction: 'IN',
    regulator: 'Reserve Bank of India (RBI)',
    circularCode: 'DBOD.Dir.BC.No.110/13.03.00/2013-14 & MSE Master Direction',
    title: 'Zero Foreclosure Penalty on Floating-Rate Individual & MSE Loans',
    effectiveDate: '2014-05-07',
    bindingRule:
      'Banks cannot levy foreclosure or pre-payment penalties on floating-rate term loans sanctioned to individual borrowers for non-business purposes (and MSE borrowers under RBI MSE norms).',
    consumerRemedy:
      'Invoke the circular to waive 2%–5% exit fees on floating-rate personal/home/MSE repayments.',
  },
  {
    id: 'rbi-zero-liability-2017',
    jurisdiction: 'IN',
    regulator: 'Reserve Bank of India (RBI)',
    circularCode: 'DBR.No.Leg.BC.78/09.07.005/2017-18',
    title: 'Customer Protection — Limiting Liability in Unauthorised Electronic Banking',
    effectiveDate: '2017-07-06',
    bindingRule:
      'Zero liability (₹0) if unauthorized transaction occurs due to bank breach OR third-party breach reported within 3 working days. Reporting between 4–7 working days caps retail liability at ₹5,000–₹25,000.',
    consumerRemedy:
      'Bank must credit shadow reversal within 10 working days and resolve within 90 days; burden of proving customer negligence rests solely on the bank.',
  },
  {
    id: 'us-tila-reg-z',
    jurisdiction: 'US',
    regulator: 'Consumer Financial Protection Bureau (CFPB)',
    circularCode: '12 CFR Part 1026 (Truth in Lending Act / Reg Z)',
    title: 'APR Disclosure, Penalty APR 45-Day Notice & Billing Error Rights',
    effectiveDate: '2010-02-22',
    bindingRule:
      'Card issuers must give 45 days advance written notice before raising APRs, cannot apply penalty APR retroactively to existing balances unless 60+ days delinquent, and must resolve billing disputes.',
    consumerRemedy:
      'File a formal Reg Z billing error notice within 60 days of statement date; issuer cannot collect disputed amount during investigation.',
  },
  {
    id: 'uk-fca-gdpr',
    jurisdiction: 'UK',
    regulator: 'FCA & UK/EU GDPR Supervisory Authorities',
    circularCode: 'FCA PRIN 2A (Consumer Duty) · UK/EU GDPR Art. 22 & Art. 17',
    title: 'Consumer Understanding, Fair Value & Algorithmic Credit Profiling Rights',
    effectiveDate: '2023-07-31',
    bindingRule:
      'Firms must deliver fair value without opaque exit formulas (FCA PRIN 2A), and borrowers have the statutory right under GDPR Art. 22 to human review of automated credit/limit cuts plus zero excess retention.',
    consumerRemedy:
      'Escalate to the Financial Ombudsman Service (FOS) or ICO for GDPR Art. 22 human intervention.',
  },
];

export function formatMoney(amount: number, currencySymbol: string, currencyCode: 'INR' | 'USD' | 'GBP'): string {
  const locale = currencyCode === 'INR' ? 'en-IN' : currencyCode === 'GBP' ? 'en-GB' : 'en-US';
  return `${currencySymbol}${Math.round(amount).toLocaleString(locale)}`;
}

export const SAMPLE_DOCUMENTS: DocumentAnalysis[] = [
  {
    id: 'hdfc-personal-loan',
    title: 'HDFC Bank — Personal Loan Sanction Letter',
    country: 'IN',
    countryName: 'India (RBI)',
    bank: 'HDFC Bank',
    segment: 'retail',
    productType: 'Personal Loan',
    currencySymbol: '₹',
    currencyCode: 'INR',
    principalAmount: 1200000,
    headlineApr: 10.85,
    tenureMonths: 48,
    summaryVerdict:
      'Headline rate of 10.85% hides 3 high-severity traps: compounding penal interest (violates RBI Aug 2023 circular), 4% foreclosure lock-in, and unilateral deemed-consent fee hikes.',
    riskLevel: 'High Risk',
    piiRedactedCount: 4,
    piiDetectedTypes: ['PAN Card', 'Bank Account / Card', 'IFSC / Sort Code', 'Phone Number'],
    analyzedSource: 'library',
    clauses: [
      {
        id: 'hdfc-c1',
        taxonomyCategory: 'Penal Charges & Compounding',
        clauseTitle: 'Overdue Penal Interest & Monthly Capitalization',
        sectionRef: 'Clause 4.2 (Default & Overdue)',
        rawText:
          'In the event of any delay in payment of EMI, the Borrower shall be liable to pay penal interest at 24% per annum (2% per month) on the overdue amount, compounded monthly and added to the outstanding principal at the sole discretion of the Bank.',
        highlightedTraps: [
          'penal interest at 24% per annum',
          'compounded monthly',
          'sole discretion of the Bank',
        ],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'If you miss an EMI even by a few days, the bank charges a 24% annual penalty and folds that penalty back into your loan principal every month so you pay interest on top of the penalty.',
          trapWordplay:
            'Calling it "penal interest compounded monthly" turns a late fee into a compounding debt spiral, while "at the sole discretion of the Bank" blocks you from disputing arbitrary timing.',
          rightVsWrong: {
            status: 'Violation',
            lawCitation: 'RBI/2023-24/53 DoR.MCS.REC.28 (Aug 18, 2023)',
            explanation:
              'Directly violates RBI Fair Lending Practice norms: regulated entities are strictly prohibited from charging "penal interest" or capitalizing/compounding late payment penalties.',
          },
          worstCaseMath: {
            scenarioLabel: '15-day delay on ₹30,920 EMI + 2-month ripple',
            estimatedImpact: '₹3,840 extra compounding cost + CIBIL -65 pts',
            numericImpact: 3840,
            creditImpact: 'DPD (Days Past Due) flag triggers -65 CIBIL drop for 36 months',
          },
        },
        translations: {
          en: 'They are charging penalty interest on top of penalty interest, which the RBI explicitly banned.',
          hi: 'सीधी बात यह है कि अगर आपकी EMI कुछ दिन भी लेट हुई, तो बैंक 24% पेनल्टी लगाएगा और उस पेनल्टी पर भी ब्याज जोड़ेगा। RBI के नए नियम के हिसाब से बैंक ऐसा चक्रवृद्धि (compounding) जुर्माना नहीं लगा सकते — आप इसे तुरंत हटवाने का हक रखते हैं।',
          ta: 'எளிமையாகச் சொன்னால், நீங்கள் EMI கட்ட தாமதமானால் வங்கி 24% அபராத வட்டி போடுவது மட்டுமல்லாமல், அந்த அபராதத்தின் மீதும் வட்டி கணக்கிடுகிறது. RBI-யின் 2023 விதிப்படி இது சட்டவிரோதம்; இதை நீக்கக் கேட்க உங்களுக்கு முழு உரிமை உண்டு.',
          te: 'సులభంగా చెప్పాలంటే, మీరు EMI ఆలస్యంగా కడితే బ్యాంకు 24% పెనాల్టీ వేసి, ఆ పెనాల్టీ మీద కూడా మళ్ళీ వడ్డీ వేస్తోంది. RBI 2023 నిబంధన ప్రకారం ఇలా చక్రవడ్డీ వేయడం తప్పు — దీన్ని వెంటనే మార్చమని మీరు అడగొచ్చు.',
          kn: 'ಸರಳವಾಗಿ ಹೇಳಬೇಕೆಂದರೆ, ನಿಮ್ಮ EMI ತಡವಾದರೆ ಬ್ಯಾಂಕ್ 24% ದಂಡ ಹಾಕುವುದಲ್ಲದೆ, ಆ ದಂಡದ ಮೇಲೂ ಬಡ್ಡಿ ಹಾಕುತ್ತದೆ. RBI 2023 ನಿಯಮದ ಪ್ರಕಾರ ಇದು ಕಾನೂನುಬಾಹಿರ, ನೀವು ಇದನ್ನು ತಕ್ಷಣ ತೆಗೆದುಹಾಕಲು ಕೇಳಬಹುದು.',
          mr: 'सोप्या भाषेत सांगायचे तर, तुमचा EMI थोडा जरी उशिरा झाला तर बँक 24% दंड लावेल आणि त्या दंडावरही व्याज आकारेल. RBI च्या 2023 नियमानुसार बँका असे चक्रवाढ दंड लावू शकत नाहीत — तुम्ही हा क्लॉज बदलण्याची मागणी करू शकता.',
        },
        redlineCounterProposal:
          'Replace Clause 4.2 with: "Overdue EMI shall attract a one-time non-compounding penal charge capped at 1% per month on the overdue principal component only, with no capitalization, strictly aligned with RBI Circular DoR.MCS.REC.28/2023-24."',
        ombudsmanEscalation:
          'Subject: Violation of RBI Circular RBI/2023-24/53 (Penal Charges) in Loan Sanction Clause 4.2\n\nDear Nodal Officer / RBI Integrated Ombudsman,\nClause 4.2 of my HDFC Personal Loan sanction letter imposes 24% p.a. compounding "penal interest" capitalized into principal. Per RBI Circular DoR.MCS.REC.28/01.01.001/2023-24, penal charges cannot be levied as additional interest or compounded. Kindly issue a revised KFS removing compounding penal interest within 7 working days.',
      },
      {
        id: 'hdfc-c2',
        taxonomyCategory: 'Prepayment & Foreclosure Penalty',
        clauseTitle: '12-Month Lock-In & 4% Foreclosure Fee',
        sectionRef: 'Clause 7.1 (Prepayment)',
        rawText:
          'No foreclosure or part-prepayment shall be permitted during the first 12 EMI cycles. Thereafter, foreclosure shall attract a charge of 4% of the principal outstanding plus applicable GST, regardless of whether the interest rate is linked to an internal reset benchmark.',
        highlightedTraps: [
          'No foreclosure',
          'first 12 EMI cycles',
          '4% of the principal outstanding',
          'internal reset benchmark',
        ],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'Even if you come into bonus money or want to refinance to a cheaper bank in Year 2, you are locked out for 12 months and must pay 4% + 18% GST on your entire remaining balance to exit.',
          trapWordplay:
            'Labeling the loan "fixed" while retaining an "internal reset benchmark" lets the bank avoid RBI’s zero-foreclosure rule for floating loans while still raising your rate later.',
          rightVsWrong: {
            status: 'Grey Zone',
            lawCitation: 'RBI DBOD.Dir.BC.No.110/2013-14 & Fair Practices Code',
            explanation:
              'RBI bans foreclosure penalties on true floating-rate individual loans. If the bank reserves any right to reset rates via an internal benchmark, charging 4% exit penalty violates the spirit of RBI guidelines.',
          },
          worstCaseMath: {
            scenarioLabel: 'Close ₹9,40,000 balance in Month 18',
            estimatedImpact: '₹44,368 foreclosure fee (incl. 18% GST)',
            numericImpact: 44368,
            creditImpact: 'Neutral if paid in full, but forces higher total interest lock-in',
          },
        },
        translations: {
          en: 'Exiting early in Month 18 costs ₹44,368 in exit fees plus GST.',
          hi: 'पहले 12 महीने तक आप यह लोन समय से पहले बंद नहीं कर सकते। अगर 18वें महीने में आपके पास पैसे आ भी जाएं और आप लोन खत्म करना चाहें, तो बचे हुए पैसे पर 4% जुर्माना और 18% GST यानी करीब ₹44,368 अलग से देने होंगे।',
          ta: 'முதல் 12 மாதங்களுக்கு இந்த கடனை முன்கூட்டியே அடைக்க முடியாது. 18-வது மாதத்தில் முழு தொகையையும் கட்டினாலும், மீதி அசலில் 4% அபராதம் + 18% GST என ₹44,368 கூடுதலாகக் கட்ட வேண்டியிருக்கும்.',
          te: 'మొదటి 12 నెలల వరకు మీరు ఈ లోన్‌ను ముందే క్లోజ్ చేయలేరు. 18వ నెలలో డబ్బులు కట్టేద్దామన్నా, మిగిలిన అసలుపై 4% పెనాల్టీ + 18% GST కలిపి ₹44,368 అదనంగా కట్టాల్సి వస్తుంది.',
          kn: 'ಮೊದಲ 12 ತಿಂಗಳು ನೀವು ಈ ಸಾಲವನ್ನು ಮುಂಚಿತವಾಗಿ ಮುಚ್ಚಲು ಸಾಧ್ಯವಿಲ್ಲ. 18ನೇ ತಿಂಗಳಲ್ಲಿ ಪೂರ್ತಿ ಹಣ ಕಟ್ಟಿದರೂ, ಉಳಿದ ಅಸಲಿನ ಮೇಲೆ 4% ದಂಡ ಮತ್ತು 18% GST ಸೇರಿ ₹44,368 ಹೆಚ್ಚುವರಿಯಾಗಿ ಕಟ್ಟಬೇಕಾಗುತ್ತದೆ.',
          mr: 'पहिले 12 महिने तुम्ही हे कर्ज मुदतीपूर्वी बंद करू शकत नाही. 18 व्या महिन्यात कर्ज बंद करायचे असल्यास उरलेल्या रकमेवर 4% दंड आणि 18% GST असे सुमारे ₹44,368 जादा भरावे लागतील.',
        },
        redlineCounterProposal:
          'Request floating Repo-linked (EBLR) pricing with 0% foreclosure fee after 6 EMIs, or cap fixed-rate prepayment penalty at 1.5% pro-rata.',
        ombudsmanEscalation:
          'Subject: Request for Waiver of Foreclosure Fee on Reset-Capable Personal Loan (Ref: RBI DBOD.Dir.BC.No.110/2013-14)\n\nDear Grievance Redressal Officer,\nClause 7.1 imposes a 4% + GST foreclosure penalty while simultaneously reserving benchmark reset rights. Please waive or convert this facility to standard EBLR zero-foreclosure terms.',
      },
      {
        id: 'hdfc-c3',
        taxonomyCategory: 'Unilateral Modification & Deemed Consent',
        clauseTitle: 'Deemed Consent for Fee & Schedule Changes',
        sectionRef: 'Clause 11.4 (Amendments)',
        rawText:
          'The Bank may at any time modify processing charges, bounce fees, or statement charges by updating its website tariff schedule. Continued repayment by the Borrower shall constitute deemed consent to all revised terms without further signature.',
        highlightedTraps: ['at any time modify', 'updating its website', 'deemed consent'],
        severity: 'caution',
        dimensions: {
          plainMeaning:
            'The bank can raise bounce fees or admin charges silently on a webpage without emailing or asking you—simply paying your next EMI counts as your "agreement."',
          trapWordplay:
            '"Deemed consent" shifts the legal burden onto you to monitor the bank’s website every week, eliminating bilateral contract notice.',
          rightVsWrong: {
            status: 'Grey Zone',
            lawCitation: 'RBI Key Fact Statement (KFS) Mandate Apr 2024',
            explanation:
              'RBI requires 30 days prior explicit notice (SMS/email) to the borrower before any upward revision of fees disclosed in the Key Fact Statement.',
          },
          worstCaseMath: {
            scenarioLabel: 'Unannounced fee hike + 2 NACH bounce events',
            estimatedImpact: '₹2,950 unbudgeted annual charges',
            numericImpact: 2950,
            creditImpact: 'Unnotified charge shortfalls can trigger unintended EMI bounce',
          },
        },
        translations: {
          en: 'Paying your EMI counts as agreeing to any quiet fee increase posted on their website.',
          hi: 'बैंक बिना आपको फोन या मेल किए अपनी वेबसाइट पर फीस बढ़ा सकता है। अगर आपने अगली EMI भर दी, तो मान लिया जाएगा कि आपने नई फीस मान ली है। RBI नियम के तहत कम से कम 30 दिन पहले SMS/ईमेल से बताना जरूरी है।',
          ta: 'உங்களுக்குத் தனிப்பட்ட முறையில் தெரிவிக்காமல் வங்கி தனது இணையதளத்தில் கட்டணங்களை உயர்த்தலாம்; அடுத்த EMI கட்டினாலே நீங்கள் சம்மதித்ததாக எடுத்துக்கொள்ளப்படும்.',
          te: 'బ్యాంకు మీకు నేరుగా చెప్పకుండా తన వెబ్‌సైట్‌లో ఛార్జీలు పెంచవచ్చు; మీరు తర్వాతి EMI కడితే చాలు దానికి ఒప్పుకున్నట్లే లెక్క.',
          kn: 'ಬ್ಯಾಂಕ್ ನಿಮಗೆ ನೇರವಾಗಿ ತಿಳಿಸದೆ ತನ್ನ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಶುಲ್ಕವನ್ನು ಹೆಚ್ಚಿಸಬಹುದು; ನೀವು ಮುಂದಿನ EMI ಕಟ್ಟಿದರೆ ಅದಕ್ಕೆ ಒಪ್ಪಿದ್ದೀರಿ ಎಂದು ಪರಿಗಣಿಸಲಾಗುತ್ತದೆ.',
          mr: 'बँक तुम्हाला थेट न कळवता वेबसाइटवर शुल्क वाढवू शकते आणि पुढचा EMI भरला म्हणजे तुमची संमती आहे असे मानले जाईल.',
        },
        redlineCounterProposal:
          'Amend Clause 11.4: "Any fee modification requires 30 days prior written notice via registered email and SMS, with borrower option to foreclose without penalty prior to effective date."',
        ombudsmanEscalation:
          'Subject: Objection to Unilateral Fee Revision without 30-Day KFS Notice\n\nDear Nodal Officer,\nPer RBI Key Fact Statement directions (2024), any charge not explicitly consented to with 30 days prior direct notice is unenforceable.',
      },
      {
        id: 'hdfc-c4',
        taxonomyCategory: 'Digital Fraud & Liability',
        clauseTitle: 'Electronic Instruction & Unauthorized Debit Indemnity',
        sectionRef: 'Clause 14.1 (Digital Banking)',
        rawText:
          'The Borrower irrevocably indemnifies the Bank against all losses arising from unauthorized electronic instructions or OTP compromises, regardless of the time elapsed before reporting.',
        highlightedTraps: ['irrevocably indemnifies', 'regardless of the time elapsed'],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'If hackers drain your linked loan/overdraft account, this clause claims you owe the bank everything even if you report the fraud within an hour.',
          trapWordplay:
            'Sweeping "irrevocably indemnifies... regardless of time elapsed" attempts to contractually override RBI’s statutory 3-day zero-liability protection.',
          rightVsWrong: {
            status: 'Violation',
            lawCitation: 'RBI DBR.No.Leg.BC.78/09.07.005/2017-18',
            explanation:
              'Bank contracts cannot waive statutory RBI zero-liability rules. Reporting third-party fraud within 3 working days legally fixes your liability at ₹0.',
          },
          worstCaseMath: {
            scenarioLabel: '₹2,50,000 unauthorized phishing/SIM-swap debit',
            estimatedImpact: '₹2,50,000 claimed by bank vs ₹0 actual legal liability',
            numericImpact: 250000,
            creditImpact: 'Disputed account freeze if bank refuses shadow credit',
          },
        },
        translations: {
          en: 'They claim you pay for all digital fraud, even though RBI guarantees ₹0 liability if reported in 3 days.',
          hi: 'यह क्लॉज कहता है कि अगर आपके खाते से ऑनलाइन फ्रॉड हो जाए तो पूरी जिम्मेदारी आपकी होगी। लेकिन सच्चाई यह है कि RBI के नियम के मुताबिक अगर आप 3 कामकाजी दिनों के अंदर शिकायत कर दें, तो आपकी देनदारी ₹0 है।',
          ta: 'ஆன்லைன் மோசடி நடந்தால் முழுப் பொறுப்பும் உங்களுடையது என இந்தப் பிரிவு சொல்கிறது. ஆனால் RBI விதிப்படி 3 வேலை நாட்களுக்குள் புகார் அளித்தால் உங்கள் இழப்பு ₹0 மட்டுமே.',
          te: 'ఆన్‌లైన్ మోసం జరిగితే మొత్తం నష్టం మీరే భరించాలని ఇందులో రాశారు. కానీ RBI నిబంధన ప్రకారం 3 పని దినాల్లోపు రిపోర్ట్ చేస్తే మీ బాధ్యత ₹0 మాత్రమే.',
          kn: 'ಆನ್‌ಲೈನ್ ವಂಚನೆ ನಡೆದರೆ ಸಂಪೂರ್ಣ ನಷ್ಟಕ್ಕೆ ನೀವೇ ಹೊಣೆ ಎಂದು ಈ ನಿಯಮ ಹೇಳುತ್ತದೆ. ಆದರೆ RBI ನಿಯಮದಂತೆ 3 ಕೆಲಸದ ದಿನಗಳಲ್ಲಿ ದೂರು ನೀಡಿದರೆ ನಿಮ್ಮ ಹೊಣೆಗಾರಿಕೆ ₹0 ಆಗಿರುತ್ತದೆ.',
          mr: 'ऑनलाइन फसवणूक झाल्यास सर्व जबाबदारी तुमची राहील असे हे कलम म्हणते. पण RBI च्या नियमानुसार 3 कामकाजाच्या दिवसांत तक्रार केल्यास तुमची जबाबदारी ₹0 असते.',
        },
        redlineCounterProposal:
          'Amend Clause 14.1 to incorporate RBI Circular DBR.No.Leg.BC.78/09.07.005/2017-18 zero-liability protection for timely reporting within 3 working days.',
        ombudsmanEscalation:
          'Subject: Unenforceable Digital Liability Waiver under Clause 14.1\n\nDear Nodal Officer,\nClause 14.1 purports to impose blanket liability regardless of reporting window, contravening RBI Circular DBR.No.Leg.BC.78/09.07.005/2017-18.',
      },
    ],
  },
  {
    id: 'icici-msme-udyam',
    title: 'ICICI Bank — MSME / Udyam Working Capital & Startup Term Loan',
    country: 'IN',
    countryName: 'India (RBI MSME)',
    bank: 'ICICI Bank',
    segment: 'startup_msme',
    productType: 'MSME / Udyam Loan',
    currencySymbol: '₹',
    currencyCode: 'INR',
    principalAmount: 4500000,
    headlineApr: 11.4,
    tenureMonths: 36,
    summaryVerdict:
      'Contains dangerous Cross-Default & Personal Asset Sweep plus an external-valuation Margin Call that can freeze startup working capital on a 15% collateral dip.',
    riskLevel: 'High Risk',
    piiRedactedCount: 3,
    piiDetectedTypes: ['PAN Card', 'Bank Account / Card', 'Email Address'],
    analyzedSource: 'library',
    clauses: [
      {
        id: 'icici-c1',
        taxonomyCategory: 'Cross-Default & Collateral Lien',
        clauseTitle: 'All-Facility Cross-Default & Personal Collateral Sweep',
        sectionRef: 'Clause 9.3 (Cross-Default)',
        rawText:
          'A default on any credit card, personal facility, or third-party guarantee held by any promoter with the Bank or any group entity shall trigger an immediate Event of Default under this MSME Term Loan, entitling the Bank to recall the entire ₹45,00,000 facility and exercise general lien over all personal deposits.',
        highlightedTraps: [
          'any credit card',
          'any group entity',
          'immediate Event of Default',
          'general lien over all personal deposits',
        ],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'Even if your startup pays every loan installment on time, a disputed ₹12,000 charge on a founder’s personal credit card lets the bank declare the entire ₹45 Lakh business loan defaulted and freeze personal savings accounts.',
          trapWordplay:
            'Linking "any credit card" and "any group entity" breaks the corporate veil between personal disputes and business credit.',
          rightVsWrong: {
            status: 'Grey Zone',
            lawCitation: 'RBI Master Direction on Lending to MSMEs & Fair Practices',
            explanation:
              'While general lien exists under Indian Contract Act §171, triggering immediate full loan recall over an unrelated small disputed credit card entry breaches proportionality under RBI Fair Practices.',
          },
          worstCaseMath: {
            scenarioLabel: 'Disputed ₹15,000 card bill triggers ₹45L business recall',
            estimatedImpact: '₹45,00,000 accelerated demand + frozen payroll account',
            numericImpact: 4500000,
            creditImpact: 'Business & Personal CIBIL downgraded simultaneously',
          },
        },
        translations: {
          en: 'A small personal credit card dispute can trigger immediate recall of your entire ₹45 Lakh business loan.',
          hi: 'अगर किसी डायरेक्टर के पर्सनल क्रेडिट कार्ड पर ₹10-15 हजार का भी विवाद हो गया, तो बैंक आपके पूरे ₹45 लाख के बिजनेस लोन को डिफॉल्ट मानकर तुरंत पूरा पैसा मांग सकता है और निजी बचत खाता फ्रीज कर सकता है।',
          ta: 'தனிப்பட்ட கிரெடிட் கார்டில் சிறிய தகராறு ஏற்பட்டாலும், உங்கள் ₹45 லட்சம் வணிகக் கடனை உடனடியாகத் திரும்பக் கேட்கவும் தனிப்பட்ட சேமிப்புக் கணக்கை முடக்கவும் இந்த விதி வழிவகுக்கிறது.',
          te: 'మీ వ్యక్తిగత క్రెడిట్ కార్డులో చిన్న వివాదం వచ్చినా, బ్యాంకు మీ ₹45 లక్షల బిజినెస్ లోన్ మొత్తాన్ని వెంటనే కట్టమని అడిగి, వ్యక్తిగత ఖాతాలను ఫ్రీజ్ చేయగలదు.',
          kn: 'ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್‌ನಲ್ಲಿ ಸಣ್ಣ ವಿವಾದವಾದರೂ, ಬ್ಯಾಂಕ್ ನಿಮ್ಮ ಇಡೀ ₹45 ಲಕ್ಷ ವ್ಯಾಪಾರ ಸಾಲವನ್ನು ತಕ್ಷಣವೇ ಮರುಪಾವತಿಸಲು ಕೇಳಿ ವೈಯಕ್ತಿಕ ಖಾತೆಗಳನ್ನು ಫ್ರೀಜ್ ಮಾಡಬಹುದು.',
          mr: 'तुमच्या वैयक्तिक क्रेडिट कार्डवर छोटासा वाद जरी झाला तरी बँक तुमचे संपूर्ण ₹45 लाखांचे बिझनेस लोन डिफॉल्ट मानून लगेच परत मागू शकते आणि वैयक्तिक खाती गोठवू शकते.',
        },
        redlineCounterProposal:
          'Narrow Clause 9.3: "Cross-default shall only trigger upon an undisputed payment default exceeding ₹2,50,000 remaining uncured for 30 days after written cure notice, excluding disputed card charges."',
        ombudsmanEscalation:
          'Subject: Redline Request — Restrict Overbroad Cross-Default in MSME Sanction Letter\n\nDear Relationship Manager,\nPer RBI MSME Fair Practices norms, an undisputed cure window of 30 days and materiality threshold must apply before accelerating a performing ₹45,00,000 facility.',
      },
      {
        id: 'icici-c2',
        taxonomyCategory: 'Margin Requirement & Bank Guarantee',
        clauseTitle: '15% Collateral Revaluation & 7-Day Cash Top-Up',
        sectionRef: 'Clause 6.4 (Margin Call)',
        rawText:
          'Should the Bank’s empanelled valuer assess a decline of 15% or more in the realizable value of hypothecated inventory or collateral, the Borrower must deposit matching cash margin within 7 calendar days or face automatic drawing-power freeze.',
        highlightedTraps: ['Bank’s empanelled valuer', '7 calendar days', 'automatic drawing-power freeze'],
        severity: 'caution',
        dimensions: {
          plainMeaning:
            'If the bank’s own valuer says your stock or collateral dropped 15% in value, you have just 7 calendar days (including weekends) to wire lakhs in cash or your working capital limit freezes instantly.',
          trapWordplay:
            'Using "7 calendar days" instead of 30 business days plus relying solely on the "Bank’s empanelled valuer" creates an artificial liquidity crunch.',
          rightVsWrong: {
            status: 'Compliant',
            lawCitation: 'RBI Prudential Norms on Working Capital Drawing Power',
            explanation:
              'Legally permitted for secured MSME working capital, but 7 calendar days without independent re-valuation is commercially aggressive and negotiable.',
          },
          worstCaseMath: {
            scenarioLabel: '15% valuation markdown on ₹45L collateral',
            estimatedImpact: '₹6,75,000 emergency cash margin required in 7 days',
            numericImpact: 675000,
            creditImpact: 'Drawing-power freeze halts supplier & payroll payments',
          },
        },
        translations: {
          en: 'A 15% collateral dip forces a ₹6,75,000 cash deposit in 7 calendar days.',
          hi: 'अगर बैंक के वैल्यूअर ने कहा कि आपके स्टॉक या प्रॉपर्टी की कीमत 15% कम हो गई है, तो आपको 7 दिन के अंदर ₹6.75 लाख कैश जमा करने होंगे, वरना आपकी वर्किंग कैपिटल लिमिट तुरंत रुक जाएगी।',
          ta: 'உங்கள் சொத்து மதிப்பு 15% குறைந்ததாக வங்கி மதிப்பீட்டாளர் கூறினால், 7 நாட்களுக்குள் ₹6.75 லட்சம் ரொக்கம் டெபாசிட் செய்ய வேண்டும்; இல்லையெனில் கணக்கு முடக்கப்படும்.',
          te: 'మీ స్టాక్ లేదా ఆస్తి విలువ 15% తగ్గిందని బ్యాంకు వ్యాల్యూయర్ చెబితే, 7 రోజుల్లో ₹6.75 లక్షలు క్యాష్ కట్టాలి, లేకపోతే వర్కింగ్ క్యాపిటల్ ఫ్రీజ్ అవుతుంది.',
          kn: 'ನಿಮ್ಮ ಆಸ್ತಿ ಮೌಲ್ಯ 15% ಕಡಿಮೆಯಾಗಿದೆ ಎಂದು ಬ್ಯಾಂಕ್ ಮೌಲ್ಯಮಾಪಕರು ಹೇಳಿದರೆ, 7 ದಿನಗಳಲ್ಲಿ ₹6.75 ಲಕ್ಷ ನಗದು ಠೇವಣಿ ಇಡಬೇಕು, ಇಲ್ಲದಿದ್ದರೆ ಲಿಮಿಟ್ ಫ್ರೀಜ್ ಆಗುತ್ತದೆ.',
          mr: 'तुमच्या मालमत्तेचे मूल्य 15% कमी झाल्याचे बँकेच्या व्हॅल्युअरने ठरवल्यास 7 दिवसांत ₹6.75 लाख रोख भरावे लागतील, अन्यथा वर्किंग कॅपिटल तात्काळ बंद केले जाईल.',
        },
        redlineCounterProposal:
          'Negotiate 30 business days cure window, independent second valuation right, and partial 50% margin step-up.',
        ombudsmanEscalation:
          'Subject: Commercial Redline on Clause 6.4 Margin Call Timeline\n\nDear MSME Credit Team,\nWe request extending the margin replenishment cure window from 7 calendar days to 30 business days with right to submit an IBBI-registered independent valuation.',
      },
      {
        id: 'icici-c3',
        taxonomyCategory: 'Dispute Resolution & Arbitral Seat',
        clauseTitle: 'Unilateral Sole Arbitrator Appointment',
        sectionRef: 'Clause 18.2 (Arbitration)',
        rawText:
          'All disputes shall be referred to a Sole Arbitrator appointed exclusively by the Managing Director of the Bank, with arbitral proceedings seated in Mumbai.',
        highlightedTraps: ['Sole Arbitrator appointed exclusively by the Managing Director'],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'If you ever sue or dispute a charge, the bank’s own Managing Director gets to pick the judge (arbitrator) who decides who wins.',
          trapWordplay:
            'Disguised as standard "arbitration," unilateral appointment strips neutrality from dispute resolution.',
          rightVsWrong: {
            status: 'Violation',
            lawCitation: 'Supreme Court of India — Perkins Eastman (2019) & CORE (2024) + Arbitration Act §12(5)',
            explanation:
              'Unilateral appointment of a sole arbitrator by an interested party (the Bank) is void and unenforceable under Indian law.',
          },
          worstCaseMath: {
            scenarioLabel: 'Biased ex-parte recovery award + distant Mumbai travel',
            estimatedImpact: '₹1,80,000+ legal defense & travel costs',
            numericImpact: 180000,
            creditImpact: 'Ex-parte award accelerates SARFAESI / recovery action',
          },
        },
        translations: {
          en: 'The bank wants to pick its own sole judge—this has been struck down by the Supreme Court.',
          hi: 'इस नियम में लिखा है कि विवाद होने पर जज (आर्बिट्रेटर) सिर्फ बैंक खुद चुनेगा। भारत के सुप्रीम कोर्ट ने ऐसे एकतरफा क्लॉज को अवैध घोषित किया है — दोनों पक्षों की सहमति से ही जज चुना जा सकता है।',
          ta: 'சிக்கல் வந்தால் நடுவரை வங்கியே தனியாகத் தேர்ந்தெடுக்கும் என்கிறது இந்தப் பிரிவு. உச்ச நீதிமன்றத் தீர்ப்பின்படி இது செல்லாது.',
          te: 'వివాదం వస్తే ఆర్బిట్రేటర్‌ను బ్యాంకు ఒక్కటే నియమిస్తుందని ఇందులో ఉంది. సుప్రీంకోర్టు తీర్పు ప్రకారం ఇలా ఏకపక్షంగా నియమించడం చెల్లదు.',
          kn: 'ವಿವಾದ ಉಂಟಾದರೆ ಬ್ಯಾಂಕ್ ಒಂದೇ ಆರ್ಬಿಟ್ರೇಟರ್ ಅನ್ನು ನೇಮಿಸುತ್ತದೆ ಎಂದು ಇದರಲ್ಲಿ ಇದೆ. ಸುಪ್ರೀಂ ಕೋರ್ಟ್ ತೀರ್ಪಿನಂತೆ ಇದು ಕಾನೂನುಬಾಹಿರವಾಗಿದೆ.',
          mr: 'वाद झाल्यास लवाद (Arbitrator) फक्त बँकच नेमेल असे यात लिहिले आहे. सर्वोच्च न्यायालयाच्या निर्णयानुसार असा एकतर्फी अधिकार बेकायदेशीर आहे.',
        },
        redlineCounterProposal:
          'Amend Clause 18.2: "Arbitration shall be conducted by an independent sole arbitrator mutually appointed by both parties or via an institutional panel (MCIA/DIAC)."',
        ombudsmanEscalation:
          'Subject: Void Unilateral Arbitration Clause under Section 12(5) Arbitration Act\n\nDear Legal & Credit Team,\nPer Supreme Court precedent (Perkins Eastman & CORE), unilateral appointment of a sole arbitrator by the lender is void.',
      },
    ],
  },
  {
    id: 'sbi-bg-insurance',
    title: 'SBI Commercial — Bank Guarantee, Margin & Agreed Bank Clause (Insurance)',
    country: 'IN',
    countryName: 'India (Corporate & Commercial)',
    bank: 'State Bank of India',
    segment: 'corporate_commercial',
    productType: 'Bank Guarantee',
    currencySymbol: '₹',
    currencyCode: 'INR',
    principalAmount: 10000000,
    headlineApr: 1.85,
    tenureMonths: 24,
    summaryVerdict:
      'Commercial Suite alert: Unconditional BG encashment + 25% rating-dip cash margin + Agreed Bank Clause insurance endorsement means insurer payouts bypass your business even during machinery repair claims.',
    riskLevel: 'High Risk',
    piiRedactedCount: 3,
    piiDetectedTypes: ['PAN Card', 'IFSC / Sort Code', 'Bank Account / Card'],
    analyzedSource: 'library',
    clauses: [
      {
        id: 'sbi-c1',
        taxonomyCategory: 'Margin Requirement & Bank Guarantee',
        clauseTitle: 'Unconditional First-Demand Encashment & Margin Top-Up',
        sectionRef: 'BG Indemnity Clause 3.1',
        rawText:
          'Upon receipt of any written demand from the Beneficiary, the Bank shall pay up to ₹1,00,00,000 forthwith without reference to the Applicant and without inquiring into any underlying contractual dispute, and should external credit rating fall by one notch, Applicant shall deposit 25% additional cash margin within 48 hours.',
        highlightedTraps: [
          'without reference to the Applicant',
          'without inquiring into any underlying contractual dispute',
          '25% additional cash margin within 48 hours',
        ],
        severity: 'caution',
        dimensions: {
          plainMeaning:
            'If your client makes an unfair claim against the ₹1 Crore Performance Bank Guarantee, the bank pays them immediately without asking you—and a single rating dip forces ₹25 Lakh cash top-up in 48 hours.',
          trapWordplay:
            'Autonomous BG wording paired with a hair-trigger "48 hours" margin call gives zero breathing room to contest wrongful invocation or fund cash flow.',
          rightVsWrong: {
            status: 'Compliant',
            lawCitation: 'RBI Master Circular on Guarantees & Co-acceptances',
            explanation:
              'Legally permitted for unconditional BGs, but SMEs/corporates can negotiate a "Documentary Claim" clause requiring an independent engineer’s default memo and a 15-day margin cure window.',
          },
          worstCaseMath: {
            scenarioLabel: 'Wrongful BG invocation or 1-notch rating dip',
            estimatedImpact: '₹1,00,00,000 immediate OD debit or ₹25,00,000 cash margin lock',
            numericImpact: 2500000,
            creditImpact: 'Account classification risk (SMA-2 / NPA) within 30 days if unfunded',
          },
        },
        translations: {
          en: 'If your client invokes the ₹1 Crore BG, the bank pays without checking who is right—add a documentary proof requirement and 15-day margin window.',
          hi: 'अगर आपके क्लाइंट ने ₹1 करोड़ की बैंक गारंटी भुनाने की मांग की, तो बैंक आपसे पूछे बिना तुरंत पैसे दे देगा और क्रेडिट रेटिंग गिरने पर 48 घंटे में ₹25 लाख कैश मार्जिन मांगेगा। शर्त में पहले लिखित नोटिस और 15 दिन का समय जुड़वाएं।',
          ta: 'உங்கள் வாடிக்கையாளர் ₹1 கோடி வங்கி உத்தரவாதத்தைக் கேட்டால், வங்கி உங்களிடம் கேட்காமலேயே பணத்தை வழங்கிவிடும்.',
          te: 'మీ క్లయింట్ ₹1 కోటి బ్యాంక్ గ್ಯారెంటీని క్లెయిమ్ చేస్తే, బ్యాంకు మిమ్మల్ని అడగకుండానే డబ్బు చెల్లించేస్తుంది.',
          kn: 'ನಿಮ್ಮ ಗ್ರಾಹಕರು ₹1 ಕೋಟಿ ಬ್ಯಾಂಕ್ ಗ್ಯಾರಂಟಿಯನ್ನು ಕ್ಲೈಮ್ ಮಾಡಿದರೆ, ಬ್ಯಾಂಕ್ ನಿಮ್ಮನ್ನು ಕೇಳದೆಯೇ ಹಣವನ್ನು ಪಾವತಿಸುತ್ತದೆ.',
          mr: 'तुमच्या ग्राहकाने ₹1 कोटीची बँक गॅरंटी मागितल्यास बँक तुम्हाला न विचारता लगेच पैसे देईल आणि 48 तासांत ₹25 लाख कॅश मार्जिन मागेल.',
        },
        redlineCounterProposal:
          'Add documentary condition: "Claim demand must be accompanied by a 15-day prior written cure notice and certified non-performance memo; margin top-ups allow 15 business days."',
        ombudsmanEscalation:
          'Subject: Documentary Invocation Safeguard on ₹1 Cr Performance BG\n\nDear SME Trade Finance Desk,\nPlease incorporate a documentary claim checklist (15-day cure notice copy) and extend the 48-hour margin top-up cure period to 15 business days.',
      },
      {
        id: 'sbi-c2',
        taxonomyCategory: 'Cross-Default & Collateral Lien',
        clauseTitle: 'Agreed Bank Clause — Insurance Claim Diversion',
        sectionRef: 'Insurance Endorsement Clause 5',
        rawText:
          'All insurance policies covering plant, inventory, and receivables must carry the "Agreed Bank Clause," whereby all claim monies shall be payable solely to the Bank, which may appropriate proceeds toward unmatured debt at its sole discretion.',
        highlightedTraps: ['payable solely to the Bank', 'appropriate proceeds toward unmatured debt', 'sole discretion'],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'If a fire or flood damages your factory and the insurer approves a ₹35 Lakh claim to rebuild, the insurer pays the bank instead of you—and the bank can use it to pay off future loan installments instead of letting you repair your factory.',
          trapWordplay:
            'The benign-sounding "Agreed Bank Clause" gives the bank absolute discretion to keep insurance payouts even when your loan is completely up to date and not in default.',
          rightVsWrong: {
            status: 'Grey Zone',
            lawCitation: 'IRDAI Standard Fire Policy Agreed Bank Clause & RBI Fair Practices',
            explanation:
              'Standard under IRDAI Agreed Bank Clause, but SMEs can require the bank to release claim funds for asset reinstatement whenever the loan account is Standard / non-NPA.',
          },
          worstCaseMath: {
            scenarioLabel: '₹35,00,000 factory damage insurance claim appropriated by bank',
            estimatedImpact: '₹35,00,000 working-capital repair shortfall',
            numericImpact: 3500000,
            creditImpact: 'Business shutdown due to inability to replace damaged machinery',
          },
        },
        translations: {
          en: 'Under the Agreed Bank Clause, insurance payouts go straight to the bank—add a rider requiring release for repairs if your loan is regular.',
          hi: 'अगर फैक्ट्री में आग या नुकसान होने पर ₹35 लाख का बीमा क्लेम पास होता है, तो पैसा आपको नहीं बल्कि सीधे बैंक को मिलेगा—और बैंक उसे मरम्मत के लिए देने के बजाय लोन चुकाने में काट सकता है।',
          ta: 'தொழிற்சாலை காப்பீட்டுத் தொகை உங்களுக்குப் பதிலாக வங்கிக்குச் செல்லும்; கடன் சரியாகக் கட்டப்பட்டிருந்தால் பழுதுபார்ப்புக்குப் பணத்தை விடுவிக்க வேண்டும் எனத் திருத்தம் கேளுங்கள்.',
          te: 'ఫ్యాక్టరీ ఇన్సూరెన్స్ క్లెయిమ్ డబ్బులు మీకు కాకుండా నేరుగా బ్యాంకుకు వెళ్తాయి. మీ లోన్ సక్రమంగా ఉంటే రిపేర్లకు డబ్బు ఇచ్చేలా నిబంధన చేర్చండి.',
          kn: 'ಫ್ಯಾಕ್ಟರಿ ವಿಮಾ ಕ್ಲೈಮ್ ಹಣ ನಿಮಗೆ ಬರದೆ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್‌ಗೆ ಹೋಗುತ್ತದೆ. ನಿಮ್ಮ ಸಾಲ ಸರಿಯಾಗಿದ್ದರೆ ದುರಸ್ತಿಗೆ ಹಣ ಬಿಡುಗಡೆ ಮಾಡುವಂತೆ ತಿದ್ದುಪಡಿ ಕೇಳಿ.',
          mr: 'कारखान्याचा विमा क्लेम मंजूर झाल्यास पैसे तुम्हाला न मिळता थेट बँकेला जातील. तुमचे कर्ज नियमित असल्यास दुरुस्तीसाठी पैसे देण्याची अट घाला.',
        },
        redlineCounterProposal:
          'Add proviso: "So long as the Borrower account is Standard (non-SMA/non-NPA), insurance proceeds up to ₹50,00,000 shall be released into an escrow account strictly for asset repair/reinstatement."',
        ombudsmanEscalation:
          'Subject: Modification to Agreed Bank Clause Proceeds Utilization\n\nDear Credit Monitoring Team,\nPlease record a standing instruction under the Agreed Bank Clause that insurance claim proceeds for a Standard account shall be released for business asset reinstatement.',
      },
    ],
  },
  {
    id: 'chase-sapphire-card',
    title: 'JPMorgan Chase — Sapphire Credit Cardmember Agreement',
    country: 'US',
    countryName: 'United States (CFPB / Reg Z)',
    bank: 'JPMorgan Chase',
    segment: 'retail',
    productType: 'Credit Card',
    currencySymbol: '$',
    currencyCode: 'USD',
    principalAmount: 15000,
    headlineApr: 21.49,
    tenureMonths: 12,
    summaryVerdict:
      'Contains a 29.99% Penalty APR trigger with daily compounding, a 60-day Reg Z billing dispute cutoff, and a binding arbitration class-action waiver.',
    riskLevel: 'Moderate Caution',
    piiRedactedCount: 2,
    piiDetectedTypes: ['US SSN', 'Bank Account / Card'],
    analyzedSource: 'library',
    clauses: [
      {
        id: 'chase-c1',
        taxonomyCategory: 'Penal Charges & Compounding',
        clauseTitle: '29.99% Penalty APR & Daily Balance Compounding',
        sectionRef: 'Pricing Schedule — Penalty APR',
        rawText:
          'If you make a late payment or a payment is returned unpaid, we may increase your Variable APR up to a Penalty APR of 29.99%, calculated using the Daily Balance Method (including new transactions) compounded daily.',
        highlightedTraps: ['Penalty APR of 29.99%', 'compounded daily', 'including new transactions'],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'One returned payment or missed due date can hike your rate from 21.49% to 29.99% on future spending—and interest compounds every single day.',
          trapWordplay:
            'Burying "Daily Balance Method (including new transactions)" means you lose the interest-free grace period immediately upon carrying even $1 past due.',
          rightVsWrong: {
            status: 'Compliant',
            lawCitation: '12 CFR § 1026.55 (CARD Act / Regulation Z)',
            explanation:
              'Permitted for NEW purchases with 45 days advance notice; however, applying 29.99% retroactively to EXISTING balances is illegal unless you are more than 60 days delinquent.',
          },
          worstCaseMath: {
            scenarioLabel: '$10,000 carried balance after Penalty APR trigger',
            estimatedImpact: '$3,475/yr interest (+$1,050/yr jump over base APR)',
            numericImpact: 1050,
            creditImpact: '30+ day late mark drops FICO score by 60–110 points',
          },
        },
        translations: {
          en: 'A single returned payment can jump your rate to 29.99% compounded daily and strip your grace period.',
          hi: 'अगर एक भी पेमेंट लेट हुई या बाउंस हुई, तो आपका ब्याज 21.49% से बढ़कर 29.99% हो सकता है और रोज़ ब्याज पर ब्याज (daily compounding) लगेगा।',
          ta: 'ஒரு தவணை தாமதமானாலும் வட்டி 29.99% ஆக உயர்ந்து தினசரி வட்டி கணக்கிடப்படும்.',
          te: 'ఒక్క పేమెంట్ ఆలస్యమైనా వడ్డీ 29.99% కి పెరిగి రోజువారీ చక్రవడ్డీ పడుతుంది.',
          kn: 'ಒಂದು ಪಾವತಿ ತಡವಾದರೂ ಬಡ್ಡಿ ದರ 29.99% ಕ್ಕೆ ಏರಿ ಪ್ರತಿದಿನ ಚಕ್ರಬಡ್ಡಿ ಲೆಕ್ಕವಾಗುತ್ತದೆ.',
          mr: 'एक जरी पेमेंट चुकले तरी व्याजदर 29.99% पर्यंत वाढू शकतो आणि दररोज चक्रवाढ व्याज आकारले जाईल.',
        },
        redlineCounterProposal:
          'Enable autopay for minimum payment due and request Reg Z 6-month good-behavior cure reinstatement if triggered.',
        ombudsmanEscalation:
          'Subject: Reg Z (12 CFR § 1026.55) Challenge to Retroactive Penalty APR\n\nDear Chase Cardmember Services / CFPB,\nUnder the CARD Act (12 CFR § 1026.55), penalty APRs may only apply to existing balances after 60+ days delinquency. Please restore the base APR on existing balances immediately.',
      },
      {
        id: 'chase-c2',
        taxonomyCategory: 'Digital Fraud & Liability',
        clauseTitle: 'Unauthorized Charges & 60-Day Statement Cutoff',
        sectionRef: 'Your Billing Rights (Reg Z / EFTA)',
        rawText:
          'You must notify us in writing within 60 days after the error appeared on your statement. Failure to notify within this statutory window may waive chargeback recovery on recurring merchant debits.',
        highlightedTraps: ['notify us in writing within 60 days', 'waive chargeback recovery'],
        severity: 'caution',
        dimensions: {
          plainMeaning:
            'If a fraudulent or erroneous charge hits your statement and you miss the 60-day written notice deadline, you risk losing statutory dispute protection.',
          trapWordplay:
            'Saying "notify us in writing" in fine print lets issuers deny phone-only disputes if you don’t submit a formal written/portal ticket.',
          rightVsWrong: {
            status: 'Compliant',
            lawCitation: '12 CFR § 1026.13 (Reg Z) & 12 CFR § 1005.6 (Reg E)',
            explanation:
              'Credit card fraud liability is capped at $50 ($0 under network zero-liability) by federal law, but formal billing error rights require written notice within 60 days.',
          },
          worstCaseMath: {
            scenarioLabel: 'Unnoticed $1,850 unauthorized recurring subscription',
            estimatedImpact: '$1,850 unrecoverable if missed beyond 60 days on debit/ACH',
            numericImpact: 1850,
            creditImpact: 'Disputed balances frozen from adverse reporting during timely Reg Z probe',
          },
        },
        translations: {
          en: 'Always submit billing disputes in writing within 60 days—phone calls alone do not preserve Reg Z legal protections.',
          hi: 'बिल में कोई गलत या फ्रॉड चार्ज दिखे तो सिर्फ फोन कॉल न करें—60 दिन के भीतर लिखित/ईमेल या पोर्टल से शिकायत दर्ज करें।',
          ta: 'தவறான கட்டணம் இருந்தால் 60 நாட்களுக்குள் எழுத்துப்பூர்வமாகப் புகார் அளிக்க வேண்டும்.',
          te: 'తప్పుడు ఛార్జీలు కనిపిస్తే 60 రోజుల్లోగా రాతపూర్వకంగా ఫిర్యాదు చేయాలి.',
          kn: 'ತಪ್ಪು ಶುಲ್ಕ ಕಂಡುಬಂದರೆ 60 ದಿನಗಳ ಒಳಗೆ ಲಿಖಿತವಾಗಿ ದೂರು ನೀಡಬೇಕು.',
          mr: 'बिलात चुकीची रक्कम दिसल्यास केवळ फोन न करता 60 दिवसांच्या आत लेखी तक्रार नोंदवा.',
        },
        redlineCounterProposal:
          'Always file disputes via certified online dispute portal or letter within 60 days of statement date.',
        ombudsmanEscalation:
          'Subject: Formal Written Billing Error Notice under 12 CFR § 1026.13\n\nDear Billing Error Department,\nPursuant to Regulation Z, I am submitting written notice within 60 days disputing the unauthorized charge listed below.',
      },
    ],
  },
  {
    id: 'amex-business-gold',
    title: 'American Express — Business Gold & Corporate Charge Line',
    country: 'US',
    countryName: 'United States (CFPB / Commercial)',
    bank: 'American Express',
    segment: 'startup_msme',
    productType: 'Credit Card',
    currencySymbol: '$',
    currencyCode: 'USD',
    principalAmount: 50000,
    headlineApr: 19.99,
    tenureMonths: 12,
    summaryVerdict:
      'Startup & Commercial Card alert: Dynamic "Pay Over Time" spending cap can be slashed without notice, and Corporate Officers face Joint & Several personal liability.',
    riskLevel: 'Moderate Caution',
    piiRedactedCount: 2,
    piiDetectedTypes: ['US SSN', 'Email Address'],
    analyzedSource: 'library',
    clauses: [
      {
        id: 'amex-c1',
        taxonomyCategory: 'Unilateral Modification & Deemed Consent',
        clauseTitle: 'Dynamic Spending Cap Reduction & Pay-Over-Time Recall',
        sectionRef: 'Cardmember Agreement Part 2 §3',
        rawText:
          'We may reduce your Pay Over Time limit or impose a hard spending cap at any time without prior notice based on proprietary risk models, requiring full immediate payment of any balance above the newly reduced limit.',
        highlightedTraps: ['without prior notice', 'proprietary risk models', 'full immediate payment'],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'If your startup relies on Amex for AWS/cloud or ad spend, Amex can slash your $50,000 limit to $10,000 overnight and demand immediate payment of the $40,000 difference.',
          trapWordplay:
            'Calling it "No Preset Spending Limit" makes startups think they have unlimited flexibility, while the fine print allows sudden algorithmic limit cuts with immediate due-in-full demand.',
          rightVsWrong: {
            status: 'Grey Zone',
            lawCitation: 'CFPB Commercial Credit & ECOA Adverse Action Notice Rules',
            explanation:
              'Commercial cards lack full consumer CARD Act protections, though material credit-limit reductions often trigger Equal Credit Opportunity Act (ECOA) adverse action explanation rights.',
          },
          worstCaseMath: {
            scenarioLabel: 'Sudden 60% limit cut during peak ad/cloud billing cycle',
            estimatedImpact: '$30,000 immediate due-in-full cash crunch',
            numericImpact: 30000,
            creditImpact: 'Failed cloud/AWS charges halt SaaS operations',
          },
        },
        translations: {
          en: 'Amex can cut your Pay Over Time cap overnight and demand immediate payment of the excess balance.',
          hi: 'अगर आपका स्टार्टअप क्लाउड या विज्ञापन खर्च के लिए Amex इस्तेमाल करता है, तो बैंक बिना पूर्व सूचना के आपकी लिमिट अचानक कम कर सकता है और बचा हुआ पैसा तुरंत मांग सकता है।',
          ta: 'முன்னறிவிப்பின்றி உங்கள் வரம்பைக் குறைத்து உடனடி பணம் கேட்க இந்த விதி அனுமதிக்கிறது.',
          te: 'ముందస్తు సమాచారం లేకుండా మీ పరిమితిని తగ్గించి, మిగిలిన మొత్తాన్ని వెంటనే కట్టమని అడగవచ్చు.',
          kn: 'ಮುನ್ಸೂಚನೆ ಇಲ್ಲದೆ ನಿಮ್ಮ ಮಿತಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ ತಕ್ಷಣ ಹಣ ಕಟ್ಟಲು ಕೇಳಬಹುದು.',
          mr: 'पूर्वसूचना न देता तुमची मर्यादा कमी करून तात्काळ पैसे मागण्याचा अधिकार बँकेकडे आहे.',
        },
        redlineCounterProposal:
          'Negotiate a Corporate Card Addendum specifying 15 business days advance notice before non-default limit reductions.',
        ombudsmanEscalation:
          'Subject: ECOA Adverse Action Explanation Request — Sudden Limit Reduction\n\nDear American Express Commercial Risk,\nPlease provide written specific reasons for the spending cap reduction under ECOA / Regulation B.',
      },
    ],
  },
  {
    id: 'barclays-uk-sme',
    title: 'Barclays UK & EU — Business Term Loan, Guarantee & GDPR Credit Terms',
    country: 'UK',
    countryName: 'UK & EU (FCA / GDPR)',
    bank: 'Barclays Bank UK',
    segment: 'corporate_commercial',
    productType: 'MSME / Udyam Loan',
    currencySymbol: '£',
    currencyCode: 'GBP',
    principalAmount: 80000,
    headlineApr: 9.6,
    tenureMonths: 60,
    summaryVerdict:
      'Hidden "Wholesale Swap Break Cost" formula can add £5,660 on early exit, plus an unlimited "All Monies" Director Personal Guarantee and GDPR Art. 22 automated profiling waiver.',
    riskLevel: 'High Risk',
    piiRedactedCount: 2,
    piiDetectedTypes: ['Bank Account / Card', 'Email Address'],
    analyzedSource: 'library',
    clauses: [
      {
        id: 'uk-c1',
        taxonomyCategory: 'Prepayment & Foreclosure Penalty',
        clauseTitle: 'Opaque "Breakage Cost" Early Settlement Formula',
        sectionRef: 'Clause 8.2 (Early Repayment)',
        rawText:
          'Upon early prepayment in whole or part, the Borrower shall pay an Early Settlement Break Cost calculated by the Bank as the net present value of the difference between the fixed contract rate and prevailing wholesale swap rates, plus a 1.5% administrative fee.',
        highlightedTraps: [
          'calculated by the Bank',
          'wholesale swap rates',
          '1.5% administrative fee',
        ],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'If UK interest rates fall and you try to pay off or refinance your £80,000 loan early, Barclays charges you all the future swap profit they expected to make—plus 1.5%.',
          trapWordplay:
            'Hiding behind "net present value of wholesale swap rates" makes it impossible for a small business owner to calculate the exit fee before signing.',
          rightVsWrong: {
            status: 'Grey Zone',
            lawCitation: 'FCA Consumer Duty (PRIN 2A) & Consumer Credit Act 1974',
            explanation:
              'Under FCA Consumer Duty, opaque breakage formulas without worked cash examples fail the "Consumer Understanding" and "Fair Value" outcomes for small/micro-enterprises.',
          },
          worstCaseMath: {
            scenarioLabel: 'Refinance £56,000 balance in Year 2 after 1.5% BoE rate drop',
            estimatedImpact: '£4,820 hidden break cost + £840 admin fee',
            numericImpact: 5660,
            creditImpact: 'Locks business into uncompetitive fixed rate during downturn',
          },
        },
        translations: {
          en: 'Opaque swap-rate breakage math can trap your business with a £5,660 exit bill if Bank of England rates drop.',
          hi: 'अगर भविष्य में ब्याज दरें गिरती हैं और आप यह £80,000 का लोन जल्दी बंद करना चाहें, तो बैंक के जटिल फॉर्मूले से आपको £5,660 तक की भारी एग्जिट फीस देनी पड़ सकती है।',
          ta: 'வட்டி விகிதம் குறையும்போது கடனை முன்கூட்டியே அடைத்தால் £5,660 வரை மறைமுக அபராதம் வரலாம்.',
          te: 'వడ్డీ రేట్లు తగ్గినప్పుడు లోన్ ముందే క్లోజ్ చేస్తే £5,660 వరకు అదనపు ఛార్జీ పడవచ్చు.',
          kn: 'ಬಡ್ಡಿ ದರ ಇಳಿಕೆಯಾದಾಗ ಸಾಲವನ್ನು ಮುಂಚಿತವಾಗಿ ಮುಚ್ಚಿದರೆ £5,660 ವರೆಗೆ ಶುಲ್ಕ ಬೀಳಬಹುದು.',
          mr: 'व्याजदर कमी झाल्यावर कर्ज लवकर बंद करायचे असल्यास £5,660 पर्यंत छुपे शुल्क भरावे लागू शकते.',
        },
        redlineCounterProposal:
          'Replace wholesale swap breakage with a transparent flat 1.0% early settlement fee capped at £1,000, or provide worked sensitivity table prior to execution.',
        ombudsmanEscalation:
          'Subject: FCA Consumer Duty (PRIN 2A) Review — Opaque Early Settlement Break Cost\n\nDear Barclays Business Complaints Team / Financial Ombudsman Service,\nClause 8.2 imposes an opaque wholesale swap breakage calculation without worked examples, breaching FCA Consumer Duty transparency requirements.',
      },
      {
        id: 'uk-c2',
        taxonomyCategory: 'Cross-Default & Collateral Lien',
        clauseTitle: 'Uncapped "All Monies" Director Personal Guarantee & GDPR Profiling',
        sectionRef: 'Clause 12.1 & Data Schedule §4',
        rawText:
          'Each Director jointly and severally guarantees not only the £80,000 Term Loan but all present and future liabilities ("All Monies"), continuing indefinitely even after resignation, and consents to automated credit-bureau profiling and 12-year data retention.',
        highlightedTraps: ['jointly and severally', 'All Monies', 'even after resignation', 'automated credit-bureau profiling'],
        severity: 'predatory',
        dimensions: {
          plainMeaning:
            'Even if you leave the company later, you remain 100% personally liable for every future debt the company ever takes—and waive rights against automated algorithmic credit downgrades.',
          trapWordplay:
            '"All Monies" silently expands an £80,000 loan guarantee into an unlimited blank cheque, while bundling broad GDPR profiling consent inside the guarantee.',
          rightVsWrong: {
            status: 'Violation',
            lawCitation: 'FCA CONC 5.2A · UK/EU GDPR Art. 22 & Art. 5(1)(e)',
            explanation:
              'Under UK/EU GDPR Art. 22, individuals cannot be forced to waive human review of automated credit decisions, and 12-year blanket retention exceeds necessity post-closure.',
          },
          worstCaseMath: {
            scenarioLabel: 'Co-director draws extra £40,000 overdraft post-departure',
            estimatedImpact: '£120,000 personal home/asset exposure',
            numericImpact: 120000,
            creditImpact: 'Personal CCJ / automated credit downgrade risk across EU/UK bureaus',
          },
        },
        translations: {
          en: 'An "All Monies" guarantee holds you liable after resignation, and bundled GDPR consent waives automated profiling protections.',
          hi: 'यह "All Monies" गारंटी आपके ₹80,000 पाउंड लोन के साथ-साथ कंपनी के हर भविष्य के कर्ज के लिए आपकी निजी संपत्ति को जोखिम में डालती है—और GDPR के तहत ऑटोमेटेड क्रेडिट प्रोफाइलिंग का अधिकार भी छीनती है।',
          ta: 'நீங்கள் இயக்குநர் பதவியில் இருந்து விலகினாலும், நிறுவனத்தின் எதிர்காலக் கடன்களுக்கும் நீங்களே பொறுப்பாவீர்கள்.',
          te: 'మీరు డైరెక్టర్‌గా రాజీనామా చేసినా సరే, కంపెనీ భవిష్యత్తులో తీసుకునే అప్పులకు కూడా మీ వ్యక్తిగత ఆస్తులు బాధ్యత వహిస్తాయి.',
          kn: 'ನೀವು ನಿರ್ದೇಶಕ ಹುದ್ದೆಗೆ ರಾಜೀనాಾಮೆ ನೀಡಿದ ನಂತರವೂ, ಕಂಪನಿಯ ಭವಿಷ್ಯದ ಸಾಲಗಳಿಗೆ ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಆಸ್ತಿ ಹೊಣೆಯಾಗುತ್ತದೆ.',
          mr: 'तुम्ही संचालक पदाचा राजीनामा दिल्यानंतरही कंपनीच्या भविष्यातील सर्व कर्जांसाठी तुमची वैयक्तिक मालमत्ता जबाबदार राहील.',
        },
        redlineCounterProposal:
          'Cap personal guarantee strictly at £80,000 principal only (delete "All Monies") and strike bundled GDPR Art. 22 automated-decision waiver.',
        ombudsmanEscalation:
          'Subject: LSB Guarantee Transparency & UK/EU GDPR Art. 22 Review\n\nDear Barclays Credit Risk & Data Protection Officer,\nWe request capping the Personal Guarantee at £80,000 and confirming human-review rights under UK/EU GDPR Article 22.',
      },
    ],
  },
];

export const STRESS_SCENARIOS: StressScenario[] = [
  {
    id: 'job-loss',
    label: 'Income Pause / Job Loss (2 Months)',
    shortDesc: 'Miss 2 consecutive monthly payments and cure in Month 3',
    triggerCategories: ['Penal Charges & Compounding', 'Cross-Default & Collateral Lien'],
    computeImpact: (doc) => {
      const monthlyRate = doc.headlineApr / 100 / 12;
      const emi =
        doc.tenureMonths > 0 && monthlyRate > 0
          ? (doc.principalAmount * monthlyRate * Math.pow(1 + monthlyRate, doc.tenureMonths)) /
            (Math.pow(1 + monthlyRate, doc.tenureMonths) - 1)
          : doc.principalAmount * 0.03;
      const hasCompounding = doc.clauses.some(
        (c) => c.taxonomyCategory === 'Penal Charges & Compounding' && c.severity !== 'compliant'
      );
      const extraCost = Math.round(emi * (hasCompounding ? 0.14 : 0.06) * 2);
      const triggered = doc.clauses
        .filter((c) =>
          ['Penal Charges & Compounding', 'Cross-Default & Collateral Lien'].includes(c.taxonomyCategory)
        )
        .map((c) => c.id);

      return {
        extraCost,
        monthlyDelta: Math.round(extraCost / 2),
        creditImpact: '60+ DPD delinquency reported to credit bureaus (-75 to -110 pts)',
        triggeredClauseIds: triggered,
        explanation: hasCompounding
          ? 'Compounding penal charges + bounce fees stack on two missed EMIs, and cross-default language risks accelerating linked accounts.'
          : 'Late fees apply on missed installments, though statutory non-compounding rules cap runaway penalty debt.',
        mitigationTip:
          'Request a 60-day restructuring/moratorium in writing BEFORE the first due date to prevent DPD reporting and penal compounding.',
      };
    },
  },
  {
    id: 'early-exit',
    label: 'Early Foreclosure in Year 2',
    shortDesc: 'Pay off 100% of remaining balance at Month 18',
    triggerCategories: ['Prepayment & Foreclosure Penalty'],
    computeImpact: (doc) => {
      const remainingBalance = doc.principalAmount * 0.68;
      const hasForeclosureTrap = doc.clauses.some(
        (c) => c.taxonomyCategory === 'Prepayment & Foreclosure Penalty' && c.severity !== 'compliant'
      );
      const penaltyPct = doc.country === 'UK' ? 0.065 : doc.country === 'IN' ? 0.0472 : 0.02;
      const extraCost = hasForeclosureTrap ? Math.round(remainingBalance * penaltyPct) : 0;
      const triggered = doc.clauses
        .filter((c) => c.taxonomyCategory === 'Prepayment & Foreclosure Penalty')
        .map((c) => c.id);

      return {
        extraCost,
        monthlyDelta: 0,
        creditImpact: 'Positive long-term score impact upon full closure',
        triggeredClauseIds: triggered,
        explanation: hasForeclosureTrap
          ? `Foreclosure lock-in / breakage formula extracts ${Math.round(penaltyPct * 1000) / 10}% of the remaining balance on exit.`
          : 'Zero prepayment penalty applies under floating-rate regulatory protections.',
        mitigationTip:
          doc.country === 'IN'
            ? 'Cite RBI DBOD.Dir.BC.No.110/2013-14 if floating/EBLR to demand 0% foreclosure charges.'
            : 'Ask for a written 1% cap on early settlement fees before signing.',
      };
    },
  },
  {
    id: 'rate-hike',
    label: 'Interest Rate Hike (+2.00% Benchmark)',
    shortDesc: 'Central bank repo / base rate rises by 200 bps',
    triggerCategories: ['Interest Reset & Benchmark', 'Unilateral Modification & Deemed Consent'],
    computeImpact: (doc) => {
      const oldR = doc.headlineApr / 100 / 12;
      const newR = (doc.headlineApr + 2.0) / 100 / 12;
      const n = Math.max(doc.tenureMonths, 12);
      const emiOld =
        oldR > 0
          ? (doc.principalAmount * oldR * Math.pow(1 + oldR, n)) / (Math.pow(1 + oldR, n) - 1)
          : doc.principalAmount / n;
      const emiNew =
        newR > 0
          ? (doc.principalAmount * newR * Math.pow(1 + newR, n)) / (Math.pow(1 + newR, n) - 1)
          : doc.principalAmount / n;
      const monthlyDelta = Math.round(emiNew - emiOld);
      const extraCost = Math.round(monthlyDelta * n);
      const triggered = doc.clauses
        .filter((c) =>
          ['Interest Reset & Benchmark', 'Unilateral Modification & Deemed Consent'].includes(
            c.taxonomyCategory
          )
        )
        .map((c) => c.id);

      return {
        extraCost,
        monthlyDelta,
        creditImpact: 'Higher debt-to-income ratio; silent tenure extension can push past retirement',
        triggeredClauseIds: triggered,
        explanation:
          'A +2.0% upward reset increases monthly outflow and total lifetime interest across the remaining tenure.',
        mitigationTip:
          'Opt to increase monthly payment rather than letting the bank silently extend your loan tenure.',
      };
    },
  },
  {
    id: 'margin-call',
    label: 'Collateral / Rating Drop (-15%)',
    shortDesc: 'Valuation dip triggers margin replenishment or BG top-up',
    triggerCategories: ['Margin Requirement & Bank Guarantee', 'Cross-Default & Collateral Lien'],
    computeImpact: (doc) => {
      const extraCost = Math.round(doc.principalAmount * 0.15);
      const triggered = doc.clauses
        .filter((c) =>
          ['Margin Requirement & Bank Guarantee', 'Cross-Default & Collateral Lien'].includes(
            c.taxonomyCategory
          )
        )
        .map((c) => c.id);

      return {
        extraCost,
        monthlyDelta: 0,
        creditImpact: 'Working capital freeze risks missed supplier invoices & SMA-1 status',
        triggeredClauseIds: triggered,
        explanation:
          'A 15% collateral valuation markdown activates margin top-up calls requiring immediate liquid cash injection.',
        mitigationTip:
          'Negotiate a 15–30 business-day cure window and right to counter with an independent registered valuer.',
      };
    },
  },
];

export const CLAUSE_LIBRARY: ClauseLibraryItem[] = [
  {
    id: 'lib-in-penal',
    jurisdiction: 'IN',
    bank: 'HDFC Bank',
    segment: 'retail',
    productType: 'Personal Loan',
    taxonomyCategory: 'Penal Charges & Compounding',
    seoSlug: 'india/hdfc-bank-penal-interest-compounding',
    title: 'Capitalized Penal Interest vs. Flat Penal Charge',
    bankPattern: 'HDFC Bank & Private Retail Sanction Letters',
    predatoryText:
      'Overdue EMI shall attract penal interest at 24% p.a. compounded monthly and added to principal.',
    standardFairText:
      'Overdue principal shall attract a one-time non-compounding penal charge of 1% per month, never capitalized into principal.',
    trapSignal: '"penal interest" + "compounded monthly"',
    lawCitation: 'RBI/2023-24/53 DoR.MCS.REC.28 (Aug 18, 2023)',
    worstCaseExample: 'Turns a ₹30,000 missed EMI into ₹3,840+ compounding penalties in 60 days',
  },
  {
    id: 'lib-in-foreclose',
    jurisdiction: 'IN',
    bank: 'HDFC Bank',
    segment: 'retail',
    productType: 'Personal Loan',
    taxonomyCategory: 'Prepayment & Foreclosure Penalty',
    seoSlug: 'india/hdfc-foreclosure-lock-in-penalty',
    title: 'Internal Benchmark Foreclosure Lock-In',
    bankPattern: 'HDFC Bank & Consumer NBFCs',
    predatoryText:
      'No prepayment for 12 months; 4% + GST foreclosure fee thereafter despite internal rate reset rights.',
    standardFairText:
      'Zero prepayment or foreclosure charges on floating-rate individual loans linked to Repo EBLR.',
    trapSignal: '"internal reset benchmark" + "4% foreclosure"',
    lawCitation: 'RBI DBOD.Dir.BC.No.110/2013-14',
    worstCaseExample: 'Costs ₹44,368 to exit a ₹9.4L remaining balance early',
  },
  {
    id: 'lib-in-crossdefault',
    jurisdiction: 'IN',
    bank: 'ICICI Bank',
    segment: 'startup_msme',
    productType: 'MSME / Udyam Loan',
    taxonomyCategory: 'Cross-Default & Collateral Lien',
    seoSlug: 'india/icici-msme-cross-default-personal-lien',
    title: 'Personal Card to Startup MSME Cross-Default',
    bankPattern: 'ICICI MSME Working Capital & Cash Credit',
    predatoryText:
      'Default on any personal credit card by any promoter accelerates the entire ₹45L business loan immediately.',
    standardFairText:
      'Cross-default triggers solely upon undisputed loan default > ₹2.5L uncured for 30 days post written notice.',
    trapSignal: '"any credit card" + "immediate Event of Default"',
    lawCitation: 'RBI MSME Fair Practices & Contract Proportionality',
    worstCaseExample: 'A ₹15,000 disputed card bill freezes a ₹45,00,000 business payroll account',
  },
  {
    id: 'lib-in-agreed-bank',
    jurisdiction: 'IN',
    bank: 'State Bank of India',
    segment: 'corporate_commercial',
    productType: 'Agreed Bank Clause (Insurance)',
    taxonomyCategory: 'Cross-Default & Collateral Lien',
    seoSlug: 'india/sbi-agreed-bank-clause-insurance-diversion',
    title: 'Agreed Bank Clause Insurance Diversion',
    bankPattern: 'SBI Commercial & SME Plant/Stock Insurance',
    predatoryText:
      'All insurance claim proceeds payable solely to Bank to adjust against unmatured debt at Bank’s sole discretion.',
    standardFairText:
      'While account is Standard (non-NPA), insurance claim funds shall be released for asset repair/reinstatement.',
    trapSignal: '"solely to the Bank" + "unmatured debt"',
    lawCitation: 'IRDAI Agreed Bank Clause & RBI Fair Practices',
    worstCaseExample: 'Diverts ₹35L factory fire payout away from urgent machinery repair',
  },
  {
    id: 'lib-in-bg-margin',
    jurisdiction: 'IN',
    bank: 'State Bank of India',
    segment: 'corporate_commercial',
    productType: 'Bank Guarantee',
    taxonomyCategory: 'Margin Requirement & Bank Guarantee',
    seoSlug: 'india/sbi-bank-guarantee-48h-margin-call',
    title: 'Unconditional BG Encashment & 48-Hour Margin Call',
    bankPattern: 'Commercial Performance Bank Guarantees',
    predatoryText:
      'Pay on first written demand without inquiry; 1-notch rating dip requires 25% additional cash margin within 48 hours.',
    standardFairText:
      'Require 15-day documentary cure notice copy on invocation and 15 business days for margin top-up.',
    trapSignal: '"without inquiry" + "48 hours cash margin"',
    lawCitation: 'RBI Master Circular on Guarantees & Co-acceptances',
    worstCaseExample: 'Locks ₹25,00,000 emergency cash inside 48 hours or triggers SMA-2',
  },
  {
    id: 'lib-us-penalty-apr',
    jurisdiction: 'US',
    bank: 'JPMorgan Chase',
    segment: 'retail',
    productType: 'Credit Card',
    taxonomyCategory: 'Penal Charges & Compounding',
    seoSlug: 'us/chase-penalty-apr-daily-compounding',
    title: 'Retroactive Penalty APR & Grace Period Loss',
    bankPattern: 'JPMorgan Chase & US Card Issuers',
    predatoryText:
      'Late payment triggers 29.99% Penalty APR on all balances with daily compounding and immediate loss of grace period.',
    standardFairText:
      'Penalty APR applies only to NEW transactions after 45 days written notice; existing balances protected until 60+ days past due.',
    trapSignal: '"Penalty APR 29.99%" + "Daily Balance Method"',
    lawCitation: 'CFPB CARD Act / Reg Z (12 CFR § 1026.55)',
    worstCaseExample: 'Adds $1,050+/yr in extra interest on a $10,000 balance',
  },
  {
    id: 'lib-us-amex-limit',
    jurisdiction: 'US',
    bank: 'American Express',
    segment: 'startup_msme',
    productType: 'Credit Card',
    taxonomyCategory: 'Unilateral Modification & Deemed Consent',
    seoSlug: 'us/amex-business-dynamic-limit-slash',
    title: 'Sudden Commercial Spending Cap Reduction',
    bankPattern: 'American Express Business Charge & Pay Over Time',
    predatoryText:
      'We may slash your Pay Over Time limit at any time without notice and require immediate payment of excess balances.',
    standardFairText:
      'Provide 15 business days advance notice and specific ECOA reasons prior to non-default cap reductions.',
    trapSignal: '"without prior notice" + "full immediate payment"',
    lawCitation: 'CFPB Commercial Credit & ECOA Reg B',
    worstCaseExample: 'Triggers an overnight $30,000 AWS/ad-spend cash crunch for startups',
  },
  {
    id: 'lib-uk-breakcost',
    jurisdiction: 'UK',
    bank: 'Barclays Bank UK',
    segment: 'corporate_commercial',
    productType: 'MSME / Udyam Loan',
    taxonomyCategory: 'Prepayment & Foreclosure Penalty',
    seoSlug: 'uk/barclays-wholesale-swap-breakage-fee',
    title: 'Wholesale Swap Breakage Early Exit Fee & GDPR Profiling',
    bankPattern: 'Barclays UK & EU SME Term Facilities',
    predatoryText:
      'Early settlement incurs Bank-calculated NPV swap breakage cost plus 1.5% admin fee; borrower consents to automated profiling.',
    standardFairText:
      'Transparent flat 1% early settlement fee capped at £1,000 plus explicit GDPR Art. 22 human review rights.',
    trapSignal: '"NPV wholesale swap rates" + "automated profiling"',
    lawCitation: 'FCA Consumer Duty (PRIN 2A) & UK/EU GDPR Art. 22',
    worstCaseExample: 'Creates a £5,660 surprise exit bill when refinancing a £56k loan',
  },
];

export const ADVISOR_PROFILES: AdvisorProfile[] = [
  {
    id: 'adv-ca-mehta',
    name: 'CA Siddharth Mehta, FCA',
    role: 'Chartered Accountant (CA)',
    jurisdictions: ['IN'],
    specialty: 'MSME / Udyam Term Loans, Penal Charge Reversals & Agreed Bank Clause Audits',
    turnaround: 'Same-day review (4 hrs)',
    feeLabel: '₹1,499 / agreement',
    reviewsCount: 148,
    accentColor: '#F4F03A',
  },
  {
    id: 'adv-dsa-kapoor',
    name: 'Ananya Kapoor',
    role: 'Loan DSA / Debt Broker',
    jurisdictions: ['IN'],
    specialty: 'HDFC vs ICICI Pre-Sign Term Negotiation, Repo EBLR Switching & Foreclosure Waivers',
    turnaround: 'Within 6 hrs',
    feeLabel: '₹999 / term-sheet',
    reviewsCount: 94,
    accentColor: '#B9F0C6',
  },
  {
    id: 'adv-inc-nair',
    name: 'Vikram Nair',
    role: 'Startup Incubator Mentor',
    jurisdictions: ['IN', 'US'],
    specialty: 'Founder Cross-Default Carve-Outs, Amex Corporate Limits & BG Margin Covenants',
    turnaround: '24 hrs',
    feeLabel: '$49 / review',
    reviewsCount: 62,
    accentColor: '#A9A2E0',
  },
  {
    id: 'adv-wealth-ellis',
    name: 'claire Ellis, CFA',
    role: 'Wealth Advisor',
    jurisdictions: ['US', 'UK'],
    specialty: 'CFPB Reg Z / Reg E Escalations, Barclays Swap Breakage & FCA Consumer Duty Claims',
    turnaround: '24 hrs',
    feeLabel: '$79 / review',
    reviewsCount: 112,
    accentColor: '#6BE8F2',
  },
];

export const SAAS_PARTNER_TIERS: SaasPartnerTier[] = [
  {
    id: 'tier-dsa',
    audienceTitle: 'For Solo Loan DSAs & Advisors',
    priceMonthly: 49,
    monthlySeats: '1 Partner Seat',
    docQuota: '25 MSME / Retail Audits per month',
    features: [
      'White-label 4-Dimension Client PDF Reports',
      'HDFC / ICICI / SBI Redline Counter-Proposal Pack',
      'PII Auto-Redaction & Zero-Retention Compliance',
    ],
    accentBg: '#F3F0E6',
  },
  {
    id: 'tier-ca',
    audienceTitle: 'For CA Practices & Wealth Teams',
    priceMonthly: 119,
    monthlySeats: '5 Team Seats',
    docQuota: '100 MSME / Udyam & BG Audits per month',
    features: [
      'Commercial Bank Guarantee & Agreed Bank Clause Suite',
      'Multi-Language Client Voice Summaries (6 Languages)',
      'One-Click RBI / CFPB / FCA Ombudsman Filing Queue',
    ],
    accentBg: '#F4F03A',
  },
  {
    id: 'tier-incubator',
    audienceTitle: 'For Startup Incubators & Commercial Desks',
    priceMonthly: 199,
    monthlySeats: '15 Partner Seats',
    docQuota: 'Unlimited Audits · API & Bulk Folder Sync',
    features: [
      'Cross-Border Regulatory Graph (India + US + UK/EU GDPR)',
      'Dedicated CA / Legal Escalation Queue for Portfolio Startups',
      'Custom Bank-to-Bank Covenant Benchmarking',
    ],
    accentBg: '#B9F0C6',
  },
];

export function computeDigitalFraudVerdict(params: {
  jurisdiction: JurisdictionCode;
  hoursElapsed: number;
  amount: number;
  faultSource: 'bank_breach' | 'third_party_no_otp' | 'shared_credentials';
  accountTier: 'retail_savings' | 'credit_card_or_od' | 'bsbda';
}): {
  liabilityAmount: number;
  currencySymbol: string;
  tierLabel: string;
  citation: string;
  resolutionWindow: string;
  explanation: string;
  disputeEmail: string;
} {
  const { jurisdiction, hoursElapsed, amount, faultSource, accountTier } = params;

  if (jurisdiction === 'IN') {
    const workingDays = hoursElapsed / 24;
    if (faultSource === 'bank_breach') {
      return {
        liabilityAmount: 0,
        currencySymbol: '₹',
        tierLabel: 'Zero Liability (₹0)',
        citation: 'RBI DBR.No.Leg.BC.78/09.07.005/2017-18 Para 6(a)',
        resolutionWindow: 'Shadow credit within 10 working days · Final closure within 90 days',
        explanation:
          'Contributory fraud or negligence on the part of the bank results in ₹0 customer liability regardless of when you reported it.',
        disputeEmail: buildIndiaDisputeEmail(amount, hoursElapsed, 0, 'bank_breach'),
      };
    }

    if (faultSource === 'third_party_no_otp') {
      if (workingDays <= 3) {
        return {
          liabilityAmount: 0,
          currencySymbol: '₹',
          tierLabel: 'Zero Liability (₹0)',
          citation: 'RBI DBR.No.Leg.BC.78/09.07.005/2017-18 Para 6(b)',
          resolutionWindow: 'Shadow credit within 10 working days · Final closure within 90 days',
          explanation:
            'Because you reported within 3 working days and neither you nor the bank caused the breach, your statutory liability is strictly ₹0.',
          disputeEmail: buildIndiaDisputeEmail(amount, hoursElapsed, 0, 'third_party_no_otp'),
        };
      }
      if (workingDays <= 7) {
        const cap = accountTier === 'bsbda' ? 5000 : accountTier === 'retail_savings' ? 10000 : 25000;
        const liability = Math.min(amount, cap);
        return {
          liabilityAmount: liability,
          currencySymbol: '₹',
          tierLabel: `Capped Liability (Max ₹${cap.toLocaleString('en-IN')})`,
          citation: 'RBI DBR.No.Leg.BC.78/09.07.005/2017-18 Para 7(ii)',
          resolutionWindow: 'Shadow credit for excess amount within 10 working days',
          explanation: `Reporting between 4 and 7 working days caps your maximum exposure at ₹${cap.toLocaleString('en-IN')} for this account tier; the bank absorbs the remaining ₹${Math.max(0, amount - liability).toLocaleString('en-IN')}.`,
          disputeEmail: buildIndiaDisputeEmail(amount, hoursElapsed, liability, 'third_party_no_otp'),
        };
      }
      return {
        liabilityAmount: amount,
        currencySymbol: '₹',
        tierLabel: 'Board-Policy Assessment (>7 Days)',
        citation: 'RBI DBR.No.Leg.BC.78/09.07.005/2017-18 Para 7(iii)',
        resolutionWindow: 'Determined by Bank Board-approved fraud policy',
        explanation:
          'Reporting after 7 working days shifts assessment to the bank’s Board-approved policy—however, you can still contest if the bank failed to send mandatory real-time SMS/email transaction alerts.',
        disputeEmail: buildIndiaDisputeEmail(amount, hoursElapsed, amount, 'third_party_no_otp'),
      };
    }

    return {
      liabilityAmount: amount,
      currencySymbol: '₹',
      tierLabel: 'Pre-Reporting Customer Risk (Contestable if No Alerts)',
      citation: 'RBI DBR.No.Leg.BC.78/09.07.005/2017-18 Para 7(i)',
      resolutionWindow: 'Zero liability for ANY transactions occurring AFTER reporting to bank',
      explanation:
        'If credentials/OTP were shared, pre-reporting loss normally falls on the customer—EXCEPT the bank bears 100% of any debits after you reported, and burden of proving negligence lies on the bank.',
      disputeEmail: buildIndiaDisputeEmail(amount, hoursElapsed, amount, 'shared_credentials'),
    };
  }

  if (jurisdiction === 'US') {
    const days = hoursElapsed / 24;
    const isCard = accountTier === 'credit_card_or_od';
    if (isCard) {
      return {
        liabilityAmount: 0,
        currencySymbol: '$',
        tierLabel: 'Zero / $50 Federal Cap (Reg Z)',
        citation: '12 CFR § 1026.12 (Truth in Lending Act / Reg Z)',
        resolutionWindow: 'No collection of disputed sum during investigation',
        explanation:
          'Under TILA/Reg Z, federal law caps unauthorized credit card liability at $50 (and $0 if only card info—not physical card—was used, or under issuer Zero Liability).',
        disputeEmail: `Subject: Formal Reg Z Unauthorized Credit Card Dispute ($${amount.toLocaleString('en-US')})\n\nDear Card Fraud & Billing Error Team,\nPursuant to 12 CFR § 1026.12 & § 1026.13, I am disputing unauthorized transactions totaling $${amount.toLocaleString('en-US')} reported within ${Math.round(hoursElapsed)} hours. Under Reg Z, my maximum liability is $0–$50.`,
      };
    }
    if (faultSource !== 'shared_credentials' || days <= 2) {
      const cap = faultSource === 'bank_breach' ? 0 : Math.min(amount, 50);
      return {
        liabilityAmount: cap,
        currencySymbol: '$',
        tierLabel: cap === 0 ? 'Zero Liability ($0)' : 'Capped at $50 (Reg E)',
        citation: '12 CFR § 1005.6 (EFTA / Regulation E)',
        resolutionWindow: 'Provisional credit within 10 business days',
        explanation:
          'Under Reg E, unauthorized electronic transfers without a lost physical debit card carry $0 liability if reported within 60 days ($50 cap within 2 business days for lost card).',
        disputeEmail: `Subject: Formal Reg E Electronic Fund Transfer Dispute ($${amount.toLocaleString('en-US')})\n\nDear Fraud Claims Officer,\nUnder 12 CFR § 1005.6 (Regulation E), I report an unauthorized EFT of $${amount.toLocaleString('en-US')} within ${Math.round(hoursElapsed)} hours.`,
      };
    }
    const cap = Math.min(amount, 500);
    return {
      liabilityAmount: cap,
      currencySymbol: '$',
      tierLabel: 'Capped at $500 (Reg E >2 Business Days)',
      citation: '12 CFR § 1005.6(b)(2) (Regulation E)',
      resolutionWindow: 'Provisional credit within 10 business days',
      explanation:
        'Reporting a lost debit device between 2 business days and 60 days caps liability at $500 under Regulation E.',
      disputeEmail: `Subject: Regulation E Dispute Notice ($${amount.toLocaleString('en-US')})\n\nDear Fraud Team,\nPlease investigate this unauthorized transfer under 12 CFR § 1005.6(b)(2) ($500 statutory cap).`,
    };
  }

  const liability = faultSource === 'shared_credentials' ? Math.min(amount, 100) : 0;
  return {
    liabilityAmount: liability,
    currencySymbol: '£',
    tierLabel: liability === 0 ? 'Full Refund (£0 Liability)' : 'PSR / APP £100 Max Excess',
    citation: 'Payment Services Regulations 2017 Reg. 76 & PSR APP Rules (2024)',
    resolutionWindow: 'Unauthorized: End of next business day · APP Scam: 5 business days',
    explanation:
      'UK Payment Services Regulations require immediate refund by the end of the next business day for unauthorized transactions; mandatory APP scam reimbursement applies up to £85,000 (max £100 excess).',
    disputeEmail: `Subject: Urgent PSR 2017 Reg. 76 / APP Reimbursement Claim (£${amount.toLocaleString('en-GB')})\n\nDear Fraud Resolution Team,\nUnder Payment Services Regulations 2017 Reg. 76 and the PSR Mandatory Reimbursement Requirement, I request immediate refund of £${amount.toLocaleString('en-GB')} reported within ${Math.round(hoursElapsed)} hours.`,
  };
}

function buildIndiaDisputeEmail(
  amount: number,
  hoursElapsed: number,
  liability: number,
  faultSource: string
): string {
  return `Subject: Mandatory Zero/Limited Liability Claim under RBI Circular DBR.No.Leg.BC.78/2017-18 (Amount: ₹${amount.toLocaleString('en-IN')})

Dear Nodal Officer / Fraud Grievance Cell,

I am formally reporting an unauthorized electronic banking transaction of ₹${amount.toLocaleString('en-IN')} discovered and reported within ${Math.round(hoursElapsed)} hours (${(hoursElapsed / 24).toFixed(1)} days).

Per Reserve Bank of India Master Circular DBR.No.Leg.BC.78/09.07.005/2017-18:
1. Fault Category: ${faultSource === 'bank_breach' ? 'Bank system / contributory breach' : faultSource === 'third_party_no_otp' ? 'Third-party breach (no customer credential sharing)' : 'Disputed incident requiring bank alert audit'}.
2. Customer Liability Cap: Strictly ₹${liability.toLocaleString('en-IN')}.
3. Mandatory Timeline: Under Para 9 & 10, the bank must credit shadow reversal of the eligible disputed amount within 10 working days and complete investigation within 90 days.

Please acknowledge this dispute ticket ID immediately.`;
}
