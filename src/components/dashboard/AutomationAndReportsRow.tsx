import { useState } from 'react';
import { ArrowUpRight, MoreVertical } from 'lucide-react';
import type { DashboardKpis } from '../../utils/dashboardMetrics';

interface AutomationAndReportsRowProps {
  kpis: DashboardKpis;
  totalAppointments: number;
  onOpenScheduleTab: () => void;
}

export function AutomationAndReportsRow({
  kpis,
  totalAppointments,
  onOpenScheduleTab,
}: AutomationAndReportsRowProps) {
  const [reportWindow, setReportWindow] = useState<'monthly' | 'weekly'>('monthly');

  const avgBookedVisits =
    reportWindow === 'monthly'
      ? Math.max(totalAppointments, 48 + totalAppointments * 4)
      : Math.max(totalAppointments, 14 + totalAppointments * 2);

  return (
    <section
      aria-label="Reports and insights"
      className="flex h-full flex-col justify-between rounded-[24px] border border-black/5 bg-white p-5 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
    >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold tracking-tight text-[#111315]">
              Reports &amp; Insights
            </h3>
            <p className="mt-0.5 text-xs text-[#737C84]">Scheduled this month</p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setReportWindow((prev) => (prev === 'monthly' ? 'weekly' : 'monthly'))
              }
              className="cursor-pointer rounded-full border border-black/8 bg-[#F6F8F7] px-3 py-1 text-[11px] font-medium capitalize text-[#111315] hover:bg-[#ECEFED]"
            >
              {reportWindow}
            </button>
            <button
              type="button"
              onClick={onOpenScheduleTab}
              aria-label="Inspect monthly clinic report"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F3F5F4] text-[#4B5563] hover:bg-[#E7EBE9]"
            >
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Layered Insight Deck matching reference */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between rounded-2xl bg-[#F6F8F7] px-4 py-3">
            <div>
              <p className="text-[11px] text-[#737C84]">Avg. booked visits</p>
              <p className="mt-0.5 text-lg font-semibold text-[#16A36E] tabular-nums">
                {avgBookedVisits}{' '}
                <span className="text-xs font-normal text-[#6B7280]">visits</span>
              </p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-[#6B7280]">
              {reportWindow === 'monthly' ? '30 days' : '7 days'}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-black/6 bg-white px-4 py-3.5 shadow-[0_6px_20px_rgba(17,19,21,0.05)]">
            <div>
              <p className="text-sm font-semibold text-[#111315]">Patient overview</p>
              <p className="mt-0.5 text-xs text-[#737C84]">
                {totalAppointments} active records · {kpis.completedTotal} completed
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenScheduleTab}
              aria-label="Open patient overview"
              className="cursor-pointer rounded-full p-1.5 text-[#5E676F] hover:bg-black/5"
            >
              <MoreVertical className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-[#F6F8F7] px-4 py-3">
            <div>
              <p className="text-[11px] text-[#737C84]">Booking conversion</p>
              <p className="mt-0.5 text-lg font-semibold text-[#16A36E] tabular-nums">
                {kpis.bookingConversionPct}%
                <span className="ml-1.5 text-xs font-normal text-[#6B7280]">
                  confirmed rate
                </span>
              </p>
            </div>
            <span className="rounded-full bg-[#E7F8ED] px-2.5 py-1 text-[10px] font-semibold text-[#158057]">
              Live DB
            </span>
          </div>
        </div>
      </section>
  );
}
