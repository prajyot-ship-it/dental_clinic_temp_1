import { ArrowRight, ExternalLink, Star } from 'lucide-react';
import { useFrontDesk } from '../state/FrontDeskContext';
import { GlassSheet } from '../components/ui/GlassSheet';

export function DoctorSheet() {
  const { clinic, state, openView, returnToFrontDesk } = useFrontDesk();
  const { doctor } = clinic;

  return (
    <GlassSheet
      id="doctor"
      ariaLabel={`${doctor.fullName} profile`}
      caption={state.tanyaCaption}
      onBack={returnToFrontDesk}
      maxWidthClass="max-w-[780px]"
    >
      {/* Top Row: Blush Specialty Badge + Switch to Care Flow */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span
          className="inline-flex items-center rounded-full px-3.5 py-1 text-[11px] font-medium tracking-[0.18em] text-[#F9D8D8] uppercase"
          style={{
            backgroundColor: 'var(--color-accent-blush)',
            border: '1px solid rgba(244, 194, 194, 0.34)',
          }}
        >
          {doctor.specialtyBadge}
        </span>

        <button
          type="button"
          onClick={() => openView('care', { careTab: 'day' })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-white/90 uppercase transition-colors hover:border-white/45 hover:bg-white/15"
        >
          <span>CARE FLOW</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Doctor Name & Motto */}
      <div className="mt-5">
        <h2 className="font-serif text-3xl font-light text-white sm:text-[40px] sm:leading-[1.08]">
          {doctor.fullName}{' '}
          <span className="text-xl text-white/70 sm:text-2xl">
            {doctor.credentials}
          </span>
        </h2>

        <p className="mt-2.5 font-serif text-xl italic text-white/88 sm:text-2xl">
          {doctor.motto}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-white/78 sm:text-[15px]">
          {doctor.bio}
        </p>
      </div>

      {/* Chronological Career Timeline */}
      <section aria-labelledby="doctor-timeline-heading" className="mt-7 border-t border-white/12 pt-6">
        <h3
          id="doctor-timeline-heading"
          className="text-[11px] font-medium tracking-[0.22em] text-white/55 uppercase"
        >
          CAREER & TRAINING
        </h3>

        <ol className="mt-4 space-y-4">
          {doctor.timeline.map((item) => (
            <li
              key={item.year}
              className="grid grid-cols-1 gap-1 sm:grid-cols-[72px_1fr] sm:gap-4"
            >
              <span className="text-xs font-medium tracking-[0.14em] text-[#E8B954] tabular-nums">
                {item.year}
              </span>
              <div>
                <div className="text-sm font-medium text-white/95">
                  {item.title}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-white/68 sm:text-[13px]">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Verification Credentials & Spoken Languages */}
      <section className="mt-7 border-t border-white/12 pt-6">
        <div className="flex flex-wrap gap-2">
          {doctor.badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-white/16 bg-white/6 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-white/85 uppercase"
            >
              {badge}
            </span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs tracking-[0.18em] text-white/75 uppercase">
          <span className="text-white/45">LANGUAGES:</span>
          <span>{doctor.languages.join(' · ')}</span>
        </div>
      </section>

      {/* Ratings Across the Web */}
      <section aria-labelledby="doctor-ratings-heading" className="mt-7 border-t border-white/12 pt-6">
        <h3
          id="doctor-ratings-heading"
          className="text-[11px] font-medium tracking-[0.22em] text-white/55 uppercase"
        >
          RATINGS ACROSS THE WEB
        </h3>

        <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {clinic.ratings.map((item) => (
            <a
              key={item.platform}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-white/14 bg-white/5 px-4 py-3 transition-colors hover:border-white/30 hover:bg-white/10"
            >
              <div>
                <div className="text-xs font-medium text-white/90">
                  {item.platform}
                </div>
                <div className="mt-1 flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-2.5 w-2.5 fill-[#E8B954] text-[#E8B954]"
                    />
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="text-base font-semibold text-white tabular-nums">
                  {item.score}
                </div>
                {item.count !== undefined && (
                  <div className="text-[11px] text-white/55 tabular-nums">
                    {item.count} reviews
                  </div>
                )}
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Associations & Clinical Disclaimer */}
      <section className="mt-7 border-t border-white/12 pt-6">
        <h3 className="text-[11px] font-medium tracking-[0.22em] text-white/55 uppercase">
          ASSOCIATIONS & REGISTRATIONS
        </h3>
        <ul className="mt-2.5 space-y-1 text-xs text-white/75 sm:text-[13px]">
          {doctor.associations.map((assoc) => (
            <li key={assoc}>· {assoc}</li>
          ))}
        </ul>
        <p className="mt-4 text-[11px] leading-relaxed text-white/50">
          {doctor.disclaimer}
        </p>
      </section>

      {/* Footer Actions */}
      <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/12 pt-6">
        <button
          type="button"
          onClick={() => openView('care', { careTab: 'day' })}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-[#0C121C] uppercase transition-opacity hover:opacity-90"
        >
          <span>Care flow</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => openView('booking', { reason: 'Consultation' })}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/8 px-6 py-2.5 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:border-white/50 hover:bg-white/15"
        >
          <span>Request consultation</span>
        </button>

        <a
          href={clinic.brand.externalBookingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1.5 text-xs tracking-[0.16em] text-white/65 uppercase transition-colors hover:text-white"
        >
          <span>Learn more</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </GlassSheet>
  );
}
