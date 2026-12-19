import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBookingForm,
  buildBookingReference,
  buildWhatsAppBookingUrl,
} from './bookingSchema';
import { matchTanyaQuery } from './tanyaMatcher';
import {
  createInitialFrontDeskState,
  frontDeskReducer,
  hashToView,
  viewToHash,
} from './frontDeskReducer';
import { defaultClinicConfig } from '../config/clinic.config';
import { resolveClinicConfig } from '../config/resolveClinic';

test('booking validation rejects empty required fields and invalid email/phone', () => {
  const res = validateBookingForm({
    name: '',
    phone: '123',
    email: 'not-an-email',
    preferredTime: '',
    reason: 'Consultation',
  });
  assert.equal(res.success, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.phone);
  assert.ok(res.errors.email);
});

test('booking validation accepts valid Indian mobile number with optional blank email', () => {
  const res = validateBookingForm({
    name: 'Priya Sharma',
    phone: '+91 98201 44521',
    email: '',
    preferredTime: 'Evening after 5 PM',
    reason: 'TeleVisit',
  });
  assert.equal(res.success, true);
  assert.equal(res.data?.name, 'Priya Sharma');
  assert.equal(res.data?.reason, 'TeleVisit');
});

test('booking reference and WhatsApp URL builder format cleanly', () => {
  const ref = buildBookingReference('Priya Sharma', 1734567890);
  assert.equal(ref, 'ONX-PS-7890');

  const waUrl = buildWhatsAppBookingUrl('912248927310', 'Aurelia Dental Boutique', {
    name: 'Priya Sharma',
    phone: '9820144521',
    email: '',
    preferredTime: 'Morning',
    reason: 'Dental implants',
  });
  assert.ok(waUrl.startsWith('https://wa.me/912248927310?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Dental implants'));
});

test('Tanya matcher guards against sensitive payment details', () => {
  const reply = matchTanyaQuery('Can I share my UPI PIN or credit card number here?', defaultClinicConfig);
  assert.equal(reply.text, defaultClinicConfig.tanya.paymentSafetyReply);
  assert.equal(reply.suggestedView, null);
});

test('Tanya matcher answers specific procedure pricing and general FAQs', () => {
  const implantReply = matchTanyaQuery('How much is a single implant?', defaultClinicConfig);
  assert.ok(implantReply.text.includes('₹32,000'));
  assert.equal(implantReply.suggestedView, 'pricing');

  const docReply = matchTanyaQuery('Tell me about Dr. Ananya Deshmukh', defaultClinicConfig);
  assert.equal(docReply.suggestedView, 'doctor');
});

test('FrontDesk reducer handles splash entry, TeleVisit, Menu, and Escape layering', () => {
  let state = createInitialFrontDeskState(false);
  assert.equal(state.activeView, 'splash');

  state = frontDeskReducer(state, { type: 'ENTER_SUITE', welcomeCaption: 'Welcome.' });
  assert.equal(state.activeView, 'front-desk');
  assert.equal(state.isAudioUnlocked, true);

  state = frontDeskReducer(state, { type: 'OPEN_TELEVISIT', caption: 'Remote visit.' });
  assert.equal(state.activeView, 'booking');
  assert.equal(state.preselectedReason, 'TeleVisit');

  state = frontDeskReducer(state, { type: 'SET_MENU_OPEN', isOpen: true });
  assert.equal(state.isMenuOpen, true);

  // Escape closes Menu first while preserving underlying view
  state = frontDeskReducer(state, { type: 'ESCAPE_PRESS' });
  assert.equal(state.isMenuOpen, false);
  assert.equal(state.activeView, 'booking');

  // Second Escape closes Booking sheet back to Front Desk
  state = frontDeskReducer(state, { type: 'ESCAPE_PRESS' });
  assert.equal(state.activeView, 'front-desk');
});

test('URL hash and clinic preset resolvers map accurately', () => {
  assert.equal(viewToHash('pricing'), '#explore');
  assert.equal(hashToView('#gallery'), 'rooms');
  assert.equal(resolveClinicConfig('?clinic=bengaluru').contact.city, 'Bengaluru');
  assert.equal(resolveClinicConfig('').contact.city, 'Mumbai');
});
