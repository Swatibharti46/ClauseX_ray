import { motion } from 'framer-motion';
import { Compass, Upload } from 'lucide-react';
import type { WorkspaceTab } from '../klaviate/types.js';

interface TopNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenUpload: () => void;
  onOpenWizard: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'landing', label: 'Overview' },
  { id: 'analyzer', label: 'X-Ray' },
  { id: 'stress', label: 'Stress Lab' },
  { id: 'compare', label: 'Compare' },
  { id: 'fraud', label: 'Fraud Shield' },
  { id: 'library', label: 'Clause Library' },
  { id: 'advisors', label: 'CAs & Agents' },
];

export function TopNav({ activeTab, onSelectTab, onOpenUpload, onOpenWizard }: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#E6E4DE] text-[#111111] border-b-[1.5px] border-[#111111]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 min-h-[4.25rem] flex items-center justify-between gap-3">
        {/* Zone 1: Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('landing')}
          className="font-display text-2xl font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111]"
        >
          <span className="inline-block w-3.5 h-3.5 bg-[#F4F03A] border-[1.5px] border-[#111111]" aria-hidden="true" />
          <span>clauseX-ray</span>
        </button>

        {/* Zone 2: Blocks segmented nav */}
        <nav
          aria-label="Primary workspaces"
          className="hidden lg:flex items-center border-[1.5px] border-[#111111] bg-[#F3F0E6] divide-x-[1.5px] divide-[#111111]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative px-2.5 xl:px-3.5 py-2 text-[13px] font-semibold tracking-[0.02em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#111111] text-[#F4F03A]'
                    : 'text-[#111111] hover:bg-[#E6E4DE]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="blocks-nav-active"
                    transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F4F03A]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Tour + Primary Upload Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenWizard}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-2 text-[13px] font-semibold tracking-[0.02em] border-[1.5px] border-[#111111] bg-[#F3F0E6] text-[#111111] hover:bg-[#F4F03A] blocks-btn whitespace-nowrap shrink-0"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span className="hidden xl:inline">Guided Tour</span>
            <span className="xl:hidden">Tour</span>
          </button>

          <button
            type="button"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-2 px-3.5 xl:px-4 py-2 text-[13px] font-semibold tracking-[0.02em] bg-[#111111] text-[#F4F03A] border-[1.5px] border-[#111111] hover:bg-[#FF5A14] hover:text-[#111111] blocks-btn whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>Upload Contract</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet nav strip */}
      <div className="lg:hidden border-t-[1.5px] border-[#111111] bg-[#F3F0E6] px-4 py-2 flex items-center gap-1.5 overflow-x-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`px-3 py-1.5 text-xs font-semibold tracking-[0.03em] border border-[#111111] whitespace-nowrap shrink-0 ${
                isActive ? 'bg-[#111111] text-[#F4F03A]' : 'bg-[#F3F0E6] text-[#111111]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
