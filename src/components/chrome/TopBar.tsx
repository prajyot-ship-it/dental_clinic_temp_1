import { Phone, Volume2, VolumeX } from 'lucide-react';
import { useFrontDesk } from '../../state/FrontDeskContext';
import { BrandLogo } from '../ui/BrandLogo';
import { WeatherWidget } from './WeatherWidget';

function SocialIconSvg({ name }: { name: 'instagram' | 'linkedin' | 'facebook' | 'whatsapp' }) {
  switch (name) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3.5" />
          <path d="M8 11v5M8 8.5v.01M12 16v-3a2 2 0 0 1 4 0v3M12 11v5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4" aria-hidden="true">
          <path d="M14 8h2.5V4.5H14a4 4 0 0 0-4 4V11H7.5v3.5H10V20h3.5v-5.5h2.7L16.7 11h-3.2V8.8c0-.45.35-.8.8-.8Z" strokeLinejoin="round" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4" aria-hidden="true">
          <path d="M12 3.5a8.5 8.5 0 0 0-7.35 12.76L3.5 20.5l4.4-1.12A8.5 8.5 0 1 0 12 3.5Z" strokeLinejoin="round" />
          <path d="M9.6 9.1c.2-.4.5-.4.7-.1l.8 1.2c.2.3.1.6-.1.8l-.5.5c.4.8 1.2 1.6 2 2l.5-.5c.2-.2.5-.3.8-.1l1.2.8c.3.2.3.5-.1.7-.7.5-1.6.6-2.5.3-1.4-.5-2.8-1.9-3.3-3.3-.3-.9-.2-1.8.5-2.3Z" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function TopBar() {
  const { clinic, voice, setMenuOpen } = useFrontDesk();

  const socialItems: {
    key: 'instagram' | 'linkedin' | 'facebook' | 'whatsapp';
    label: string;
    href: string;
  }[] = [
    { key: 'instagram', label: 'Instagram', href: clinic.contact.socials.instagram },
    { key: 'linkedin', label: 'LinkedIn', href: clinic.contact.socials.linkedin },
    { key: 'facebook', label: 'Facebook', href: clinic.contact.socials.facebook },
    { key: 'whatsapp', label: 'WhatsApp', href: clinic.contact.socials.whatsapp },
  ];

  return (
    <header className="relative flex items-start justify-between gap-2 px-4 pt-3.5 sm:gap-4 sm:px-8 sm:pt-5">
      {/* Left Zone: Clinic Logo + MENU + Voice Toggle */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-6">
        <BrandLogo variant="topbar" />
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="shrink-0 cursor-pointer rounded-full px-2 py-1.5 text-[11px] font-medium tracking-[0.2em] text-white/95 uppercase transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:py-2 sm:tracking-[0.22em]"
        >
          MENU
        </button>
        <button
          type="button"
          onClick={voice.toggleMute}
          aria-label={voice.isMuted ? 'Unmute Tanya voice' : 'Mute Tanya voice'}
          aria-pressed={!voice.isMuted}
          title={voice.isMuted ? 'Unmute Tanya voice' : 'Mute Tanya voice'}
          className={`glass-phone hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex ${
            voice.isMuted
              ? 'text-white/55 hover:bg-white/15 hover:text-white'
              : voice.isSpeaking
              ? 'border-[#E8B954]/70 text-[#E8B954]'
              : 'text-white/90 hover:bg-white/18'
          }`}
        >
          {voice.isMuted ? (
            <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Center Zone: Frosted Weather Widget (shown md+) */}
      <div className="hidden md:block">
        <WeatherWidget />
      </div>

      {/* Right Zone: Frosted Phone Pill + 4 Circular Social Buttons */}
      <div className="flex shrink-0 flex-col items-end gap-2.5">
        <a
          href={clinic.contact.phoneHref}
          className="glass-phone inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-normal tracking-normal text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:gap-3 sm:px-5 sm:py-2.5 sm:text-base sm:tracking-wide"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/14 text-white sm:h-7 sm:w-7">
            <Phone className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap tabular-nums">
            {clinic.contact.phoneDisplay}
          </span>
        </a>

        <div className="hidden items-center gap-2 sm:flex">
          {socialItems.map((item) => (
            <a
              key={item.key}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              className="glass-phone flex h-9 w-9 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <SocialIconSvg name={item.key} />
            </a>
          ))}
        </div>
      </div>
    </header>
  );
}
