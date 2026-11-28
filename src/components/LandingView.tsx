import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Compass,
  GitCompare,
  ScanSearch,
  ShieldAlert,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';
import type { CustomerSegment, JurisdictionCode, WorkspaceTab } from '../klaviate/types.js';

interface LandingViewProps {
  onNavigateTab: (tab: WorkspaceTab) => void;
  onOpenUpload: () => void;
  onOpenWizard: () => void;
  onOpenRobot: () => void;
  onQuickLaunchMarket: (country: JurisdictionCode, segment: CustomerSegment) => void;
}

interface FloatingSquare {
  id: number;
  left: string;
  top: string;
  size: number;
  color: '#F4F03A' | '#111111' | '#E63228';
  dx: number;
  dy: number;
  duration: number;
  delay: number;
  rotateStep: number;
}

const SQUARE_PIECES: FloatingSquare[] = [
  { id: 1, left: '3%', top: '6%', size: 22, color: '#F4F03A', dx: 42, dy: 0, duration: 7.5, delay: 0, rotateStep: 90 },
  { id: 2, left: '11%', top: '14%', size: 14, color: '#111111', dx: 0, dy: 36, duration: 6.2, delay: 0.4, rotateStep: 0 },
  { id: 3, left: '19%', top: '5%', size: 26, color: '#E63228', dx: 34, dy: 24, duration: 8.4, delay: 0.2, rotateStep: 90 },
  { id: 4, left: '28%', top: '18%', size: 16, color: '#F4F03A', dx: -30, dy: 0, duration: 6.8, delay: 0.9, rotateStep: 0 },
  { id: 5, left: '38%', top: '8%', size: 20, color: '#111111', dx: 0, dy: 44, duration: 7.8, delay: 0.5, rotateStep: 90 },
  { id: 6, left: '47%', top: '15%', size: 18, color: '#E63228', dx: 38, dy: 0, duration: 6.5, delay: 1.1, rotateStep: 0 },
  { id: 7, left: '56%', top: '6%', size: 28, color: '#F4F03A', dx: 0, dy: 32, duration: 8.8, delay: 0.3, rotateStep: 90 },
  { id: 8, left: '65%', top: '16%', size: 16, color: '#111111', dx: -36, dy: 18, duration: 7.1, delay: 0.8, rotateStep: 0 },
  { id: 9, left: '74%', top: '7%', size: 24, color: '#E63228', dx: 28, dy: 0, duration: 7.4, delay: 0.1, rotateStep: 90 },
  { id: 10, left: '84%', top: '13%', size: 30, color: '#F4F03A', dx: -26, dy: 28, duration: 9.0, delay: 0.6, rotateStep: 90 },
  { id: 11, left: '93%', top: '8%', size: 18, color: '#111111', dx: 0, dy: 40, duration: 6.9, delay: 1.0, rotateStep: 0 },

  { id: 12, left: '6%', top: '34%', size: 18, color: '#E63228', dx: 0, dy: -32, duration: 7.2, delay: 0.4, rotateStep: 90 },
  { id: 13, left: '15%', top: '42%', size: 28, color: '#F4F03A', dx: 36, dy: 0, duration: 8.1, delay: 0.7, rotateStep: 0 },
  { id: 14, left: '25%', top: '35%', size: 14, color: '#111111', dx: 24, dy: 24, duration: 6.4, delay: 0.2, rotateStep: 90 },
  { id: 15, left: '43%', top: '38%', size: 20, color: '#E63228', dx: -28, dy: 0, duration: 7.6, delay: 1.2, rotateStep: 0 },
  { id: 16, left: '53%', top: '44%', size: 24, color: '#111111', dx: 0, dy: -36, duration: 8.3, delay: 0.3, rotateStep: 90 },
  { id: 17, left: '63%', top: '33%', size: 18, color: '#F4F03A', dx: 32, dy: 0, duration: 6.9, delay: 0.9, rotateStep: 0 },
  { id: 18, left: '72%', top: '41%', size: 26, color: '#111111', dx: -24, dy: 30, duration: 8.6, delay: 0.5, rotateStep: 90 },
  { id: 19, left: '82%', top: '35%', size: 20, color: '#E63228', dx: 0, dy: 34, duration: 7.1, delay: 0.1, rotateStep: 0 },
  { id: 20, left: '91%', top: '43%', size: 24, color: '#F4F03A', dx: -34, dy: 0, duration: 7.9, delay: 0.8, rotateStep: 90 },

  { id: 21, left: '4%', top: '62%', size: 26, color: '#111111', dx: 30, dy: -22, duration: 8.2, delay: 0.2, rotateStep: 90 },
  { id: 22, left: '14%', top: '70%', size: 16, color: '#E63228', dx: 0, dy: 30, duration: 6.6, delay: 0.6, rotateStep: 0 },
  { id: 23, left: '24%', top: '64%', size: 22, color: '#F4F03A', dx: 38, dy: 0, duration: 7.5, delay: 1.0, rotateStep: 90 },
  { id: 24, left: '35%', top: '68%', size: 18, color: '#111111', dx: -28, dy: 20, duration: 7.3, delay: 0.4, rotateStep: 0 },
  { id: 25, left: '46%', top: '61%', size: 24, color: '#F4F03A', dx: 0, dy: 34, duration: 8.0, delay: 0.7, rotateStep: 90 },
  { id: 26, left: '58%', top: '69%', size: 16, color: '#E63228', dx: 30, dy: 0, duration: 6.4, delay: 0.1, rotateStep: 0 },
  { id: 27, left: '68%', top: '63%', size: 28, color: '#F4F03A', dx: -32, dy: -20, duration: 8.9, delay: 0.5, rotateStep: 90 },
  { id: 28, left: '79%', top: '68%', size: 20, color: '#111111', dx: 0, dy: -30, duration: 7.2, delay: 0.9, rotateStep: 0 },
  { id: 29, left: '89%', top: '62%', size: 24, color: '#E63228', dx: -26, dy: 24, duration: 7.8, delay: 0.3, rotateStep: 90 },

  { id: 30, left: '8%', top: '87%', size: 20, color: '#F4F03A', dx: 36, dy: 0, duration: 7.0, delay: 0.4, rotateStep: 90 },
  { id: 31, left: '21%', top: '89%', size: 24, color: '#E63228', dx: 0, dy: -28, duration: 8.1, delay: 0.8, rotateStep: 0 },
  { id: 32, left: '34%', top: '86%', size: 16, color: '#111111', dx: 28, dy: 0, duration: 6.5, delay: 0.2, rotateStep: 90 },
  { id: 33, left: '49%', top: '88%', size: 22, color: '#E63228', dx: -30, dy: 0, duration: 7.4, delay: 0.6, rotateStep: 0 },
  { id: 34, left: '62%', top: '86%', size: 18, color: '#111111', dx: 0, dy: -26, duration: 6.8, delay: 1.1, rotateStep: 90 },
  { id: 35, left: '75%', top: '89%', size: 26, color: '#F4F03A', dx: -34, dy: 0, duration: 8.5, delay: 0.3, rotateStep: 0 },
  { id: 36, left: '88%', top: '87%', size: 18, color: '#111111', dx: 22, dy: -24, duration: 7.3, delay: 0.7, rotateStep: 90 },
];

const OVERVIEW_PILLARS = [
  { step: '01', label: 'Extract Clauses', note: 'Loans · Cards · MSME · Bank Guarantees', accent: 'bg-[#F4F03A]' },
  { step: '02', label: 'Check Central-Bank Law', note: 'India RBI · US CFPB · UK/EU FCA', accent: 'bg-[#E63228] text-[#F3F0E6]' },
  { step: '03', label: 'Expose Traps & Math', note: 'Wordplay · Impact · 6 Languages', accent: 'bg-[#111111] text-[#F4F03A]' },
];

const OVERVIEW_MODULES: Array<{
  tab: WorkspaceTab;
  code: string;
  title: string;
  brief: string;
  accent: string;
  icon: typeof ScanSearch;
}> = [
  {
    tab: 'analyzer',
    code: '01',
    title: 'Document X-Ray',
    brief: 'Wordplay traps, law checks & worst-case math.',
    accent: 'bg-[#F4F03A]',
    icon: ScanSearch,
  },
  {
    tab: 'stress',
    code: '02',
    title: 'Stress Lab',
    brief: 'Job loss, rate hike & early-exit shock tests.',
    accent: 'bg-[#FFA8E4]',
    icon: TrendingUp,
  },
  {
    tab: 'compare',
    code: '03',
    title: 'Compare Offers',
    brief: 'Side-by-side bank contract safety scores.',
    accent: 'bg-[#B9F0C6]',
    icon: GitCompare,
  },
  {
    tab: 'fraud',
    code: '04',
    title: 'Fraud Shield',
    brief: 'Zero-liability windows & instant disputes.',
    accent: 'bg-[#6BE8F2]',
    icon: ShieldAlert,
  },
  {
    tab: 'library',
    code: '05',
    title: 'Clause Library',
    brief: 'Standard vs. predatory clauses (+ add yours).',
    accent: 'bg-[#E3A83C]',
    icon: BookOpen,
  },
  {
    tab: 'advisors',
    code: '06',
    title: 'CAs & Commercial Suite',
    brief: 'Bank guarantees, CAs & $49–$199 SaaS seats.',
    accent: 'bg-[#A9A2E0]',
    icon: Users,
  },
];

export function LandingView({
  onNavigateTab,
  onOpenUpload,
  onOpenWizard,
  onOpenRobot,
  onQuickLaunchMarket,
}: LandingViewProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative overflow-hidden border-[2px] border-[#111111] bg-[#EAE7DD] p-5 sm:p-8 lg:p-10">
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, #C9C5BA 1px, transparent 1px), linear-gradient(to bottom, #C9C5BA 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Moving Small Multiple Square Pieces in Yellow, Black, and Red */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SQUARE_PIECES.map((sq) => (
          <motion.div
            key={sq.id}
            initial={
              prefersReducedMotion
                ? { x: 0, y: 0, rotate: 0, scale: 1 }
                : { x: 0, y: 0, rotate: 0, scale: 0.9 }
            }
            animate={
              prefersReducedMotion
                ? { x: 0, y: 0, rotate: 0, scale: 1 }
                : {
                    x: [0, sq.dx, sq.dx * 0.4, 0],
                    y: [0, sq.dy, -sq.dy * 0.5, 0],
                    rotate: [0, sq.rotateStep, sq.rotateStep, 0],
                    scale: [0.92, 1.06, 0.96, 0.92],
                  }
            }
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: sq.duration,
                    delay: sq.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
            style={{
              left: sq.left,
              top: sq.top,
              width: `${sq.size}px`,
              height: `${sq.size}px`,
              backgroundColor: sq.color,
            }}
            className="absolute border-[1.5px] border-[#111111]"
          />
        ))}
      </div>

      {/* Foreground Overview Content */}
      <div className="relative z-10 space-y-6">
        {/* Hero Overview Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 bg-[#F3F0E6]/95 border-[2px] border-[#111111] p-6 sm:p-9 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 px-3 py-1 bg-[#F4F03A] text-[#111111] border-[1.5px] border-[#111111] font-mono text-xs font-bold uppercase tracking-[0.08em]">
                  clauseX-ray
                </span>
                <span className="px-3 py-1 bg-[#111111] text-[#F3F0E6] font-mono text-xs uppercase tracking-[0.08em] font-semibold">
                  Financial Contract Intelligence
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.06] tracking-[-0.025em] text-[#111111]">
                Read the fine print before you sign.
              </h1>

              <p className="text-base sm:text-lg text-[#2C2B27] leading-relaxed max-w-2xl">
                clauseX-ray checks loans, credit cards, MSME offers, and Bank Guarantees against
                central-bank rules in India, the US, and UK/EU—exposing traps and worst-case costs
                in plain language.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigateTab('analyzer')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#E63228] hover:text-[#F3F0E6] blocks-btn"
              >
                <ScanSearch className="w-4 h-4" aria-hidden="true" />
                <span>Open Document X-Ray</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenUpload}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#F4F03A] text-[#111111] border-[1.5px] border-[#111111] font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#FFA8E4] blocks-btn"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>Upload Contract</span>
              </button>

              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex items-center gap-2 px-4 py-3 bg-white text-[#111111] border-[1.5px] border-[#111111] font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.06em] hover:bg-[#B9F0C6] blocks-btn"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Guided Tour</span>
              </button>

              <button
                type="button"
                onClick={onOpenRobot}
                className="inline-flex items-center gap-2 px-4 py-3 bg-[#E6E4DE] text-[#111111] border-[1.5px] border-[#111111] font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.06em] hover:bg-[#111111] hover:text-[#F4F03A] blocks-btn"
              >
                <span>Ask X-Ray Bot</span>
              </button>
            </div>
          </motion.div>

          {/* Compact 3-Step Overview Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 bg-[#111111]/95 text-[#F3F0E6] border-[2px] border-[#111111] p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#F4F03A] font-bold">
                How It Works · Overview
              </p>
              <div className="space-y-2.5">
                {OVERVIEW_PILLARS.map((item) => (
                  <div
                    key={item.step}
                    className="border border-[#3A3A38] bg-[#1C1C1B] p-3 flex items-start gap-3"
                  >
                    <span
                      className={`px-2 py-0.5 font-mono text-xs font-bold border border-[#111111] shrink-0 ${item.accent}`}
                    >
                      {item.step}
                    </span>
                    <div>
                      <p className="font-display text-sm sm:text-base font-bold text-[#F3F0E6]">
                        {item.label}
                      </p>
                      <p className="text-xs sm:text-sm text-[#E6E4DE] mt-0.5">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-[#3A3A38] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onQuickLaunchMarket('IN', 'retail')}
                className="px-2.5 py-1.5 bg-[#F4F03A] text-[#111111] font-mono text-xs font-bold uppercase hover:bg-[#E63228] hover:text-[#F3F0E6]"
              >
                India RBI
              </button>
              <button
                type="button"
                onClick={() => onQuickLaunchMarket('US', 'startup_msme')}
                className="px-2.5 py-1.5 bg-[#F3F0E6] text-[#111111] font-mono text-xs font-bold uppercase hover:bg-[#F4F03A]"
              >
                US CFPB
              </button>
              <button
                type="button"
                onClick={() => onQuickLaunchMarket('UK', 'corporate_commercial')}
                className="px-2.5 py-1.5 bg-[#E63228] text-[#F3F0E6] font-mono text-xs font-bold uppercase hover:bg-[#F4F03A] hover:text-[#111111]"
              >
                UK/EU FCA
              </button>
            </div>
          </motion.div>
        </div>

        {/* Concise 6-Module Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {OVERVIEW_MODULES.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <motion.button
                key={mod.tab}
                type="button"
                onClick={() => onNavigateTab(mod.tab)}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 + idx * 0.04 }}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                className="text-left bg-[#F3F0E6]/95 border-[1.5px] border-[#111111] hover:shadow-[4px_4px_0px_#111111] transition-shadow p-4 flex items-center justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`${mod.accent} w-10 h-10 border-[1.5px] border-[#111111] flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5 text-[#111111]" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-base sm:text-lg font-bold text-[#111111] group-hover:underline">
                      {mod.code}. {mod.title}
                    </p>
                    <p className="text-sm text-[#2C2B27] leading-snug mt-0.5">{mod.brief}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
