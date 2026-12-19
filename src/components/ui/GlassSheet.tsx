import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft } from 'lucide-react';

interface GlassSheetProps {
  id: string;
  ariaLabel: string;
  caption?: string | null;
  onBack: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function GlassSheet({
  id,
  ariaLabel,
  caption,
  onBack,
  maxWidthClass = 'max-w-[740px]',
  children,
}: GlassSheetProps) {
  return (
    <motion.div
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8"
      style={{ zIndex: 'var(--z-overlay)' }}
    >
      {/* Full-viewport blurred scrim so background ratings & quotes NEVER overlap the sheet */}
      <div
        aria-hidden="true"
        onClick={onBack}
        className="fixed inset-0 bg-[#080C12]/62 backdrop-blur-[20px]"
        style={{ zIndex: -1 }}
      />

      {/* Spoken-style Tanya caption perched quietly above sheet */}
      {caption && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-3 max-w-xl text-center font-serif text-lg font-normal text-white/95 drop-shadow sm:mb-4 sm:text-xl"
        >
          “{caption}”
        </motion.p>
      )}

      {/* Centered dark frosted card */}
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.985 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className={`glass-sheet sheet-scroll relative w-full ${maxWidthClass} max-h-[78dvh] overflow-y-auto rounded-[24px] p-6 text-white shadow-2xl sm:p-8`}
      >
        {children}
      </motion.div>

      {/* Centered BACK pill directly beneath sheet */}
      <button
        type="button"
        onClick={onBack}
        className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-[#0E131C]/70 px-6 py-2 text-xs font-medium tracking-[0.2em] text-white/90 uppercase backdrop-blur-xl transition-colors hover:border-white/50 hover:bg-[#17202E]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        BACK
      </button>
    </motion.div>
  );
}
