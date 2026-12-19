import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PillCometOverlay } from '../../canvas/CometTrailCanvas';

interface ActionPillButtonProps {
  index: number;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  onHover?: () => void;
  isHighlighted?: boolean;
  showComet?: boolean;
}

export function ActionPillButton({
  index,
  label,
  icon,
  onClick,
  onHover,
  isHighlighted = false,
  showComet = false,
}: ActionPillButtonProps) {
  return (
    <button
      type="button"
      data-action-pill-index={index}
      onClick={onClick}
      onPointerEnter={onHover}
      onPointerMove={onHover}
      onFocus={onHover}
      className={`glass-action group relative flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-3 rounded-full px-2.5 py-1.5 text-left text-white transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:min-h-[54px] sm:px-3 sm:py-2 ${
        isHighlighted ? 'border-[#E8B954]/55' : ''
      }`}
    >
      <PillCometOverlay active={isHighlighted && showComet} />
      <span className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/8 text-white/90 transition-colors group-hover:bg-white/16">
          {icon}
        </span>
        <span className="truncate text-sm font-normal tracking-wide text-white sm:text-[15px]">
          {label}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="mr-2 h-4 w-4 shrink-0 text-white/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white"
      />
    </button>
  );
}
