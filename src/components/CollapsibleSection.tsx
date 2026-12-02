import { ReactNode, useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface CollapsibleSectionProps {
  id?: string;
  kicker?: string;
  title: string;
  summary?: string;
  badge?: string;
  defaultOpen?: boolean;
  openSignal?: number;
  reducedMotion?: boolean;
  children: ReactNode;
  className?: string;
  headerAccentClass?: string;
}

export function CollapsibleSection({
  id,
  kicker,
  title,
  summary,
  badge,
  defaultOpen = false,
  openSignal = 0,
  reducedMotion = false,
  children,
  className = '',
  headerAccentClass = 'text-[#C94F7C] dark:text-[#F08AA8]',
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  useEffect(() => {
    if (openSignal > 0) {
      setIsOpen(true);
    }
  }, [openSignal]);

  return (
    <div id={id} className={`scroll-mt-28 ${className}`}>
      <div className="rounded-[26px] border border-white/85 bg-white/78 shadow-[0_14px_34px_-16px_rgba(37,37,37,0.12)] backdrop-blur-md transition-colors duration-300 dark:border-[#F5EBDD]/15 dark:bg-[#2B2523]/88">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="group flex w-full items-center justify-between gap-4 rounded-[26px] px-5 py-4 text-left transition-colors hover:bg-white/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94F7C] dark:hover:bg-white/5 dark:focus-visible:ring-[#F08AA8] sm:px-7 sm:py-5"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {kicker && (
                <span className={`font-hand text-xl font-bold sm:text-2xl ${headerAccentClass}`}>
                  {kicker}
                </span>
              )}
              {badge && (
                <span className="inline-flex items-center rounded-full border border-[#252525]/12 bg-[#F5EBDD]/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#252525]/80 dark:border-[#F5EBDD]/15 dark:bg-[#1E1A1C] dark:text-[#F5EBDD]/80">
                  {badge}
                </span>
              )}
            </div>
            <h3 className="font-display mt-0.5 text-xl font-bold text-[#252525] dark:text-[#F5EBDD] sm:text-2xl">
              {title}
            </h3>
            {summary && !isOpen && (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#252525]/70 dark:text-[#F5EBDD]/70 sm:text-sm">
                {summary}
              </p>
            )}
          </div>

          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#252525]/12 bg-[#F5EBDD]/75 px-3.5 py-2 text-xs font-semibold text-[#252525] transition-colors group-hover:bg-[#252525] group-hover:text-white dark:border-[#F5EBDD]/15 dark:bg-[#1E1A1C] dark:text-[#F5EBDD] dark:group-hover:bg-[#F5EBDD] dark:group-hover:text-[#252525]">
            <span className="hidden sm:inline">{isOpen ? 'Réduire' : 'Déplier'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="border-t border-[#252525]/10 px-5 pt-6 pb-6 dark:border-[#F5EBDD]/12 sm:px-7 sm:pb-7">
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
