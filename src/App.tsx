import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AdvisorsPartnersView } from './components/AdvisorsPartnersView.js';
import { ClauseLibraryView } from './components/ClauseLibraryView.js';
import { CompareOffersView } from './components/CompareOffersView.js';
import { CornerSquaresBackdrop } from './components/CornerSquaresBackdrop.js';
import { DocumentAnalyzerView } from './components/DocumentAnalyzerView.js';
import { FraudShieldView } from './components/FraudShieldView.js';
import { KlaviRobot } from './components/KlaviRobot.js';
import { LandingView } from './components/LandingView.js';
import { OnboardingWizard } from './components/OnboardingWizard.js';
import { StressSimulatorView } from './components/StressSimulatorView.js';
import { TopNav } from './components/TopNav.js';
import { UploadModal } from './components/UploadModal.js';
import { BANK_OPTIONS, SAMPLE_DOCUMENTS } from './klaviate/knowledgeBase.js';
import type {
  CustomerSegment,
  DocumentAnalysis,
  JurisdictionCode,
  LanguageCode,
  WorkspaceTab,
} from './klaviate/types.js';

export default function App() {
  const [documents, setDocuments] = useState<DocumentAnalysis[]>(SAMPLE_DOCUMENTS);
  const [activeDocId, setActiveDocId] = useState<string>(SAMPLE_DOCUMENTS[0]!.id);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('landing');

  // Interactive user selectors for Country, Segment, and Bank
  const [selectedCountry, setSelectedCountry] = useState<JurisdictionCode | 'ALL'>('ALL');
  const [selectedSegment, setSelectedSegment] = useState<CustomerSegment | 'ALL'>('ALL');
  const [selectedBank, setSelectedBank] = useState<string>('ALL');

  const [language, setLanguage] = useState<LanguageCode>('en');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [robotOpen, setRobotOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);

  // Stress lab state
  const [activeScenarios, setActiveScenarios] = useState<string[]>(['job-loss', 'early-exit']);

  // Fraud shield state
  const [fraudJurisdiction, setFraudJurisdiction] = useState<JurisdictionCode>('IN');
  const [fraudHours, setFraudHours] = useState<number>(36);
  const [fraudFault, setFraudFault] = useState<
    'bank_breach' | 'third_party_no_otp' | 'shared_credentials'
  >('third_party_no_otp');

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? documents[0]!;

  function syncActiveDocForFilters(
    nextCountry: JurisdictionCode | 'ALL',
    nextSegment: CustomerSegment | 'ALL',
    nextBank: string
  ) {
    const matches = documents.filter((d) => {
      if (nextCountry !== 'ALL' && d.country !== nextCountry) return false;
      if (nextSegment !== 'ALL' && d.segment !== nextSegment) return false;
      if (nextBank !== 'ALL' && d.bank !== nextBank) return false;
      return true;
    });
    if (matches.length > 0 && !matches.some((d) => d.id === activeDocId)) {
      setActiveDocId(matches[0]!.id);
    }
  }

  function handleSelectCountry(nextCountry: JurisdictionCode | 'ALL') {
    setSelectedCountry(nextCountry);
    let nextBank = selectedBank;
    if (nextCountry !== 'ALL' && selectedBank !== 'ALL') {
      const bankObj = BANK_OPTIONS.find((b) => b.name === selectedBank);
      if (bankObj && bankObj.country !== nextCountry) {
        nextBank = 'ALL';
        setSelectedBank('ALL');
      }
    }
    if (nextCountry !== 'ALL') {
      setFraudJurisdiction(nextCountry);
    }
    syncActiveDocForFilters(nextCountry, selectedSegment, nextBank);
  }

  function handleSelectSegment(nextSegment: CustomerSegment | 'ALL') {
    setSelectedSegment(nextSegment);
    syncActiveDocForFilters(selectedCountry, nextSegment, selectedBank);
  }

  function handleSelectBank(nextBank: string) {
    setSelectedBank(nextBank);
    syncActiveDocForFilters(selectedCountry, selectedSegment, nextBank);
  }

  function handleQuickLaunchMarket(country: JurisdictionCode, segment: CustomerSegment) {
    setSelectedCountry(country);
    setSelectedSegment(segment);
    setSelectedBank('ALL');
    setFraudJurisdiction(country);

    const exactMatch =
      documents.find((d) => d.country === country && d.segment === segment) ??
      documents.find((d) => d.country === country) ??
      documents[0];
    if (exactMatch) {
      setActiveDocId(exactMatch.id);
    }
    setActiveTab('analyzer');
  }

  function handleWizardComplete(config: {
    country: JurisdictionCode;
    segment: CustomerSegment;
    bank: string;
    targetTab: WorkspaceTab;
  }) {
    setSelectedCountry(config.country);
    setSelectedSegment(config.segment);
    setSelectedBank(config.bank);
    setFraudJurisdiction(config.country);

    const exactMatch =
      documents.find(
        (d) => d.country === config.country && d.bank === config.bank && d.segment === config.segment
      ) ??
      documents.find((d) => d.country === config.country && d.bank === config.bank) ??
      documents.find((d) => d.country === config.country && d.segment === config.segment) ??
      documents.find((d) => d.country === config.country);

    if (exactMatch) {
      setActiveDocId(exactMatch.id);
    }

    setActiveTab(config.targetTab);
    setWizardOpen(false);
  }

  function handleAnalysisComplete(newDoc: DocumentAnalysis) {
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedCountry('ALL');
    setSelectedSegment('ALL');
    setSelectedBank('ALL');
    setActiveDocId(newDoc.id);
    setActiveTab('analyzer');
  }

  function handleToggleScenario(id: string) {
    setActiveScenarios((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handlePreconfigureStress(scenarioId: string) {
    setActiveScenarios([scenarioId]);
  }

  function handlePreconfigureFraud(params: {
    jurisdiction: JurisdictionCode;
    hoursElapsed: number;
    faultSource: 'bank_breach' | 'third_party_no_otp' | 'shared_credentials';
  }) {
    setFraudJurisdiction(params.jurisdiction);
    setFraudHours(params.hoursElapsed);
    setFraudFault(params.faultSource);
  }

  function handleRobotSelectSegment(seg: CustomerSegment) {
    setSelectedSegment(seg);
    const match =
      documents.find((d) => d.segment === seg && (selectedCountry === 'ALL' || d.country === selectedCountry)) ??
      documents.find((d) => d.segment === seg);
    if (match) {
      setActiveDocId(match.id);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#E6E4DE] text-[#111111]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenUpload={() => setUploadOpen(true)}
        onOpenWizard={() => setWizardOpen(true)}
      />

      <div className="relative flex-1 flex flex-col overflow-x-clip">
        {activeTab !== 'landing' && <CornerSquaresBackdrop />}
        <main className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'landing' && (
                <LandingView
                  onNavigateTab={setActiveTab}
                  onOpenUpload={() => setUploadOpen(true)}
                  onOpenWizard={() => setWizardOpen(true)}
                  onOpenRobot={() => setRobotOpen(true)}
                  onQuickLaunchMarket={handleQuickLaunchMarket}
                />
              )}

              {activeTab === 'analyzer' && (
                <DocumentAnalyzerView
                  documents={documents}
                  activeDocId={activeDocId}
                  onSelectDoc={setActiveDocId}
                  selectedCountry={selectedCountry}
                  onSelectCountry={handleSelectCountry}
                  selectedSegment={selectedSegment}
                  onSelectSegment={handleSelectSegment}
                  selectedBank={selectedBank}
                  onSelectBank={handleSelectBank}
                  language={language}
                  onChangeLanguage={setLanguage}
                  onOpenRobot={() => setRobotOpen(true)}
                  onOpenUpload={() => setUploadOpen(true)}
                  onConsultAdvisor={() => setActiveTab('advisors')}
                />
              )}

              {activeTab === 'stress' && (
                <StressSimulatorView
                  documents={documents}
                  activeDocId={activeDocId}
                  onSelectDoc={setActiveDocId}
                  activeScenarios={activeScenarios}
                  onToggleScenario={handleToggleScenario}
                />
              )}

              {activeTab === 'compare' && <CompareOffersView documents={documents} />}

              {activeTab === 'fraud' && (
                <FraudShieldView
                  jurisdiction={fraudJurisdiction}
                  onChangeJurisdiction={setFraudJurisdiction}
                  hoursElapsed={fraudHours}
                  onChangeHours={setFraudHours}
                  faultSource={fraudFault}
                  onChangeFaultSource={setFraudFault}
                />
              )}

              {activeTab === 'library' && <ClauseLibraryView />}

              {activeTab === 'advisors' && (
                <AdvisorsPartnersView
                  documents={documents}
                  activeDocId={activeDocId}
                  onSelectCorporateDoc={(docId) => {
                    setSelectedCountry('ALL');
                    setSelectedSegment('ALL');
                    setSelectedBank('ALL');
                    setActiveDocId(docId);
                    setActiveTab('analyzer');
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <footer className="border-t-[1.5px] border-[#111111] bg-[#111111] text-[#F3F0E6]">
        <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 font-mono text-xs sm:text-sm uppercase tracking-[0.06em]">
          <div className="flex items-center gap-3">
            <span className="inline-block w-3 h-3 bg-[#F4F03A] shrink-0" aria-hidden="true" />
            <span>
              clauseX-ray · Country-Aware Financial Document Intelligence (India RBI · US CFPB · UK/EU FCA)
            </span>
          </div>
          <span className="text-[#E6E4DE]">
            Automatic PII Redaction · Zero Retention · CA &amp; Broker Partner Network
          </span>
        </div>
      </footer>

      <OnboardingWizard
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onComplete={handleWizardComplete}
      />

      <UploadModal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onAnalysisComplete={handleAnalysisComplete}
      />

      <KlaviRobot
        activeTab={activeTab}
        activeCountry={activeDoc.country}
        isOpen={robotOpen}
        onToggleOpen={setRobotOpen}
        onNavigateTab={setActiveTab}
        onSelectSampleDoc={setActiveDocId}
        onSelectLanguage={setLanguage}
        onSelectSegment={handleRobotSelectSegment}
        onPreconfigureStress={handlePreconfigureStress}
        onPreconfigureFraud={handlePreconfigureFraud}
        onOpenUpload={() => setUploadOpen(true)}
      />
    </div>
  );
}
