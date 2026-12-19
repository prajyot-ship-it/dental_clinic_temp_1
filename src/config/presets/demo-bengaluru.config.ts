import { defaultClinicConfig } from '../clinic.config';
import type { ClinicConfig } from '../../types/clinic';

export const bengaluruPresetConfig: ClinicConfig = {
  ...defaultClinicConfig,
  id: 'veda-bengaluru',
  brand: {
    ...defaultClinicConfig.brand,
    name: 'Veda Dental Atelier',
    shortWordmarkTop: 'VEDA',
    shortWordmarkBottom: 'ATELIER',
    descriptor: 'DENTAL ATELIER',
    monogram: 'V',
    domain: 'vedadental.in',
    externalBookingUrl: 'https://vedadental.in/book',
  },
  contact: {
    ...defaultClinicConfig.contact,
    phoneDisplay: '+91 80 4128 9400',
    phoneHref: 'tel:+918041289400',
    whatsappNumber: '918041289400',
    city: 'Bengaluru',
    region: 'KA',
    cityDisplay: 'INDIRANAGAR, BENGALURU',
    address: '2nd Floor, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=100+Feet+Road+Indiranagar+Bengaluru+560038',
    defaultWeather: {
      city: 'Bengaluru',
      latitude: 12.9716,
      longitude: 77.5946,
      fallbackTempC: 24,
      fallbackCondition: 'Partly Cloudy',
    },
    socials: {
      ...defaultClinicConfig.contact.socials,
      whatsapp: 'https://wa.me/918041289400',
    },
  },
  doctor: {
    ...defaultClinicConfig.doctor,
    fullName: 'Dr. Rohan Kulkarni',
    credentials: 'MDS, Prosthodontics & Implantology',
    languages: ['ENGLISH', 'KANNADA', 'HINDI', 'TAMIL'],
    badges: [
      'DCI REGISTERED',
      'VERIFIED CLINICIAN',
      'TOP RATED BENGALURU',
      'BOARD CERTIFIED MDS',
      'DIGITAL CERAMIST SUITE',
    ],
  },
  pricing: {
    ...defaultClinicConfig.pricing,
    subtitle: 'What similar care tends to cost in Bengaluru. The visit writes the real figure.',
    disclaimer:
      'Orientation only. Not a fee schedule and not a promise of outcome. Bengaluru ranges; exact fees follow examination and imaging.',
  },
  tanya: {
    ...defaultClinicConfig.tanya,
    welcomeCaption: 'Welcome to Veda Dental Atelier. How would you like to begin today?',
  },
};
