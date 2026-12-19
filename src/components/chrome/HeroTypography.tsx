import { useFrontDesk } from '../../state/FrontDeskContext';
import { RatingsBar } from './RatingsBar';

export function HeroTypography() {
  const { clinic } = useFrontDesk();

  return (
    <div className="pointer-events-none relative flex flex-1 items-center justify-between px-5 sm:px-8">
      {/* Left Hero Column: Serif H1 + Hairline + Subtitle + Ratings Bar */}
      <aside className="pointer-events-auto max-w-[300px]">
        <h1 className="font-serif text-[clamp(2.35rem,3.8vw,3.35rem)] leading-[1.04] font-light tracking-[-0.01em] text-white drop-shadow-sm">
          {clinic.hero.headlineLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>

        <div className="my-3.5 h-px w-10 bg-white/45" aria-hidden="true" />

        <p className="text-[11px] leading-[1.55] font-light tracking-[0.2em] text-white/90 uppercase">
          {clinic.hero.subtitleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>

        <div className="mt-2.5 flex items-center gap-2 text-xs text-white/85 sm:hidden">
          <span className="text-[#E8B954]" aria-hidden="true">★</span>
          <span className="tabular-nums">
            {clinic.ratings
              .slice(0, 2)
              .map((r) => `${r.score} ${r.platform}`)
              .join(' · ')}
          </span>
        </div>

        <div className="hidden sm:block">
          <RatingsBar />
        </div>
      </aside>

      {/* Right Pillars Column (hidden on small mobile screens to keep concierge clear) */}
      <aside className="hidden text-right lg:block">
        <div className="border-r border-white/30 pr-3.5">
          <ul className="space-y-1 text-[11px] font-medium tracking-[0.22em] text-white/95 uppercase">
            {clinic.hero.rightPillarsTop.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </div>
        <div className="mt-5 pr-3.5">
          <p className="space-y-1 text-[10px] leading-[1.7] font-light tracking-[0.22em] text-white/80 uppercase">
            {clinic.hero.rightPillarsBottom.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>
      </aside>
    </div>
  );
}
