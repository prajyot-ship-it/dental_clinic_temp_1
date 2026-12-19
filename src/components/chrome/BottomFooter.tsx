import { useFrontDesk } from '../../state/FrontDeskContext';
import { TanyaDock } from '../concierge/TanyaDock';

export function BottomFooter() {
  const { clinic } = useFrontDesk();

  return (
    <div className="relative px-5 pb-3 sm:px-8 sm:pb-4">
      {/* Safe-Gutter 3-Column Row preventing quote/tagline overlap with Tanya Dock */}
      <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_minmax(520px,600px)_1fr] lg:gap-6">
        {/* Left Quote */}
        <div className="hidden pb-2 lg:block">
          <p className="max-w-[240px] font-serif text-xl leading-snug italic text-white/92 drop-shadow-sm">
            {clinic.hero.tanyaQuote}
          </p>
          <p className="mt-1.5 text-[11px] font-light tracking-[0.22em] text-white/75 uppercase">
            — {clinic.hero.tanyaName}
          </p>
        </div>

        {/* Center Concierge Dock */}
        <div className="w-full">
          <TanyaDock />
        </div>

        {/* Right Tagline */}
        <div className="hidden pb-2 text-right lg:block">
          <p className="font-serif text-[32px] leading-none font-light italic tracking-wide text-white/95 drop-shadow-sm">
            {clinic.hero.bottomTagline}
          </p>
        </div>
      </div>

      {/* Baseline Strip */}
      <footer className="mt-3.5 flex flex-col items-center justify-between gap-1.5 border-t border-white/12 pt-2.5 text-[10px] tracking-[0.2em] text-white/75 uppercase sm:flex-row">
        <a
          href={clinic.contact.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap transition-colors hover:text-white"
        >
          {clinic.contact.cityDisplay}
        </a>

        <div className="text-center leading-relaxed">
          <div className="text-white/85">{clinic.hero.baselineTop}</div>
          <div className="hidden text-white/65 sm:block">
            {clinic.hero.baselineValues}
          </div>
        </div>

        <div className="text-center sm:text-right">
          <a
            href={clinic.brand.externalBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block whitespace-nowrap transition-colors hover:text-white"
          >
            {clinic.brand.domain}
          </a>
          <span className="hidden text-white/65 sm:block">
            {clinic.brand.name}
          </span>
        </div>
      </footer>
    </div>
  );
}
