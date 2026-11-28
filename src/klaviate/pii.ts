import type { PiiRedactionResult } from './types.js';

interface PiiRule {
  label: string;
  regex: RegExp;
  mask: (match: string) => string;
}

const PII_RULES: PiiRule[] = [
  {
    label: 'PAN Card',
    regex: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/g,
    mask: () => '[REDACTED_PAN]',
  },
  {
    label: 'US SSN',
    regex: /\b\d{3}-\d{2}-\d{4}\b/g,
    mask: () => '[REDACTED_SSN]',
  },
  {
    label: 'Aadhaar ID',
    regex: /\b\d{4}[\s-]\d{4}[\s-]\d{4}\b/g,
    mask: () => '[REDACTED_AADHAAR]',
  },
  {
    label: 'Bank Account / Card',
    regex: /\b(?:\d[ -]?){11,16}\d\b/g,
    mask: (m) => {
      const digits = m.replace(/\D/g, '');
      const last4 = digits.slice(-4);
      return `[REDACTED_ACCT_••••${last4}]`;
    },
  },
  {
    label: 'IFSC / Sort Code',
    regex: /\b[A-Z]{4}0[A-Z0-9]{6}\b/g,
    mask: () => '[REDACTED_IFSC]',
  },
  {
    label: 'Email Address',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    mask: () => '[REDACTED_EMAIL]',
  },
  {
    label: 'Phone Number',
    regex: /(?:\+?\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g,
    mask: () => '[REDACTED_PHONE]',
  },
];

export function redactFinancialPii(input: string): PiiRedactionResult {
  let text = input;
  let count = 0;
  const detectedSet = new Set<string>();
  const maskedTokens: Array<{ type: string; masked: string }> = [];

  for (const rule of PII_RULES) {
    text = text.replace(rule.regex, (match) => {
      count += 1;
      detectedSet.add(rule.label);
      const masked = rule.mask(match);
      maskedTokens.push({ type: rule.label, masked });
      return masked;
    });
  }

  return {
    redactedText: text,
    redactedCount: count,
    detectedTypes: Array.from(detectedSet),
    maskedTokens,
  };
}
