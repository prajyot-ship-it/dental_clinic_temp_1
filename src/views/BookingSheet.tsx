import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Loader2, MessageCircle } from 'lucide-react';
import { useFrontDesk } from '../state/FrontDeskContext';
import { useAuth } from '../context/AuthContext';
import { GlassSheet } from '../components/ui/GlassSheet';
import { submitFrontDeskBookingToFirestore } from '../services/clinicDatabase';
import {
  buildBookingReference,
  buildWhatsAppBookingUrl,
  validateBookingForm,
  type BookingFormValues,
} from '../utils/bookingSchema';
import type { BookingReason } from '../types/navigation';

export function BookingSheet() {
  const { clinic, state, returnToFrontDesk } = useFrontDesk();
  const { user } = useAuth();

  const [values, setValues] = useState<BookingFormValues>({
    name: user?.displayName ?? '',
    phone: '',
    email: user?.email ?? '',
    preferredTime: '',
    reason: state.preselectedReason,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormValues, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submittedData, setSubmittedData] = useState<BookingFormValues | null>(null);

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      name: prev.name || user?.displayName || '',
      email: prev.email || user?.email || '',
      reason: state.preselectedReason,
    }));
  }, [state.preselectedReason, user?.displayName, user?.email]);

  const updateField = <K extends keyof BookingFormValues>(
    field: K,
    val: BookingFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateBookingForm(values);
    if (!validation.success || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    const refId = buildBookingReference(validation.data.name);
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitFrontDeskBookingToFirestore(
        clinic.id,
        validation.data,
        refId,
        user
      );
      setSubmittedRef(refId);
      setSubmittedData(validation.data);
    } catch {
      setSubmitError(
        'We could not reach the clinic booking database right now. Please try again or confirm via WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GlassSheet
      id="onboard"
      ariaLabel="Your visit appointment request"
      caption={state.tanyaCaption}
      onBack={returnToFrontDesk}
      maxWidthClass="max-w-[660px]"
    >
      {submittedRef && submittedData ? (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#E8B954]/45 bg-[#E8B954]/15 text-[#E8B954]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-4 text-[11px] tracking-[0.22em] text-white/60 uppercase">
            REQUEST RECEIVED · {submittedRef}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-light text-white sm:text-4xl">
            We have your note, {submittedData.name.split(' ')[0]}.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/75">
            Our front desk at {clinic.brand.name} will reach out on{' '}
            <span className="text-white tabular-nums">{submittedData.phone}</span> to confirm your{' '}
            <span className="text-white">{submittedData.reason}</span>
            {submittedData.preferredTime ? ` (${submittedData.preferredTime})` : ''}.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href={buildWhatsAppBookingUrl(
                clinic.contact.whatsappNumber,
                clinic.brand.name,
                submittedData
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#0C121C] uppercase transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Confirm on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef(null);
                setSubmittedData(null);
                setValues({
                  name: '',
                  phone: '',
                  email: '',
                  preferredTime: '',
                  reason: 'Consultation',
                });
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border border-white/25 px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-white/85 uppercase transition-colors hover:bg-white/10"
            >
              New request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-light text-white sm:text-[34px]">
                {clinic.booking.title}
              </h2>
              <p className="mt-1 text-sm text-white/70">{clinic.booking.subtitle}</p>
            </div>
            <span className="hidden text-[11px] tracking-[0.18em] text-white/50 uppercase sm:inline">
              {clinic.contact.city}
            </span>
          </div>

          {/* 2x2 Input Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="visit-name"
                className="block text-[11px] font-medium tracking-[0.18em] text-white/70 uppercase"
              >
                NAME *
              </label>
              <input
                id="visit-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={values.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Your full name"
                aria-invalid={Boolean(errors.name)}
                className="mt-1.5 w-full rounded-xl border border-white/18 bg-white/8 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/55 focus:outline-none"
              />
              {errors.name && (
                <p role="alert" className="mt-1 text-xs text-[#F5B0A8]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="visit-phone"
                className="block text-[11px] font-medium tracking-[0.18em] text-white/70 uppercase"
              >
                PHONE *
              </label>
              <input
                id="visit-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                value={values.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+91 98201 00000"
                aria-invalid={Boolean(errors.phone)}
                className="mt-1.5 w-full rounded-xl border border-white/18 bg-white/8 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/55 focus:outline-none"
              />
              {errors.phone && (
                <p role="alert" className="mt-1 text-xs text-[#F5B0A8]">
                  {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="visit-email"
                className="block text-[11px] font-medium tracking-[0.18em] text-white/70 uppercase"
              >
                EMAIL
              </label>
              <input
                id="visit-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="name@example.com"
                aria-invalid={Boolean(errors.email)}
                className="mt-1.5 w-full rounded-xl border border-white/18 bg-white/8 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/55 focus:outline-none"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-xs text-[#F5B0A8]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="visit-time"
                className="block text-[11px] font-medium tracking-[0.18em] text-white/70 uppercase"
              >
                PREFERRED TIME
              </label>
              <input
                id="visit-time"
                name="preferredTime"
                type="text"
                value={values.preferredTime}
                onChange={(e) => updateField('preferredTime', e.target.value)}
                placeholder="Morning or afternoon"
                className="mt-1.5 w-full rounded-xl border border-white/18 bg-white/8 px-4 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/55 focus:outline-none"
              />
            </div>
          </div>

          {/* 3-Column Single-Select Reason Chips */}
          <fieldset className="mt-6">
            <legend className="text-[11px] font-medium tracking-[0.18em] text-white/70 uppercase">
              REASON FOR VISIT
            </legend>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {clinic.booking.reasons.map((reason: BookingReason) => {
                const selected = values.reason === reason;
                return (
                  <button
                    key={reason}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateField('reason', reason)}
                    className={`min-h-[42px] cursor-pointer rounded-full border px-3.5 py-2 text-xs font-normal tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-white ${
                      selected
                        ? 'border-white bg-white text-[#0C121C] font-medium'
                        : 'border-white/20 bg-white/6 text-white/85 hover:border-white/45 hover:bg-white/12'
                    }`}
                  >
                    {reason}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Primary CTA + Secondary Booking Link */}
          <div className="mt-6 flex flex-col items-center gap-3">
            {submitError && (
              <p
                role="alert"
                className="w-full rounded-xl border border-[#F5B0A8]/35 bg-[#F5B0A8]/12 px-4 py-2.5 text-center text-xs text-[#F5B0A8]"
              >
                {submitError}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold tracking-[0.2em] text-[#0C121C] uppercase transition-opacity hover:opacity-92 disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isSubmitting ? 'Saving request...' : 'Request appointment'}</span>
            </button>

            <a
              href={clinic.brand.externalBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.2em] text-white/65 uppercase transition-colors hover:text-white"
            >
              <span>OR BOOK AT {clinic.brand.domain}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>

            <p className="text-center text-[11px] text-white/50">
              {clinic.booking.privacyNotice}
            </p>
          </div>
        </form>
      )}
    </GlassSheet>
  );
}
