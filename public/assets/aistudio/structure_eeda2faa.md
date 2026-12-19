# Project Architecture & File Structure (`structure.md`)

**Target Platform:** Google Antigravity IDE (Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion)  
**Architecture Pattern:** Config-Driven Spatial Single-Page Application (State-Machine View Router over Persistent Media Stage)

---

## 1. Repository Directory Tree

```text
onyx-dental-template/
├── .agents/
│   ├── rules/
│   │   └── rule.md                     # Antigravity always_on rules (from rule.md)
│   └── workflows/
│       ├── new-clinic.md               # Slash workflow: /new-clinic to scaffold a client config
│       └── verify-ui.md                # Slash workflow: /verify-ui to test desktop & mobile views
├── docs/
│   ├── prd.md                          # Core 1:1 replication PRD
│   ├── structure.md                    # This architecture blueprint
│   └── additional_features.md          # Phase 2 Indian clinic & agency pitch add-ons
├── public/
│   ├── assets/
│   │   ├── brand/
│   │   │   ├── logo-white.webp         # White clinic wordmark/logo
│   │   │   └── entrance.jpg            # Splash/entrance still plate
│   │   ├── hostess/
│   │   │   └── rest.jpg                # High-res poster fallback for #clip / #still
│   │   ├── video/
│   │   │   ├── hub.mp4                 # Primary Front Desk hostess/welcome video
│   │   │   ├── idle.mp4                # Seamless muted ambient background loop
│   │   │   ├── room.mp4                # Clinic room ambient loop
│   │   │   └── walk.mp4                # Optional walkthrough clip (graceful fallback if absent)
│   │   └── rooms/
│   │       ├── waiting-area.webp       # Room 1: Waiting area
│   │       ├── corridor.webp           # Room 2: Corridor
│   │       ├── treatment-room.webp     # Room 3: Treatment room
│   │       ├── the-lab.webp            # Room 4: The lab
│   │       └── surgery-room.webp       # Room 5: Surgery room
│   └── favicon.svg
├── src/
│   ├── main.tsx                        # App entry point
│   ├── App.tsx                         # Root layout: MediaStage + ViewStateRouter + GlobalMenu
│   ├── styles/
│   │   ├── globals.css                 # Tailwind v4 imports + Cormorant Garamond / Outfit setup
│   │   └── tokens.css                  # CSS variables (colors, glass blur, z-index contract)
│   ├── types/
│   │   ├── clinic.ts                   # Strict TS interfaces for white-label clinic config
│   │   └── navigation.ts               # ActiveView, CareTab, WorkCategory, RoomId, BookingReason
│   ├── config/
│   │   ├── clinic.config.ts            # SINGLE SOURCE OF TRUTH for the active dental clinic
│   │   └── presets/
│   │       └── demo-mumbai.config.ts   # Sample Indian dental clinic preset for pitching
│   ├── state/
│   │   └── FrontDeskContext.tsx        # Central state machine: activeView, careTab, tanyaCaption, roomId
│   ├── hooks/
│   │   ├── useWeather.ts               # Live weather fetcher (Open-Meteo, no key needed) + editable city
│   │   ├── useVoiceInput.ts            # Web Speech API hook for "Let Tanya hear you" mic button
│   │   ├── useTanyaConcierge.ts        # Local intent matcher + optional LLM endpoint for Ask Tanya
│   │   └── useReducedMotion.ts         # Media query hook for accessibility & canvas pausing
│   ├── canvas/
│   │   ├── CometTrailCanvas.tsx        # #flight canvas: golden/amber spark orbiting action buttons
│   │   └── AmbientGlCanvas.tsx         # #gl subtle atmospheric shimmer / WebGL fallback
│   ├── components/
│   │   ├── stage/
│   │   │   ├── MediaStage.tsx          # Persistent #still, #idle-a, #idle-b, #clip video stack
│   │   │   └── SplashScreen.tsx        # Initial #E8EEF2 frosted entry veil with light streaks
│   │   ├── chrome/
│   │   │   ├── TopBar.tsx              # Logo, MENU button, WeatherWidget, PhonePill + SocialIcons
│   │   │   ├── WeatherWidget.tsx       # Frosted pill with editable city modal/inline input (✎)
│   │   │   ├── RatingsBar.tsx          # Left-edge stacked frosted review pills (Google, etc.)
│   │   │   ├── HeroTypography.tsx      # Left serif h1 + right stacked uppercase pillars
│   │   │   └── BottomFooter.tsx        # 3-column safe-gutter footer (Tanya quote, tagline, baseline)
│   │   ├── concierge/
│   │   │   ├── TanyaDock.tsx           # 2x2 action grid + Tele-mode row + Ask Tanya input bar
│   │   │   ├── TanyaCaption.tsx        # Floating spoken-style subtitle banner above dock
│   │   │   └── ActionPillButton.tsx    # Frosted pill with circular icon, label, arrow & comet target
│   │   └── ui/
│   │       ├── GlassSheet.tsx          # Reusable centered dark frosted overlay with scrim & BACK btn
│   │       ├── AccordionRow.tsx        # Smooth expandable row used across Care Flow tabs
│   │       └── PillChip.tsx            # Reusable selectable filter/reason chip
│   └── views/
│       ├── MenuOverlay.tsx             # Full-screen 3-column menu (Visit / Care / Tanya)
│       ├── BookingSheet.tsx            # #onboard "Your visit" form with Zod validation
│       ├── DoctorSheet.tsx             # #doctor profile, 1995-2020 timeline, badges, associations
│       ├── CareFlowSheet.tsx           # #flow 6-tab sheet container (CARE / THE DOCTOR toggle)
│       ├── care-tabs/
│       │   ├── TheDayTab.tsx           # 8 visit-journey accordions + emergency disclaimer
│       │   ├── TheWorkTab.tsx          # Category filter pills + clinical treatment accordions
│       │   ├── CasesTab.tsx            # Clinical case story rows
│       │   ├── NotesTab.tsx            # Field notes / editorial essays (6-8 min reads)
│       │   ├── RoomsTab.tsx            # 5 clinic-space accordions + address footer
│       │   └── HouseTab.tsx            # Foundation, home-care kits, desk privacy disclaimer
│       ├── PricingSheet.tsx            # #explore "Pricing of procedures" 12-item orientation list
│       └── RoomsGallery.tsx            # #gallery full-screen dark room viewer + 5-room switcher
├── .env.example                        # Optional VITE_BOOKING_WEBHOOK_URL, VITE_TANYA_API_URL
├── index.html                          # Google Fonts (Cormorant Garamond, Outfit) + root mount
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 2. Application State Machine (`FrontDeskContext.tsx`)

Because `onyx.doctor` operates as a spatial reception desk rather than traditional multi-page navigation, all screen transitions are managed by a single deterministic state machine (with optional URL hash sync like `#doctor`, `#care`, `#explore`, `#rooms` for browser Back-button support):

```typescript
export type ActiveView =
  | 'splash'      // Initial #E8EEF2 entry veil
  | 'front-desk'  // Main Front Desk stage with Tanya dock
  | 'booking'     // #onboard "Your visit" sheet
  | 'doctor'      // #doctor profile sheet
  | 'care'        // #flow 6-tab care journey sheet
  | 'pricing'     // #explore procedure pricing sheet
  | 'rooms';      // #gallery full-screen dark room viewer (also fallback for #tour)

export type CareTab = 'day' | 'work' | 'cases' | 'notes' | 'rooms' | 'house';

export type RoomId =
  | 'waiting-area'
  | 'corridor'
  | 'treatment-room'
  | 'the-lab'
  | 'surgery-room';

export interface FrontDeskState {
  activeView: ActiveView;
  isMenuOpen: boolean;             // Layer 50 global menu toggle
  activeCareTab: CareTab;          // Default: 'day'
  activeRoom: RoomId;              // Default: 'waiting-area'
  preselectedReason: string;       // e.g. 'Consultation' or 'TeleVisit'
  tanyaCaption: string | null;     // Spoken-style caption above dock
  isAudioUnlocked: boolean;        // True after user clicks ENTER
}
```

### Key State Transitions
| User Trigger | State Update | Side Effect |
| :--- | :--- | :--- |
| Click `ENTER` on Splash | `activeView = 'front-desk'`, `isAudioUnlocked = true` | Fades out splash veil, starts `#clip` / `#idle-a` |
| Click `Start your visit` | `activeView = 'booking'`, `preselectedReason = 'Consultation'` | Sets Tanya caption, fades Front Desk chrome |
| Click `TELEVISIT` | `activeView = 'booking'`, `preselectedReason = 'TeleVisit'` | Sets TeleVisit Tanya caption |
| Click `TELECHAT` | Keeps `activeView = 'front-desk'` | Sets caption `"I'm listening."`, focuses chat input |
| Click `Speak with a doctor` | `activeView = 'doctor'` | Sets Doctor Tanya caption, fades Front Desk chrome |
| Click `Care flow` (in Doctor) | `activeView = 'care'`, `activeCareTab = 'day'` | Smooth crossfade between frosted sheets |
| Click `Explore` | `activeView = 'pricing'` | Opens 12-item Procedure Pricing sheet |
| Click `Show me around` / `The rooms` | `activeView = 'rooms'`, `activeRoom = 'waiting-area'` | Switches to deep dark slate room viewer |
| Click `MENU` (anywhere) | `isMenuOpen = true` | Opens Layer 50 Menu overlay; hides lower header pills |
| Press `Escape` | Closes `isMenuOpen` first, else returns to `'front-desk'` | Restores Front Desk chrome |

---

## 3. Single-File White-Label Config Schema (`src/config/clinic.config.ts`)

To make pitching Indian dental clinics fast, `clinic.config.ts` holds **100% of client-specific data**:

| Section Key | Contents |
| :--- | :--- |
| `brand` | `name`, `tagline`, `splashSubtitle`, `domain`, `externalBookingUrl`, `logoUrl`, `agencyCredits` |
| `contact` | `phoneDisplay`, `phoneHref`, `city`, `region`, `defaultWeatherCoords`, `address`, `socials` (Instagram, LinkedIn, Facebook, WhatsApp) |
| `hero` | `headlineLines`, `subtitleLines`, `rightPillarsTop`, `rightPillarsBottom`, `tanyaQuote`, `tanyaName`, `bottomTagline`, `baselineValues` |
| `ratings` | Array of `{ platform, score, count?, url }` (3 items for RatingsBar & DoctorSheet) |
| `doctor` | `specialtyBadge`, `fullName`, `motto`, `bio`, `timeline[]`, `badges[]`, `languages[]`, `associations[]`, `disclaimer` |
| `careFlow` | `tagline`, `theDay[]`, `theWork[]` (with category tags), `cases[]`, `notes[]`, `roomsInfo[]`, `house[]`, `emergencyDisclaimer` |
| `pricing` | `subtitle`, `currencySymbol`, `disclaimer`, `procedures[]` (12 items with `name`, `range`, `note`) |
| `roomsGallery` | 5 room objects `{ id, label, caption, mediaUrl, mediaType: 'image' | 'video' }` |
| `tanya` | `welcomeCaption`, `captionsByAction`, `faqKnowledgeBase[]` (for offline/instant Ask Tanya answers) |

---

## 4. Antigravity Workflows (`.agents/workflows/`)

Include two lightweight workflow files in `.agents/workflows/` to accelerate client work inside Antigravity IDE:

1. **`.agents/workflows/new-clinic.md` (`/new-clinic`):**
   - Prompts for clinic name, city, doctor name/degree, phone/WhatsApp number, and 3–5 services.
   - Duplicates `src/config/presets/demo-mumbai.config.ts` into `src/config/presets/<slug>.config.ts`, updates `clinic.config.ts`, and runs `npm run typecheck`.
2. **`.agents/workflows/verify-ui.md` (`/verify-ui`):**
   - Runs `npm run build`, launches the Vite preview server, and checks desktop (`1280x937`) and mobile (`390x844`) layouts across all 7 views (`splash`, `front-desk`, `menu`, `booking`, `doctor`, `care`, `pricing`, `rooms`) for console errors or element overlaps.

---

## 5. Build & Verification Commands

```bash
# Install dependencies
npm install

# Type-check strict TypeScript & clinic config schema
npm run typecheck

# Run local dev server
npm run dev

# Production build (static output in dist/ ready for Vercel/Netlify/Cloudflare)
npm run build
```
