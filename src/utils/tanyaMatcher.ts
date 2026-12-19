import type { ClinicConfig } from '../types/clinic';
import type { ActiveView } from '../types/navigation';

export interface TanyaReply {
  text: string;
  suggestedView: ActiveView | null;
  suggestedLabel: string | null;
}

const PAYMENT_SENSITIVE_PATTERN =
  /\b(upi\s*pin|cvv|card\s*number|credit\s*card|debit\s*card|otp|bank\s*account|pay\s*now|netbanking)\b/i;

export function matchTanyaQuery(rawQuery: string, clinic: ClinicConfig): TanyaReply {
  const query = rawQuery.trim();
  if (!query) {
    return {
      text: clinic.tanya.captionsByAction.telechat,
      suggestedView: null,
      suggestedLabel: null,
    };
  }

  // Clinical & payment safety guard (never collect card/UPI/OTP details in chat)
  if (PAYMENT_SENSITIVE_PATTERN.test(query)) {
    return {
      text: clinic.tanya.paymentSafetyReply,
      suggestedView: null,
      suggestedLabel: null,
    };
  }

  const normalized = query.toLowerCase();

  // Direct procedure price lookup
  for (const proc of clinic.pricing.procedures) {
    const procWords = proc.name.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const matchedProc =
      normalized.includes(proc.name.toLowerCase()) ||
      (procWords.length > 0 && procWords.every((w) => normalized.includes(w)));
    if (matchedProc) {
      return {
        text: `${proc.name} in ${clinic.contact.city} typically ranges ${proc.range}. ${proc.note}`,
        suggestedView: 'pricing',
        suggestedLabel: 'View all procedure ranges',
      };
    }
  }

  // Score FAQ knowledge base entries by keyword match count
  let bestScore = 0;
  let bestEntry: ClinicConfig['tanya']['faqKnowledgeBase'][number] | null = null;

  for (const entry of clinic.tanya.faqKnowledgeBase) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        score += kw.length > 5 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  if (bestEntry && bestScore > 0) {
    return {
      text: bestEntry.answer,
      suggestedView: bestEntry.suggestedView ?? null,
      suggestedLabel: bestEntry.suggestedLabel ?? null,
    };
  }

  return {
    text: clinic.tanya.fallbackReply,
    suggestedView: 'booking',
    suggestedLabel: 'Start your visit',
  };
}
