import { useMemo, useState } from 'react';
import { Check, CheckCheck, ChevronDown, X } from 'lucide-react';
import type { AppointmentRecord } from '../../types/dashboard';
import {
  buildCalendarMonthGrid,
  formatShortDateLabel,
  getTodayDateKey,
} from '../../utils/dashboardMetrics';

interface AppointmentsCalendarCardProps {
  appointments: AppointmentRecord[];
  dailySlotCapacity: number;
  onBookForDate: (dateKey: string) => void;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function AppointmentsCalendarCard({
  appointments,
  dailySlotCapacity,
  onBookForDate,
}: AppointmentsCalendarCardProps) {
  const todayKey = useMemo(() => getTodayDateKey(), []);
  const initialDate = useMemo(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return { year: y || 2026, month: (m || 1) - 1 };
  }, [todayKey]);

  const [year, setYear] = useState(initialDate.year);
  const [monthIndex, setMonthIndex] = useState(initialDate.month);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(todayKey);

  const cells = useMemo(
    () => buildCalendarMonthGrid(year, monthIndex, appointments),
    [year, monthIndex, appointments]
  );

  const selectedCell = useMemo(
    () => cells.find((c) => c.dateKey === selectedDateKey) ?? null,
    [cells, selectedDateKey]
  );

  const bookedPct = selectedCell
    ? Math.min(100, Math.round((selectedCell.totalBooked / Math.max(1, dailySlotCapacity)) * 100))
    : 0;

  return (
    <section
      aria-label="Appointments calendar"
      className="relative rounded-[24px] border border-black/5 bg-white p-5 shadow-[0_2px_8px_rgba(17,19,21,0.03)]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[16px] font-semibold tracking-tight text-[#111315]">
            Appointments Calendar
          </h3>
          <p className="mt-0.5 text-xs text-[#737C84]">
            Working days · {MONTHS[monthIndex].slice(0, 3)} {year}
          </p>
        </div>

        <div className="relative">
          <label htmlFor="calendar-month-select" className="sr-only">
            Select calendar month
          </label>
          <select
            id="calendar-month-select"
            value={monthIndex}
            onChange={(e) => {
              setMonthIndex(Number(e.target.value));
              setSelectedDateKey(null);
            }}
            className="h-9 cursor-pointer appearance-none rounded-full border border-black/8 bg-[#F6F8F7] pl-3.5 pr-8 text-xs font-medium text-[#111315] focus:border-black/25 focus:outline-none"
          >
            {MONTHS.map((label, idx) => (
              <option key={label} value={idx}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5E676F]"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-[11px] font-medium text-[#7A838B]">
            {day}
          </span>
        ))}
      </div>

      {/* Day Grid */}
      <div className="mt-2.5 grid grid-cols-7 gap-1.5">
        {cells.map((cell) => {
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;
          const hasActivity = cell.totalBooked > 0 || cell.canceled > 0;

          if (!cell.inCurrentMonth) {
            return (
              <div
                key={cell.dateKey}
                className="flex h-9 w-9 items-center justify-center justify-self-center rounded-full border border-dashed border-black/10 text-[11px] text-[#B8C0C7]"
              >
                {cell.dayNumber}
              </div>
            );
          }

          return (
            <button
              key={cell.dateKey}
              type="button"
              onClick={() =>
                setSelectedDateKey((prev) => (prev === cell.dateKey ? null : cell.dateKey))
              }
              aria-label={`${formatShortDateLabel(cell.dateKey)}: ${cell.totalBooked} slots booked`}
              aria-pressed={isSelected}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center justify-self-center rounded-full text-xs font-medium tabular-nums transition-all focus-visible:outline-2 focus-visible:outline-[#111315] ${
                isSelected
                  ? 'bg-[#111315] text-white shadow-sm'
                  : isToday
                  ? 'bg-[#DFF347] text-[#111315] font-semibold'
                  : cell.totalBooked >= 2
                  ? 'bg-[#E5F7EC] text-[#146C43] hover:bg-[#D4F2E0]'
                  : hasActivity
                  ? 'bg-[#F3F5F4] text-[#111315] hover:bg-[#E7EBE9]'
                  : 'bg-[#F7F9F8] text-[#5B646C] hover:bg-[#ECEFED]'
              }`}
            >
              {isSelected || isToday ? (
                <span>{cell.dayNumber}</span>
              ) : cell.completed > 0 ? (
                <CheckCheck className="h-3.5 w-3.5 text-[#111315]" aria-hidden="true" />
              ) : cell.totalBooked > 0 ? (
                <Check className="h-3.5 w-3.5 text-[#17875B]" aria-hidden="true" />
              ) : (
                <span>{cell.dayNumber}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Interactive Day Breakdown Popover (mirrors reference floating card) */}
      {selectedCell && (
        <div
          role="region"
          aria-label={`Schedule summary for ${formatShortDateLabel(selectedCell.dateKey)}`}
          className="mt-4 rounded-2xl border border-black/8 bg-[#FAFBFA] p-4 shadow-[0_8px_24px_rgba(17,19,21,0.06)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#111315]">
              {formatShortDateLabel(selectedCell.dateKey)}
            </span>
            <button
              type="button"
              aria-label="Dismiss day summary"
              onClick={() => setSelectedDateKey(null)}
              className="cursor-pointer rounded-full p-1 text-[#6B7280] hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2 flex items-baseline justify-between">
            <p className="text-sm font-semibold text-[#111315] tabular-nums">
              {selectedCell.totalBooked}
              <span className="text-xs font-normal text-[#6B7280]">
                /{dailySlotCapacity} slots booked
              </span>
            </p>
            <button
              type="button"
              onClick={() => onBookForDate(selectedCell.dateKey)}
              className="cursor-pointer text-[11px] font-semibold text-[#16A36E] hover:underline"
            >
              + Book slot
            </button>
          </div>

          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E8E7]">
            <div
              className="h-full rounded-full bg-[#25C18A] transition-all"
              style={{ width: `${Math.max(selectedCell.totalBooked > 0 ? 12 : 0, bookedPct)}%` }}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
              <span className="flex items-center gap-1.5 text-[#5E676F]">
                <span className="h-2 w-2 rounded-full bg-[#25C18A]" aria-hidden="true" />
                Completed
              </span>
              <span className="font-semibold text-[#111315] tabular-nums">
                {selectedCell.completed}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
              <span className="flex items-center gap-1.5 text-[#5E676F]">
                <span className="h-2 w-2 rounded-full bg-[#60C6EA]" aria-hidden="true" />
                Canceled
              </span>
              <span className="font-semibold text-[#111315] tabular-nums">
                {selectedCell.canceled}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
