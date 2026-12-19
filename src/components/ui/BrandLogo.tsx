import { useFrontDesk } from '../../state/FrontDeskContext';

interface BrandLogoProps {
  variant?: 'topbar' | 'splash' | 'menu';
}

export function BrandLogo({ variant = 'topbar' }: BrandLogoProps) {
  const { clinic } = useFrontDesk();

  if (variant === 'splash') {
    return (
      <div className="inline-flex items-center gap-5 select-none">
        {/* Geometric architectural monogram mark (inspired by onyx.doctor T-smile emblem) */}
        <svg
          width="74"
          height="74"
          viewBox="0 0 74 74"
          fill="none"
          aria-hidden="true"
          className="h-16 w-16 shrink-0 text-[#1E3447] sm:h-[74px] sm:w-[74px]"
        >
          <path
            d="M14 14 H60 V22 H41 V45 H33 V22 H14 Z"
            fill="currentColor"
          />
          <path
            d="M15 39 C15 52.5 25 62 37 62 C49 62 59 52.5 59 39 H51 C51 47.8 44.7 54 37 54 C29.3 54 23 47.8 23 39 H15 Z"
            fill="currentColor"
            fillOpacity="0.9"
          />
        </svg>
        <div className="text-left text-[#1E3447]">
          <div className="text-3xl leading-[1.04] font-semibold tracking-[0.18em] uppercase sm:text-[38px]">
            {clinic.brand.shortWordmarkTop}
          </div>
          <div className="text-3xl leading-[1.04] font-semibold tracking-[0.18em] uppercase sm:text-[38px]">
            {clinic.brand.shortWordmarkBottom}
          </div>
          <div className="mt-1.5 text-[11px] font-medium tracking-[0.26em] text-[#1E3447]/75 uppercase">
            {clinic.brand.descriptor}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 74 74"
        fill="none"
        aria-hidden="true"
        className="h-8 w-8 shrink-0 text-white"
      >
        <path d="M14 14 H60 V22 H41 V45 H33 V22 H14 Z" fill="currentColor" />
        <path
          d="M15 39 C15 52.5 25 62 37 62 C49 62 59 52.5 59 39 H51 C51 47.8 44.7 54 37 54 C29.3 54 23 47.8 23 39 H15 Z"
          fill="currentColor"
          fillOpacity="0.92"
        />
      </svg>
      <div className="text-left text-white">
        <div className="text-[11px] leading-[1.1] font-semibold tracking-[0.18em] uppercase">
          {clinic.brand.shortWordmarkTop}
        </div>
        <div className="text-[11px] leading-[1.1] font-semibold tracking-[0.18em] uppercase">
          {clinic.brand.shortWordmarkBottom}
        </div>
        <div className="text-[7px] leading-tight tracking-[0.22em] text-white/70 uppercase">
          {clinic.brand.descriptor}
        </div>
      </div>
    </div>
  );
}
