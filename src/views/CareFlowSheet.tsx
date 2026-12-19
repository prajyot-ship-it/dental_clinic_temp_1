import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { useFrontDesk } from '../state/FrontDeskContext';
import { GlassSheet } from '../components/ui/GlassSheet';
import { AccordionRow } from '../components/ui/AccordionRow';
import type { CareTab, WorkCategory } from '../types/navigation';

const CARE_TABS: { id: CareTab; label: string }[] = [
  { id: 'day', label: 'THE DAY' },
  { id: 'work', label: 'THE WORK' },
  { id: 'cases', label: 'CASES' },
  { id: 'notes', label: 'NOTES' },
  { id: 'rooms', label: 'ROOMS' },
  { id: 'house', label: 'HOUSE' },
];

const WORK_CATEGORIES: WorkCategory[] = [
  'ALL',
  'JOINT',
  'REBUILD',
  'SMILE',
  'TEETH',
  'MOVE',
];

export function CareFlowSheet() {
  const { clinic, state, setCareTab, openView, returnToFrontDesk } = useFrontDesk();
  const [openRowId, setOpenRowId] = useState<string | null>('day-1');
  const [workCategory, setWorkCategory] = useState<WorkCategory>('ALL');

  const activeTab = state.activeCareTab;

  const toggleRow = (id: string) => {
    setOpenRowId((prev) => (prev === id ? null : id));
  };

  const filteredWork =
    workCategory === 'ALL'
      ? clinic.careFlow.theWork
      : clinic.careFlow.theWork.filter((item) => item.category === workCategory);

  return (
    <GlassSheet
      id="flow"
      ariaLabel="Care flow overview"
      caption={state.tanyaCaption}
      onBack={returnToFrontDesk}
      maxWidthClass="max-w-[820px]"
    >
      {/* Header Row: CARE / THE DOCTOR Switcher + Editorial Tagline */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Care flow or doctor view"
          className="inline-flex rounded-full border border-white/18 bg-white/6 p-1"
        >
          <button
            type="button"
            aria-pressed="true"
            className="rounded-full bg-white px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#0C121C] uppercase"
          >
            CARE
          </button>
          <button
            type="button"
            aria-pressed="false"
            onClick={() => openView('doctor')}
            className="cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] text-white/75 uppercase transition-colors hover:text-white"
          >
            THE DOCTOR
          </button>
        </div>

        <span className="text-[11px] tracking-[0.18em] text-white/50 uppercase">
          {clinic.brand.name}
        </span>
      </div>

      <h2 className="mt-4 font-serif text-2xl font-light text-white sm:text-[32px] sm:leading-tight">
        {clinic.careFlow.tagline}
      </h2>

      {/* 6 Horizontal Care Tabs */}
      <div
        role="tablist"
        aria-label="Care flow sections"
        className="mt-5 flex flex-wrap gap-1.5 border-b border-white/14 pb-3"
      >
        {CARE_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                setCareTab(tab.id);
                setOpenRowId(null);
              }}
              className={`min-h-[38px] cursor-pointer rounded-full px-4 py-1.5 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white ${
                isSelected
                  ? 'bg-white text-[#0C121C] font-semibold'
                  : 'border border-white/16 bg-white/5 text-white/80 hover:border-white/35 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content Panel */}
      <div role="tabpanel" className="mt-4">
        {activeTab === 'day' && (
          <div>
            {clinic.careFlow.theDay.map((entry) => (
              <AccordionRow
                key={entry.id}
                title={entry.title}
                body={entry.body}
                isOpen={openRowId === entry.id}
                onToggle={() => toggleRow(entry.id)}
              />
            ))}
            <p className="mt-5 rounded-2xl border border-white/12 bg-white/4 p-4 text-xs leading-relaxed text-white/60">
              {clinic.careFlow.emergencyDisclaimer}
            </p>
          </div>
        )}

        {activeTab === 'work' && (
          <div>
            {/* Category Filter Pills */}
            <div
              role="group"
              aria-label="Filter treatments by category"
              className="mb-4 flex flex-wrap gap-1.5"
            >
              {WORK_CATEGORIES.map((category) => {
                const active = workCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setWorkCategory(category)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors ${
                      active
                        ? 'bg-[#E8B954] text-[#0C121C] font-semibold'
                        : 'border border-white/16 bg-white/5 text-white/78 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {filteredWork.map((entry) => (
              <AccordionRow
                key={entry.id}
                title={entry.title}
                summary={entry.summary}
                body={entry.body}
                isOpen={openRowId === entry.id}
                onToggle={() => toggleRow(entry.id)}
              />
            ))}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/14 bg-white/5 p-4">
              <p className="max-w-lg text-xs leading-relaxed text-white/75">
                {clinic.careFlow.workPricingNote}
              </p>
              <button
                type="button"
                onClick={() => openView('pricing')}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-white uppercase transition-colors hover:bg-white/20"
              >
                <span>View procedure pricing</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'cases' && (
          <div>
            {clinic.careFlow.cases.map((entry) => (
              <AccordionRow
                key={entry.id}
                title={entry.title}
                meta={entry.meta}
                body={entry.body}
                isOpen={openRowId === entry.id}
                onToggle={() => toggleRow(entry.id)}
              />
            ))}
            <p className="mt-4 text-[11px] text-white/50">
              Case descriptions illustrate clinical sequence and restorative philosophy; individual outcomes vary by biological baseline.
            </p>
          </div>
        )}

        {activeTab === 'notes' && (
          <div>
            {clinic.careFlow.notes.map((entry) => (
              <AccordionRow
                key={entry.id}
                title={entry.title}
                meta={entry.meta}
                body={entry.body}
                isOpen={openRowId === entry.id}
                onToggle={() => toggleRow(entry.id)}
              />
            ))}
          </div>
        )}

        {activeTab === 'rooms' && (
          <div>
            {clinic.careFlow.roomsInfo.map((entry) => (
              <AccordionRow
                key={entry.id}
                title={entry.title}
                body={entry.body}
                isOpen={openRowId === entry.id}
                onToggle={() => toggleRow(entry.id)}
              />
            ))}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/14 bg-white/5 p-4">
              <div className="flex items-start gap-2.5 text-xs text-white/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E8B954]" aria-hidden="true" />
                <div>
                  <div className="font-medium text-white">{clinic.contact.address}</div>
                  <div className="mt-0.5 text-white/60">{clinic.contact.hoursDisplay}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openView('rooms', { room: 'waiting-area' })}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-[#0C121C] uppercase transition-opacity hover:opacity-90"
              >
                <span>Open Rooms Gallery</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'house' && (
          <div>
            {clinic.careFlow.house.map((entry) => (
              <AccordionRow
                key={entry.id}
                title={entry.title}
                body={entry.body}
                isOpen={openRowId === entry.id}
                onToggle={() => toggleRow(entry.id)}
              />
            ))}
          </div>
        )}
      </div>
    </GlassSheet>
  );
}
