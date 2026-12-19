import type { ActiveView, BookingReason, RoomId, WorkCategory } from './navigation';

export interface SocialLinks {
  instagram: string;
  linkedin: string;
  facebook: string;
  whatsapp: string;
}

export interface RatingPlatform {
  platform: string;
  score: string;
  count?: number;
  url: string;
}

export interface SplashSlide {
  title: string;
  items: string[];
}

export interface DoctorTimelineItem {
  year: string;
  title: string;
  detail: string;
}

export interface AccordionEntry {
  id: string;
  title: string;
  summary?: string;
  body: string;
  meta?: string;
}

export interface WorkTreatmentEntry extends AccordionEntry {
  category: Exclude<WorkCategory, 'ALL'>;
}

export interface ProcedurePricingItem {
  id: string;
  name: string;
  range: string;
  note: string;
}

export interface RoomGalleryItem {
  id: RoomId;
  label: string;
  caption: string;
  detail: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
}

export interface TanyaFaqItem {
  id: string;
  keywords: string[];
  answer: string;
  suggestedView?: ActiveView;
  suggestedLabel?: string;
}

export interface ClinicConfig {
  id: string;
  brand: {
    name: string;
    shortWordmarkTop: string;
    shortWordmarkBottom: string;
    descriptor: string;
    monogram: string;
    domain: string;
    externalBookingUrl: string;
    agencyCredits: string;
    splashSlides: SplashSlide[];
  };
  contact: {
    phoneDisplay: string;
    phoneHref: string;
    whatsappNumber: string;
    city: string;
    region: string;
    cityDisplay: string;
    address: string;
    mapsUrl: string;
    hoursDisplay: string;
    defaultWeather: {
      city: string;
      latitude: number;
      longitude: number;
      fallbackTempC: number;
      fallbackCondition: string;
    };
    socials: SocialLinks;
  };
  media: {
    hostessPosterUrl: string;
    hostessVideoUrl?: string;
    idleVideoUrl?: string;
  };
  hero: {
    headlineLines: string[];
    subtitleLines: string[];
    rightPillarsTop: string[];
    rightPillarsBottom: string[];
    tanyaQuote: string;
    tanyaName: string;
    bottomTagline: string;
    baselineTop: string;
    baselineValues: string;
  };
  ratings: RatingPlatform[];
  booking: {
    title: string;
    subtitle: string;
    reasons: BookingReason[];
    privacyNotice: string;
  };
  doctor: {
    specialtyBadge: string;
    fullName: string;
    credentials: string;
    motto: string;
    bio: string;
    timeline: DoctorTimelineItem[];
    badges: string[];
    languages: string[];
    associations: string[];
    disclaimer: string;
  };
  careFlow: {
    tagline: string;
    theDay: AccordionEntry[];
    theWork: WorkTreatmentEntry[];
    workPricingNote: string;
    cases: AccordionEntry[];
    notes: AccordionEntry[];
    roomsInfo: AccordionEntry[];
    house: AccordionEntry[];
    emergencyDisclaimer: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    currencySymbol: string;
    disclaimer: string;
    procedures: ProcedurePricingItem[];
  };
  roomsGallery: RoomGalleryItem[];
  tanya: {
    welcomeCaption: string;
    captionsByAction: {
      booking: string;
      televisit: string;
      telechat: string;
      doctor: string;
      care: string;
      pricing: string;
      rooms: string;
    };
    paymentSafetyReply: string;
    fallbackReply: string;
    faqKnowledgeBase: TanyaFaqItem[];
  };
}
