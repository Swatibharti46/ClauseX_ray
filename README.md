# ClauseX-ray [Gemini4Sprints submission 27/11/2026]

**Country-aware, multi-bank financial document intelligence** for retail borrowers, startups & MSMEs, corporate treasuries, Chartered Accountants (CAs), and loan DSAs.

Unlike generic NDA/SaaS contract scanners, **clauseX-ray** cross-references regulated banking agreements—personal loans, credit cards, MSME/Udyam sanction letters, Bank Guarantees, and Agreed Bank Insurance clauses—directly against central-bank law to expose linguistic wordplay traps, statutory violations, and exact worst-case currency impact before you sign.

---
Deployed Link : **https://github.com/Swatibharti46/ClauseX_ray**

Demo video: **https://www.youtube.com/watch?v=DRjMCO50UtI**

---

## Architecture: The 3-Layer Knowledge Engine

1. **Layer 1 — Universal Financial Taxonomy (The Skeleton)**
   Normalizes financial contracts into 8 standardized risk categories regardless of lender:
   - Interest Reset & Benchmark
   - Prepayment & Foreclosure Penalty
   - Cross-Default & Collateral Lien
   - Penal Charges & Compounding
   - Digital Fraud & Liability
   - Unilateral Modification & Deemed Consent
   - Margin Requirement & Bank Guarantee
   - Dispute Resolution & Arbitral Seat

2. **Layer 2 — Jurisdiction & Regulatory Graph (The Binding Law)**
   Cross-checks extracted clauses against binding central-bank rules and consumer statutes:
   - **India (`IN`)**: RBI Fair Practices Code, RBI Penal Charges Circular (Aug 2023), RBI Zero/Limited Customer Liability Framework, and IRDAI Agreed Bank Clause norms.
   - **United States (`US`)**: CFPB Regulation Z (TILA), Regulation E (Unauthorized Electronic Transfers), and the CARD Act.
   - **UK & EU (`UK`)**: FCA Consumer Duty, Payment Systems Regulator (PSR) APP Scam Reimbursement Rules, and GDPR Article 22.

3. **Layer 3 — Document-Specific 4-Dimension Verdict**
   Turns dense legal paragraphs into four structured action panels:
   - **01 · Plain Meaning**: Clear summary stripped of legalese.
   - **02 · Wordplay & Loophole X-Ray**: Highlights hidden traps such as *"at the sole discretion of the bank"*, *"deemed consent"*, penal interest compounding, and cross-default collateral seizures.
   - **03 · Right vs. Wrong**: Flags whether a clause is Compliant, a Grey Zone, or a Statutory Violation with exact regulatory citations.
   - **04 · Worst-Case Math**: Translates legal language into exact `₹ / $ / £` exposure and credit score impact, paired with redline counter-proposals and Ombudsman escalation drafts.

---

## Key Features & Workspaces

- **Overview Landing Page**: Geometric Blocks arrival screen introducing the 3-Layer architecture, animated square-grid backdrop, and instant launchers into every workspace and market.
- **Document X-Ray Analyzer**: Upload PDFs, photos, or pasted text—or filter pre-loaded real-world bank agreements by **Country**, **Customer Segment** (`Retail`, `Startups & MSME`, `Corporate & Commercial`), and **Bank** (`HDFC Bank`, `ICICI Bank`, `SBI`, `Chase`, `American Express`, `Barclays UK`). Includes conversational, spoken-style explanations in **English, Hindi, Tamil, Telugu, Kannada, and Marathi**.
- **Pre-Sign "What-If" Stress Lab**: Toggle real-world shocks—such as a 2-month income pause/job loss, Year-2 loan foreclosure, `+2.00%` benchmark rate hike, or `-15%` corporate credit-rating margin call—to see total extra cost before signing.
- **Bank-to-Bank Compare**: Side-by-side contract fairness comparison (`HDFC vs ICICI`, `Chase vs Amex`, `SBI BG vs Barclays SME`) scored out of 100 beyond headline APR.
- **Digital Fraud & Zero-Liability Shield**: Calculates exact customer liability based on jurisdiction, hours elapsed since unauthorized debit, and breach type (e.g., RBI's 3-working-day zero-liability window) and generates a ready-to-send dispute notice.
- **Interactive Clause Library (`+ Add Clause`)**: Searchable library of *Standard vs. Predatory* clauses by bank, segment, and market, with a `+ Add Clause` builder (`localStorage` persistence) to contribute custom bank patterns.
- **Commercial Suite, CAs & Partner SaaS**: Dedicated auditing for **Bank Guarantees (BG)**, **Risk & Margin Requirements**, and **Agreed Bank Clauses (Insurance)**, plus verified **Chartered Accountant (CA)**, **Loan DSA**, **Wealth Advisor**, and **Startup Incubator** consultations alongside **$49–$199/month SaaS partner seats**.
- **Guided Onboarding Wizard & X-Ray Financial Agent**: Interactive Framer Motion triage bot (`KlaviRobot`) and multi-step workspace setup wizard.

---

## Privacy & Zero-Retention PII Redaction

Sensitive identifiers (`PAN`, `Aadhaar`, `SSN`, bank account numbers, IFSC codes, credit card digits) are automatically masked **client-side** before document text is sent to `/api/klaviate/analyze`. Uploaded documents operate with zero-retention in-memory processing.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 6, Tailwind CSS v4, Framer Motion, Lucide React
- **Typography**: Self-hosted `Agrave Pro` (`public/fonts/`) paired with `@fontsource/plus-jakarta-sans`, `@fontsource/inter-tight`, and `@fontsource/jetbrains-mono`
- **Backend**: Node.js HTTP & API server (`server.ts` / `server/index.ts`) running via `tsx`, with Vite middleware in development and static `dist/` serving in production
- **AI Integration**: Server-side `@google/genai` integration (`server/klaviate.ts`) with deterministic offline fallbacks when `GEMINI_API_KEY` is not configured

---

## Project Structure

```text
├── public/
│   ├── fonts/                 # Self-hosted Agrave Pro .woff2 subsets
│   └── favicon.ico
├── server/
│   ├── config.ts              # Environment & model configuration
│   ├── index.ts               # API route router (/api/klaviate/*, /api/health, etc.)
│   └── klaviate.ts            # Gemini document X-ray, translation & bot triage handlers
├── src/
│   ├── components/
│   │   ├── AdvisorsPartnersView.tsx
│   │   ├── ClauseLibraryView.tsx
│   │   ├── CompareOffersView.tsx
│   │   ├── CornerSquaresBackdrop.tsx
│   │   ├── DocumentAnalyzerView.tsx
│   │   ├── FraudShieldView.tsx
│   │   ├── KlaviRobot.tsx
│   │   ├── LandingView.tsx
│   │   ├── OnboardingWizard.tsx
│   │   ├── StressSimulatorView.tsx
│   │   ├── TopNav.tsx
│   │   └── UploadModal.tsx
│   ├── klaviate/
│   │   ├── knowledgeBase.ts   # Regulatory graph, bank samples, clauses & advisors
│   │   ├── pii.ts             # On-device PAN/SSN/Aadhaar/account redaction
│   │   └── types.ts
│   ├── App.tsx
│   ├── index.css              # Tailwind v4, Agrave Pro @font-face & Blocks CSS tokens
│   └── main.tsx
├── server.ts                  # Full-stack entrypoint (Port 3000 in dev)
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### 1. Prerequisites

- **Node.js** `v20+` (tested on `v22.23.5`)
- **npm** or **bun**

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and add your Gemini API key if you want live AI analysis (the app also includes deterministic regulatory fallbacks when running offline):

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

### 4. Run in Development

```bash
npm run dev
```

Open `http://localhost:3000`.

### 5. Build & Run in Production

```bash
npm run build
NODE_ENV=production npm start
```

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts full-stack dev server with Vite middleware (`tsx server.ts`) |
| `npm run build` | Type-checks (`tsc --noEmit`) and builds production assets into `dist/` |
| `npm start` | Runs the production server (`tsx server.ts`) |
| `npm run lint` | Runs ESLint across TypeScript/TSX sources |
| `npm run typecheck` | Runs strict TypeScript validation |
| `npm test` | Runs Vitest test suite |

---

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Server and model configuration health check |
| `POST` | `/api/klaviate/analyze` | 3-Layer contract X-ray scan for uploaded PDFs, images, or text |
| `POST` | `/api/klaviate/translate` | Conversational spoken-language clause translation (`en`, `hi`, `ta`, `te`, `kn`, `mr`) |
| `POST` | `/api/klaviate/robot` | Guided X-Ray Financial Agent workspace router & Q&A |

---

## License

Private / All rights reserved unless specified otherwise in the repository.
