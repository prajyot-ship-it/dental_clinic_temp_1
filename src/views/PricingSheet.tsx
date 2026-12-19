import { ArrowRight } from 'lucide-react';
import { useFrontDesk } from '../state/FrontDeskContext';
import { GlassSheet } from '../components/ui/GlassSheet';

export function PricingSheet() {
  const { clinic, state, openView, returnToFrontDesk } = useFrontDesk();
  const { pricing } = clinic;

  return (
    <GlassSheet
      id="explore"
      ariaLabel="Pricing of procedures"
      caption={state.tanyaCaption}
      onBack={returnToFrontDesk}
      maxWidthClass="max-w-[780px]"
    >
      <div className="border-b border-white/14 pb-5">
        <p className="text-[11px] font-medium tracking-[0.22em] text-white/55 uppercase">
          {pricing.title}
        </p>
        <h2 className="mt-2 font-serif text-2xl font-light text-white sm:text-[32px] sm:leading-tight">
          {pricing.subtitle}
        </h2>
      </div>

      {/* 12 Core Procedures Orientation List */}
      <ul className="divide-y divide-white/10">
        {pricing.procedures.map((proc) => (
          <li
            key={proc.id}
            className="flex flex-col justify-between gap-1.5 py-4 sm:flex-row sm:items-baseline sm:gap-6"
          >
            <div className="min-w-0 flex-1">
              <div className="text-[15px] font-medium text-white/95 sm:text-base">
                {proc.name}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-white/65 sm:text-[13px]">
                {proc.note}
              </p>
            </div>
            <div className="shrink-0 font-sans text-sm font-medium text-[#E8B954] tabular-nums sm:text-right sm:text-[15px]">
              {proc.range}
            </div>
          </li>
        ))}
      </ul>

      {/* Orientation Disclaimer + Consultation CTA */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/14 pt-5">
        <p className="max-w-md text-[11px] leading-relaxed text-white/55">
          {pricing.disclaimer}
        </p>
        <button
          type="button"
          onClick={() => openView('booking', { reason: 'Consultation' })}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full bg-white px-5 py-2 text-xs font-semibold tracking-[0.16em] text-[#0C121C] uppercase transition-opacity hover:opacity-90"
        >
          <span>Request written estimate</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </GlassSheet>
  );
}
