# Additional Features — Indian Dental Clinic Localization & Agency Pitch Pack (`additional_features.md`)

**Purpose:** This file holds all **Phase 2 enhancements** that go beyond the 1:1 replication of `https://onyx.doctor/`. Keeping these features isolated ensures Phase 1 stays a faithful replica, while allowing you to toggle high-converting Indian dental clinic features and agency pitching tools via feature flags in `clinic.config.ts`.

---

## 1. Feature Flag Architecture

Add a `features` block to `src/config/clinic.config.ts` so every add-on can be toggled per client tier (e.g., Basic Pitch vs. Pro Retainer):

```typescript
export interface FeatureFlags {
  whatsappBookingHandoff: boolean;
  inrPricingAndEmi: boolean;
  multilingualIndiaToggle: boolean;
  googleMapsDirectionsModal: boolean;
  indianTrustBadges: boolean;
  noVideoKenBurnsFallback: boolean;
  zeroBackendLeadCapture: boolean;
  agencyPitchDemoSwitcher: boolean;
  localDentalSeoSchema: boolean;
  beforeAfterSmileSlider: boolean;
}
```

---

## 2. High-Converting Features for Indian Dental Clinics

### 2.1 WhatsApp-First Booking & Tanya Handoff (`whatsappBookingHandoff`)
Most Indian dental patients prefer confirming appointments on WhatsApp rather than waiting for an email callback.
- **Booking Sheet (`#onboard`) Integration:** Alongside `Request appointment`, offer a secondary frosted pill button **`Confirm on WhatsApp`** that opens `https://wa.me/91<clinicNumber>?text=...` pre-filled with the patient's Name, Preferred Time, and Selected Reason (e.g., *"Hi Dr. [Name]'s Desk, I'd like to book a Dental Implants consultation in the Evening. Name: Rahul."*).
- **TeleChat Escalation:** If a user asks Tanya a question outside the FAQ or clicks *"Chat on WhatsApp"*, pass their question directly into the WhatsApp pre-filled message.
- **Floating Quick-Call / WhatsApp Bar on Mobile:** On `< 768px` screens, keep a clean glass bottom bar with 1-tap `Call` and `WhatsApp` triggers without crowding the Tanya input bar.

### 2.2 INR (₹) Procedure Pricing & EMI Estimator (`inrPricingAndEmi`)
Replaces Miami USD ranges (`$200–$90,000`) with realistic Indian metropolitan/tier-2 orientation ranges (configurable per clinic):
- **Sample Indian Orientation Ranges (Editable per Clinic):**
  - Consultation & Digital Checkup: `₹500 – ₹1,000`
  - Scaling & Deep Cleaning: `₹1,500 – ₹3,500`
  - Root Canal Treatment (RCT): `₹4,000 – ₹9,000`
  - Zirconia / E-Max Crown: `₹6,000 – ₹18,000`
  - Porcelain Veneer (per tooth): `₹12,000 – ₹25,000`
  - Single Dental Implant (with crown): `₹28,000 – ₹55,000`
  - Clear Aligners / Invisible Braces: `₹65,000 – ₹1,80,000`
  - All-on-4 / Full-Arch Implants: `₹2,50,000 – ₹5,50,000`
- **No-Cost EMI Indicator:** Optional sleek sub-badge on high-ticket procedures (`Implants`, `Aligners`, `Full-Mouth Rehab`) showing an indicative monthly breakdown (e.g., *"0% EMI options available from ₹4,500/mo — ask at the desk"*).

### 2.3 Multilingual India Switcher (`multilingualIndiaToggle`)
Replaces `English · Russian · Hebrew` with Indian clinical language support:
- **UI & Concierge Language Toggle:** Compact frosted pill in the Top Bar or Menu (`EN | हिं | मर` — English, Hindi, plus optional regional language like Marathi, Gujarati, Tamil, Telugu, Kannada, or Bengali depending on the clinic's city).
- **Doctor Profile Languages:** Clearly highlights spoken languages (e.g., `ENGLISH · HINDI · MARATHI · GUJARATI`) to build instant comfort for senior patients and families.

### 2.4 Indian Clinical Trust & Verification Badges (`indianTrustBadges`)
Adapts the US-specific credentials (`NPI verified`, `ADA`, `Birdeye`, `WebMD`, `911.gov`) to Indian patient trust signals:
- **Review Platforms:** Replace Birdeye & WebMD with **Google Reviews**, **Practo**, and **Justdial / Lybrate** frosted pills on the left Ratings Bar.
- **Verification Badges:** `DCI REGISTERED` (with State Dental Council Registration Number), `IDA MEMBER` (Indian Dental Association), `CLASS-B AUTOCLAVE STERILIZATION`, `IN-HOUSE DIGITAL SCANNER / RVG`, `ISO / NABH PROTOCOLS`.
- **Emergency & Legal Localization:** Replace `911 / 911.gov` with Indian emergency helpline (`112 / 108`) and DCI/clinical orientation disclaimers.

### 2.5 Google Maps & Clinic Timings Drawer (`googleMapsDirectionsModal`)
Indian patients frequently check exact landmarks, parking, and split morning/evening clinic hours (e.g., `10:00 AM – 2:00 PM` & `5:00 PM – 9:00 PM`, Sunday closed/by appointment).
- Clicking the city/address in the Footer or `Rooms` tab opens a dark-styled Google Maps embed + **"Open in Google Maps"** navigation button + live **"Open Now / Opens at 5:00 PM"** status badge.

### 2.6 Interactive Before/After Smile Gallery (`beforeAfterSmileSlider`)
Inside Care Flow → `CASES` tab, allow clinics with consented patient photos to display a smooth **drag-to-compare Before/After slider** inside each case accordion (with built-in disclaimer *"Individual clinical outcomes vary"*).

---

## 3. Agency Pitch & Rapid Deployment Features (For Winning Clients)

### 3.1 "No Video? No Problem" 3-Tier Media Fallback (`noVideoKenBurnsFallback`)
Most Indian dental clinics with outdated or no websites will NOT have a 4K studio receptionist video like `onyx.doctor` on day one.
- **Tier 1 (Zero-Shoot Pitch Mode):** Uses 1–3 high-resolution luxury dental clinic photos (or client's existing clinic photos) with a slow, cinematic CSS Ken Burns zoom/pan + dark atmospheric vignette + `#flight` golden comet canvas. Looks 90% as luxurious at `< 1 MB` total page weight.
- **Tier 2 (Smartphone Reel Upgrade):** Supports a 10–15 second vertical/horizontal ambient clinic clip shot on an iPhone, auto-compressed and muted.
- **Tier 3 (Full Onyx Mode):** Full hostess welcome video + 5-room video/360° tour for premium flagship clinics.

### 3.2 Instant Multi-Clinic Pitch Switcher (`agencyPitchDemoSwitcher`)
Pitch 10 different dental clinics from a **single deployed URL** without maintaining 10 repos:
- Support URL query parameter `?clinic=smile-craft-bandra` that dynamically loads `src/config/presets/smile-craft-bandra.config.ts`.
- Before walking into a dental clinic or sending a cold WhatsApp/email pitch, spend 3 minutes adding their name, doctor's name from Google Maps, their actual Google rating, and phone number into a preset file, then send them `https://yourdomain.com/?clinic=their-clinic-name`.

### 3.3 Zero-Backend Lead Capture (`zeroBackendLeadCapture`)
Indian clinic owners want zero monthly server bills.
- Submit `#onboard` (`Your visit`) form data directly to:
  - **Google Sheets** (via free Google Apps Script webhook) so the clinic receptionist gets an instant appointment tracker, AND/OR
  - **Email notification** (Web3Forms / Formspree free tier), AND/OR
  - **WhatsApp redirect** to the clinic's front desk number.

### 3.4 Local Dental SEO & Google Maps Ranking Pack (`localDentalSeoSchema`)
Clinics with outdated websites lose patients on Google Search ("best dentist near me").
- Auto-generate `application/ld+json` (`Dentist` + `MedicalClinic` Schema.org structured data) directly from `clinic.config.ts` (name, address, geo coordinates, opening hours, priceRange `₹₹`, aggregateRating, telephone).
- Dynamic Open Graph (`og:title`, `og:description`, `og:image`) tags so when the clinic shares their website link on WhatsApp, it renders a rich, luxury preview card.

### 3.5 Mobile 4G / Low-Data Optimization
- Defer all video downloads until after First Contentful Paint; detect `navigator.connection?.saveData` or slow `2g`/`3g` connections and automatically serve optimized `.webp` stills instead of `.mp4` videos.
