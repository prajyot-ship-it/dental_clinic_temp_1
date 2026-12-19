import { z } from 'zod';
import type { BookingReason } from '../types/navigation';

export const BOOKING_REASONS: readonly BookingReason[] = [
  'Consultation',
  'Dental implants',
  'Smile makeover',
  'Checkup',
  "Something's wrong",
  'TeleVisit',
  'Other',
] as const;

export const bookingFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(100, 'Name must be under 100 characters.'),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => {
        const digits = val.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: 'Please enter a valid 10-digit phone or mobile number.' }
    ),
  email: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: 'Please enter a valid email address.' }
    ),
  preferredTime: z
    .string()
    .trim()
    .max(80, 'Preferred time must be under 80 characters.'),
  reason: z.enum([
    'Consultation',
    'Dental implants',
    'Smile makeover',
    'Checkup',
    "Something's wrong",
    'TeleVisit',
    'Other',
  ]),
});

export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export interface BookingValidationResult {
  success: boolean;
  data?: BookingFormValues;
  errors: Partial<Record<keyof BookingFormValues, string>>;
}

export function validateBookingForm(input: BookingFormValues): BookingValidationResult {
  const parsed = bookingFormSchema.safeParse(input);
  if (parsed.success) {
    return { success: true, data: parsed.data, errors: {} };
  }

  const errors: Partial<Record<keyof BookingFormValues, string>> = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] as keyof BookingFormValues | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors };
}

export function buildBookingReference(name: string, timestamp = Date.now()): string {
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? 'P')
      .join('') || 'PT';
  const suffix = String(timestamp).slice(-4);
  return `ONX-${initials}-${suffix}`;
}

export function buildWhatsAppBookingUrl(
  whatsappNumber: string,
  clinicName: string,
  booking: BookingFormValues
): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  const timeText = booking.preferredTime ? ` (${booking.preferredTime})` : '';
  const message = `Hello ${clinicName} Front Desk, I would like to request a ${booking.reason} appointment${timeText}. Name: ${booking.name}, Phone: ${booking.phone}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
