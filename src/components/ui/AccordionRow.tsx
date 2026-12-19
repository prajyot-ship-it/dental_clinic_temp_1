import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface AccordionRowProps {
  title: string;
  summary?: string;
  meta?: string;
  body: string;
  isOpen: boolean;
  onToggle: () => void;
}

export function AccordionRow({
  title,
  summary,
  meta,
  body,
  isOpen,
  onToggle,
}: AccordionRowProps) {
  return (
    <div className="border-b border-white/12 last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70"
      >
        <div className="min-w-0">
          <div className="text-[15px] font-medium tracking-wide text-white/95 sm:text-base">
            {title}
          </div>
          {summary && (
            <p className="mt-0.5 text-sm text-white/65">{summary}</p>
          )}
          {meta && (
            <p className="mt-1 text-xs tracking-wide text-white/50">{meta}</p>
          )}
        </div>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 text-white/65 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-white' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-4 pr-6 text-sm leading-relaxed text-white/78 sm:text-[15px]">
              {body}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
