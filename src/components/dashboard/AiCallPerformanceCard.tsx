import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface AiCallPerformanceCardProps {
  aiCallsAnswered: number;
  aiCallDeltaPct: number;
  liveAppointmentsCount: number;
}

export function AiCallPerformanceCard({
  aiCallsAnswered,
  aiCallDeltaPct,
  liveAppointmentsCount,
}: AiCallPerformanceCardProps) {
  const [range, setRange] = useState<'daily' | 'weekly'>('daily');

  const totalAnswered = aiCallsAnswered + liveAppointmentsCount * 3;
  const displayDelta =
    range === 'daily'
      ? `+${aiCallDeltaPct.toFixed(2)}%`
      : `+${(aiCallDeltaPct + 5.4).toFixed(1)}%`;

  const xLabels =
    range === 'daily'
      ? ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '20:30']
      : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const emeraldPath =
    range === 'daily'
      ? 'M 36 188 C 84 188, 114 146, 152 106 C 194 64, 240 100, 286 78 C 332 56, 368 30, 422 28'
      : 'M 36 172 C 88 158, 128 118, 178 96 C 228 74, 272 86, 326 52 C 362 34, 392 26, 422 24';

  const inkPath =
    range === 'daily'
      ? 'M 36 190 C 92 190, 126 168, 174 134 C 224 98, 268 74, 316 62 C 364 50, 396 86, 422 128'
      : 'M 36 184 C 92 170, 134 148, 186 122 C 242 94, 286 76, 338 80 C 374 84, 398 96, 422 108';

  const limePath =
    range === 'daily'
      ? 'M 36 128 C 94 128, 130 160, 182 172 C 234 184, 280 144, 330 102 C 366 72, 394 70, 422 70'
      : 'M 36 138 C 94 142, 138 152, 192 146 C 246 140, 290 112, 342 86 C 374 70, 398 66, 422 64';

  return (
    <section
      aria-label="AI call performance"
      className="flex flex-col justify-between rounded-[24px] border border-black/5 bg-white p-5 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-semibold tracking-tight text-[#111315]">
            AI Call Performance
          </h3>
          <p className="mt-0.5 text-xs text-[#737C84]">This week · all locations</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full bg-[#F3F5F4] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setRange('daily')}
              aria-pressed={range === 'daily'}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                range === 'daily'
                  ? 'bg-white text-[#111315] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#111315]'
              }`}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => setRange('weekly')}
              aria-pressed={range === 'weekly'}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                range === 'weekly'
                  ? 'bg-white text-[#111315] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#111315]'
              }`}
            >
              Weekly
            </button>
          </div>
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F5F4] text-[#4B5563]"
            aria-hidden="true"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>

      {/* Multi-Curve Chart with Hatched Bands & Floating Callout */}
      <div className="relative mt-4">
        {/* Floating Callout Card matching reference */}
        <div className="pointer-events-none absolute left-[28%] top-3 z-10 rounded-2xl border border-black/6 bg-white/96 px-4 py-2.5 shadow-[0_8px_24px_rgba(17,19,21,0.08)]">
          <p className="text-xl font-semibold tracking-tight text-[#111315] tabular-nums">
            {displayDelta}
          </p>
          <p className="text-[11px] text-[#5F6870]">
            <span className="font-semibold text-[#111315] tabular-nums">{totalAnswered}</span>{' '}
            calls answered by AI
          </p>
        </div>

        <svg
          viewBox="0 0 440 218"
          className="h-[218px] w-full overflow-visible"
          role="img"
          aria-label={`AI call performance chart showing ${displayDelta} and ${totalAnswered} calls answered`}
        >
          <defs>
            <pattern
              id="hatchBand"
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line x1="0" y1="0" x2="0" y2="6" stroke="#D9DFDD" strokeWidth="1.2" />
            </pattern>
          </defs>

          {/* Diagonal hatched highlight zones matching reference */}
          <rect x="78" y="16" width="84" height="176" rx="6" fill="url(#hatchBand)" opacity="0.65" />
          <rect x="272" y="16" width="76" height="176" rx="6" fill="url(#hatchBand)" opacity="0.65" />

          {/* Horizontal Grid Lines & Y-axis ticks */}
          {[
            { y: 24, label: '60' },
            { y: 66, label: '45' },
            { y: 108, label: '30' },
            { y: 150, label: '15' },
            { y: 192, label: '00' },
          ].map((tick) => (
            <g key={tick.label}>
              <line
                x1="34"
                y1={tick.y}
                x2="424"
                y2={tick.y}
                stroke="#ECEFED"
                strokeWidth="1"
              />
              <text
                x="10"
                y={tick.y + 4}
                fontSize="10"
                fill="#8A939B"
                fontFamily="inherit"
              >
                {tick.label}
              </text>
            </g>
          ))}

          {/* Series Curves */}
          <path d={limePath} fill="none" stroke="#CBE83B" strokeWidth="2.2" strokeLinecap="round" />
          <path d={inkPath} fill="none" stroke="#14181B" strokeWidth="2.1" strokeLinecap="round" />
          <path d={emeraldPath} fill="none" stroke="#1FB982" strokeWidth="2.4" strokeLinecap="round" />

          {/* Active Vertical Emerald Indicator & Marker */}
          <line x1="306" y1="68" x2="306" y2="192" stroke="#1FB982" strokeWidth="1.6" />
          <circle cx="306" cy="68" r="6" fill="#1FB982" fillOpacity="0.18" />
          <circle cx="306" cy="68" r="3.4" fill="#1FB982" stroke="#FFFFFF" strokeWidth="1.5" />

          {/* X-axis Labels */}
          {xLabels.map((lbl, idx) => (
            <text
              key={lbl}
              x={38 + idx * 62}
              y="210"
              fontSize="10"
              fill="#8A939B"
              fontFamily="inherit"
            >
              {lbl}
            </text>
          ))}
        </svg>
      </div>
    </section>
  );
}
