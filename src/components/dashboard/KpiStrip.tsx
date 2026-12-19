import type { DashboardKpis } from '../../utils/dashboardMetrics';

interface KpiStripProps {
  kpis: DashboardKpis;
}

function DeltaPill({ value }: { value: number }) {
  const isPositive = value >= 0;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums ${
        isPositive
          ? 'bg-[#E3F9ED] text-[#17875B]'
          : 'bg-[#FDECEC] text-[#C84B4B]'
      }`}
    >
      {isPositive ? `+${value}` : value} vs last day
    </span>
  );
}

export function KpiStrip({ kpis }: KpiStripProps) {
  const items = [
    {
      label: 'New Patients',
      value: kpis.newPatients,
      delta: kpis.newPatientsDelta,
      subLabel: 'Weekly Target',
      pct: kpis.weeklyTargetPct,
      pctText: `${kpis.weeklyTargetPct}%`,
      barColor: '#DDF23F',
    },
    {
      label: 'Appointments Today',
      value: kpis.appointmentsToday,
      delta: kpis.todayDelta,
      subLabel: 'Schedule Utilization',
      pct: kpis.scheduleUtilizationPct,
      pctText: `${kpis.scheduleUtilizationPct}%`,
      barColor: '#25C18A',
    },
    {
      label: 'Appointments Canceled',
      value: kpis.appointmentsCanceled,
      delta: kpis.canceledDelta,
      subLabel: 'Cancellation Rate',
      pct: Math.min(100, Math.round(kpis.cancellationRatePct)),
      pctText: `${kpis.cancellationRatePct}%`,
      barColor: '#60C6EA',
    },
  ];

  return (
    <section
      aria-label="Key clinic metrics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6"
    >
      {items.map((item) => (
        <div key={item.label} className="flex flex-col justify-between py-1">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2.5">
              <span className="text-[36px] font-medium leading-none tracking-tight text-[#111315] tabular-nums sm:text-[42px]">
                {item.value}
              </span>
              <span className="text-xs font-medium text-[#555E67]">{item.label}</span>
            </div>
            <DeltaPill value={item.delta} />
          </div>

          <div className="mt-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6B7280]">{item.subLabel}</span>
              <span className="font-semibold text-[#111315] tabular-nums">{item.pctText}</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E3E6E5]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(4, item.pct)}%`,
                  backgroundColor: item.barColor,
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
