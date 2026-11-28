import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileUp, Lock, ShieldCheck, X } from 'lucide-react';
import { redactFinancialPii } from '../klaviate/pii.js';
import type { DocumentAnalysis, JurisdictionCode, LanguageCode } from '../klaviate/types.js';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalysisComplete: (analysis: DocumentAnalysis) => void;
}

const SAMPLE_SNIPPET = `SANCTION LETTER - PAN: ABCDE1234F | A/C: 50100239481203 | IFSC: HDFC0001290
1. Interest Rate: Floating internal benchmark rate of 11.25% p.a., reset at the sole discretion of the Bank.
2. Penal Interest: Delay in EMI attracts 24% p.a. penal interest compounded monthly and added to principal.
3. Cross-Default: Any unpaid credit card bill triggers immediate recall of this facility.`;

export function UploadModal({ isOpen, onClose, onAnalysisComplete }: UploadModalProps) {
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [preferredCountry, setPreferredCountry] = useState<JurisdictionCode | 'AUTO'>('AUTO');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>('en');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const piiPreview = useMemo(() => redactFinancialPii(text), [text]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setFileName(file.name);

    if (file.type.startsWith('text/') || file.name.endsWith('.txt') || file.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = () => {
        setText(String(reader.result ?? ''));
        setFileBase64(null);
        setMimeType(null);
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const base64 = result.includes(',') ? result.split(',')[1] ?? '' : result;
      setFileBase64(base64);
      setMimeType(file.type || 'application/pdf');
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() && !fileBase64) {
      setErrorMsg('Paste a loan clause or upload a PDF/image/text agreement first.');
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const resp = await fetch('/api/klaviate/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: piiPreview.redactedText || undefined,
          fileBase64: fileBase64 || undefined,
          mimeType: mimeType || undefined,
          fileName: fileName || 'Pasted Agreement',
          preferredCountry: preferredCountry === 'AUTO' ? undefined : preferredCountry,
          preferredLanguage,
        }),
      });

      const data = (await resp.json()) as DocumentAnalysis & { error?: string };
      if (!resp.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }

      onAnalysisComplete(data);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze document.');
    } finally {
      setIsAnalyzing(false);
    }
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
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-[#F3F0E6] border-[2px] border-[#111111] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#111111] text-[#F3F0E6] border-b-[1.5px] border-[#111111] flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#F4F03A] font-semibold">
                  clauseX-ray · Zero-Retention Scanner
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold mt-0.5">
                  Upload Sanction Letter, Credit Card, or Bank Guarantee
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close upload modal"
                className="p-2 text-[#E6E4DE] hover:text-[#F4F03A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <label className="flex flex-col items-center justify-center border-[1.5px] border-dashed border-[#111111] p-5 bg-white hover:bg-[#E6E4DE] transition-colors cursor-pointer text-center">
                <FileUp className="w-6 h-6 mb-2" aria-hidden="true" />
                <span className="text-sm sm:text-base font-bold text-[#111111]">
                  {fileName ? `Selected: ${fileName}` : 'Upload PDF, PNG/JPG photo, or TXT contract'}
                </span>
                <span className="font-mono text-xs text-[#2C2B27] mt-1">
                  Auto-detects Country, Bank &amp; Product Type · Auto-deleted after scan
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.txt,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="agreement-text" className="font-mono text-xs uppercase tracking-[0.06em] font-bold text-[#111111]">
                    Or paste raw sanction / guarantee text
                  </label>
                  <button
                    type="button"
                    onClick={() => setText(SAMPLE_SNIPPET)}
                    className="font-mono text-xs uppercase underline font-bold text-[#111111] hover:text-[#FF5A14]"
                  >
                    Insert sample with PII
                  </button>
                </div>
                <textarea
                  id="agreement-text"
                  rows={5}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste clauses here..."
                  className="w-full p-3.5 text-sm font-mono bg-white border-[1.5px] border-[#111111] focus:outline-none leading-relaxed"
                />
              </div>

              {piiPreview.redactedCount > 0 && (
                <div className="p-3.5 bg-[#B9F0C6] border-[1.5px] border-[#111111] flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm space-y-1">
                    <p className="font-mono font-bold tabular-nums">
                      {piiPreview.redactedCount} PII fields masked prior to inference (
                      {piiPreview.detectedTypes.join(', ')})
                    </p>
                    <p className="font-mono text-xs truncate max-w-lg text-[#111111]">
                      {piiPreview.redactedText.slice(0, 120)}...
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="country-hint" className="font-mono text-xs uppercase tracking-[0.06em] font-bold text-[#111111]">
                    Regulatory Graph
                  </label>
                  <select
                    id="country-hint"
                    value={preferredCountry}
                    onChange={(e) => setPreferredCountry(e.target.value as JurisdictionCode | 'AUTO')}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold bg-white border-[1.5px] border-[#111111]"
                  >
                    <option value="AUTO">Auto-Detect Country &amp; Bank</option>
                    <option value="IN">India (RBI / IRDAI)</option>
                    <option value="US">United States (CFPB / Chase / Amex)</option>
                    <option value="UK">UK &amp; EU (FCA / GDPR)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="lang-hint" className="font-mono text-xs uppercase tracking-[0.06em] font-bold text-[#111111]">
                    Spoken Explanation Language
                  </label>
                  <select
                    id="lang-hint"
                    value={preferredLanguage}
                    onChange={(e) => setPreferredLanguage(e.target.value as LanguageCode)}
                    className="w-full px-3.5 py-2.5 text-sm font-semibold bg-white border-[1.5px] border-[#111111]"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="te">Telugu (తెలుగు)</option>
                    <option value="kn">Kannada (ಕನ್ನಡ)</option>
                    <option value="mr">Marathi (मराठी)</option>
                  </select>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3.5 bg-[#FF6B57] border-[1.5px] border-[#111111] text-sm font-semibold">
                  {errorMsg}
                </div>
              )}

              <div className="pt-3 border-t border-[#C9C5BA] flex flex-wrap items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#2C2B27] font-medium">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  Zero-retention PII protection enabled
                </span>
                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="px-5 py-2.5 font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.06em] bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] hover:bg-[#FF5A14] hover:text-[#111111] disabled:opacity-50 blocks-btn whitespace-nowrap"
                >
                  {isAnalyzing ? 'Running 3-Layer Scan...' : 'Run clauseX-ray'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
