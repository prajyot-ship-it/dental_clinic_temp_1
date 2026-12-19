import { Star } from 'lucide-react';
import { useFrontDesk } from '../../state/FrontDeskContext';

export function RatingsBar() {
  const { clinic } = useFrontDesk();

  return (
    <div
      aria-label="Verified patient ratings"
      className="mt-5 flex flex-col gap-2 sm:mt-6"
    >
      {clinic.ratings.map((item) => (
        <a
          key={item.platform}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-rating inline-flex w-[228px] items-center justify-between gap-2.5 rounded-full px-4 py-2 text-xs text-white transition-colors hover:border-white/30 hover:bg-[#10161E]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span className="font-normal text-white/95">{item.platform}</span>
          <span className="flex items-center gap-2">
            <span className="flex items-center gap-0.5" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className="h-2.5 w-2.5 fill-[#E8B954] text-[#E8B954]"
                />
              ))}
            </span>
            <span className="font-semibold text-white tabular-nums">{item.score}</span>
            {item.count !== undefined && (
              <span className="text-[11px] text-white/65 tabular-nums">
                ({item.count})
              </span>
            )}
          </span>
        </a>
      ))}
    </div>
  );
}
