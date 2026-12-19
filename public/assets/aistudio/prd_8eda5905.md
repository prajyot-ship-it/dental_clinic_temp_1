# Product Requirements Document (PRD) — Onyx Dental Front Desk Template

**Reference Blueprint:** `https://onyx.doctor/` (Tetri's Smile Dental Boutique — Front Desk)  
**Target Use Case:** White-label luxury dental clinic web template built for pitching Indian dental clinics that currently have no website or an outdated website.  
**Scope of This Document:** Exact 1:1 functional, visual, and interactive replication of `https://onyx.doctor/` as a config-driven template. All India-specific enhancements and agency pitch add-ons are intentionally separated into `additional_features.md` (Phase 2).  
**Target Build Environment:** Google Antigravity IDE (agentic spec-driven development).

---

## 1. Product Vision & Core Concept

Unlike traditional multi-page scrolling dental websites, the reference site (`onyx.doctor`) is a **spatial, full-viewport "Front Desk" web experience**. Visitors do not scroll through long marketing walls; instead, they enter a calm, atmospheric reception suite hosted by a virtual concierge (**Tanya**) over full-screen ambient video, frosted-glass overlays, and interactive canvas layers.

### Design & Product Goals
1. **1:1 Visual & Spatial Fidelity:** Replicate the hybrid light-to-dark atmospheric glassmorphism, editorial serif (`Cormorant Garamond`) + geometric sans (`Outfit`) pairing, full-bleed background media, animated golden comet border trail, and floating frosted-glass sheets.
2. **Zero-Scroll App-Shell Architecture:** Every flow (`Your visit`, `The doctor`, `Care flow`, `Pricing of procedures`, `The rooms`, `Menu`, `Tanya TeleChat/TeleVisit`) opens as a focused overlay/view state over the live Front Desk stage.
3. **Config-Driven White-Labeling (Replication-Safe):** While replicating every layout, interaction, and section verbatim, all clinic-specific copy, doctor credentials, pricing ranges, room photos/videos, phone numbers, social links, and review badges must be read from a single configuration file (`src/config/clinic.config.ts`) so the template can be re-skinned for any dental clinic in minutes without touching UI code.
4. **Fix Reference Layout Defects:** Resolve the three minor overlap/z-index issues observed on `onyx.doctor` at desktop (`1280x937`) while keeping the aesthetic identical.

---

## 2. Visual Design System (Exact Reference Spec)

### 2.1 Theme & Atmosphere
- **Entry Splash Screen:** Airy light slate-blue translucent frosted veil (`#E8EEF2` / `rgb(232, 238, 242)`) with vertical light streaks and subtle curved wave lines.
- **Front Desk Stage:** Bright daytime clinic/hostess full-bleed video background (`100vw x 100vh`) with white primary typography and frosted translucent glass pills.
- **Information Sheets & Overlays:** Dark-tinted translucent frosted-glass cards (`sheet paper` / `sheet creds`) floating over a heavily blurred backdrop.
- **Rooms Gallery (`#gallery`):** Deep dark slate/navy full-screen stage (`#0B1018`–`#121A26`).

### 2.2 Color Tokens
| Token | Value | Usage |
| :--- | :--- | :--- |
| `--color-splash-bg` | `#E8EEF2` (`rgb(232, 238, 242)`) | Entry splash veil base |
| `--color-text-primary` | `#FFFFFF` (`rgb(255, 255, 255)`) | Primary headings, labels, body over dark glass |
| `--color-text-muted` | `rgba(255, 255, 255, 0.72)` | Secondary captions, disclaimers, sub-labels |
| `--color-glass-phone` | `rgba(255, 255, 255, 0.07)` | Phone pill background |
| `--color-glass-weather` | `rgba(255, 255, 255, 0.10)` | Weather widget pill background |
| `--color-glass-input` | `rgba(255, 255, 255, 0.12)` | Tanya chat input bar background |
| `--color-glass-sheet` | `rgba(14, 19, 28, 0.72)` | Modal/sheet frosted dark surface |
| `--color-border-subtle` | `rgba(255, 255, 255, 0.16)` | Weather widget and card hairline borders |
| `--color-border-action` | `rgba(255, 255, 255, 0.32)` | Front Desk 2x2 action pill buttons |
| `--color-accent-gold` | `#E8B954` | 5-star review icons & animated comet border spark |
| `--color-accent-blush` | `rgba(244, 194, 194, 0.22)` | Specialty badge pill on Doctor Profile |
| `--color-gallery-bg` | `#0C121C` | Deep slate/navy rooms viewer background |

### 2.3 Typography
- **Display / Editorial Serif:** `"Cormorant Garamond", Palatino, Georgia, serif`
  - Hero `h1`: `~48.64px` (clamp `2.25rem` to `3.25rem`), `font-weight: 300`, tight elegant line-height (`1.08`).
  - Used for: Hero headline, Tanya quote, Doctor name & motto, Room captions, Sheet titles.
- **UI / Body Sans-Serif:** `"Outfit", "Avenir Next", "Segoe UI", sans-serif`
  - Base size: `16px`.
  - Used for: Uppercase tracked eyebrows/labels (`letter-spacing: 0.14em`), navigation pills, tabs, form fields, pricing rows, accordions.

### 2.4 Glassmorphism & Blur Tokens
- **Phone pill:** `backdrop-filter: blur(24px)`
- **Weather pill:** `backdrop-filter: blur(24px) saturate(1.2)`
- **Action path buttons (2x2 grid):** `backdrop-filter: blur(28px) saturate(1.15)`
- **Overlay sheets:** `backdrop-filter: blur(32px) saturate(1.2)` with `1px solid rgba(255, 255, 255, 0.14)` border and generous pill/card border-radius (`9999px` for pills, `24px` for sheets).

---

## 3. Core Screens & Functional Requirements

### 3.1 Screen 0: Initial Entry Splash Screen (`splash`)
- **Visuals:** Frosted light slate-blue translucent screen (`#E8EEF2`) with animated vertical light streaks and curved wave lines over the preloading Front Desk media.
- **Top Left:** `MENU` text button.
- **Top Right:** Frosted phone pill (`tel:` link, e.g., clinic phone number).
- **Center:** Clinic Brand Wordmark in tracked uppercase + short subtitle (e.g., *"Everyday Dentistry"* or *"Complex Cases"* / specialty tags).
- **Bottom Center:** `ENTER` pill button. Clicking `ENTER` (or optional smooth auto-transition after user gesture/timer) dismisses the splash veil, transitions to `"Opening the suite…"` briefly if media is buffering, and reveals the **Front Desk**.
- **Footer Security Strip:** `PROTECTED /// SECURED /// MONITORED — [AGENCY / BRAND CREDITS]` (configurable in `clinic.config.ts`).

### 3.2 Screen 1: Front Desk Landing View (`front-desk`)
Full-viewport (`100dvh`) non-scrolling reception stage composed of five spatial zones:

1. **Background Media & Canvas Stack:**
   - Primary video layer (`#clip` — spoken hostess/reception clip, unmuted when user enters via gesture).
   - Dual looping ambient idle videos (`#idle-a`, `#idle-b`, muted, seamless crossfade loop).
   - Still fallback poster image (`#still`) for instant first paint and reduced-motion/low-bandwidth environments.
   - `#gl` WebGL/Canvas subtle atmospheric layer.
   - `#flight` full-viewport overlay canvas rendering the **animated golden/amber particle comet trail** orbiting the border of Front Desk action buttons.
2. **Top Chrome Bar:**
   - **Left:** White clinic logo mark + `MENU` button.
   - **Center:** Frosted weather widget pill displaying weather icon, temperature, city & condition (e.g., `28° Mumbai Clear`), and an edit-location pencil button (`✎`) allowing the visitor to change city or toggle unit.
   - **Right:** Frosted phone pill (`tel:` link) with **4 circular frosted social icon buttons** directly below it: Instagram, LinkedIn, Facebook, WhatsApp.
3. **Hero Typography Layer:**
   - **Left:** Thin serif `h1` (*"A Healthier / Brighter You"*), short hairline divider, uppercase subtitle (*"MODERN DENTISTRY / HUMAN CONNECTION"*).
   - **Right:** Vertically stacked uppercase typographic blocks (`PREVENT / RESTORE / ENHANCE / CONFIDENCE` and `MODERN / DENTISTRY / A BRIGHTER / TOMORROW`).
4. **Ratings Bar (Left Edge):**
   - Three stacked dark frosted-glass pills linked to external review profiles, each showing platform name, 5 gold stars, score, and review count (e.g., Google `5.0`, Birdeye/Practo `4.9 (154)`, WebMD/Justdial `5.0 (1)` — fully configurable).
5. **Tanya Concierge Dock (Bottom Center) & Baseline Footer:**
   - **Live Caption Banner:** Spoken-style subtitle line appearing directly above the dock whenever Tanya responds or a user clicks an action.
   - **2x2 Action Button Grid:** Four frosted pill buttons with left circular icon and right arrow (`→`):
     1. `Start your visit` → opens Booking Sheet (`#onboard`)
     2. `Show me around` → launches Virtual Walkthrough (`#tour` / `#walk`) or Rooms Gallery (`#gallery`)
     3. `Speak with a doctor` → opens Doctor Profile Sheet (`#doctor`)
     4. `Explore` → opens Procedure Pricing Sheet (`#explore`)
   - **Tele-Mode Row:** Three compact pill triggers:
     - `TELECHAT`: Displays Tanya caption (`"I'm listening."`) and focuses the text input bar.
     - `TELECALL`: Direct `tel:` link to the clinic front desk.
     - `TELEVISIT`: Displays Tanya caption (*"A remote visit works. I'll take a few details, and the clinic will confirm."*) and opens `#onboard` with the `TeleVisit` reason chip pre-selected.
   - **Conversational Input Bar:** Microphone button (`Let Tanya hear you` — Web Speech API / voice input), text input (`placeholder="Ask Tanya anything..."`), and circular white submit arrow button (`↗`). Submitting a query displays a contextual concierge reply from Tanya (local knowledge-base matcher + optional LLM API hook) and suggests the matching sheet/action.
   - **Bottom Chrome:**
     - Left quote: *“Great dentistry begins with a conversation.”* — `TANYA`
     - Right tagline: *`Smile Different`*
     - Baseline strip: `[CITY, REGION]` · `TECHNOLOGY MEETS COMPASSION / BEAUTY / HEALTH / CONFIDENCE / FOR LIFE` · `[DOMAIN / CLINIC NAME]`

### 3.3 Overlay 1: Full-Screen Menu (`menu`)
- **Layout:** Full-screen dark frosted overlay (`z-index` strictly above Front Desk chrome and walkthrough layers).
- **Header:** Clinic name on top left, `CLOSE` pill button on top right.
- **Navigation Grid (3 Columns of chevron pill buttons):**
  - **VISIT:** `Start your visit`, `Show me around`, `Speak with a doctor`, `Explore`, `The rooms`
  - **CARE:** `The day`, `The work`, `Cases`, `Notes`, `Rooms`, `House`
  - **TANYA:** `TeleChat`, `TeleCall`, `TeleVisit`, `Ask Tanya`
- **Footer:** Security / credits strip.

### 3.4 Overlay 2: Booking / "Your Visit" Sheet (`#onboard`)
- **Trigger:** `Start your visit`, Menu → `Start your visit`, or `TeleVisit`.
- **Tanya Caption:** *"Wonderful. I'll take a few details so we can set up your visit."* (or TeleVisit variant).
- **Form Card (Centered dark frosted sheet):**
  - **2x2 Input Grid:**
    - `NAME` (text, required)
    - `PHONE` (tel, required)
    - `EMAIL` (email, optional/validated)
    - `PREFERRED TIME` (text, placeholder `"Morning or afternoon"`)
  - **Reason Chip Selector (3-column pill grid, single-select, `Consultation` default):**
    - `Consultation`, `Dental implants`, `Smile makeover`, `Checkup`, `Something's wrong`, `TeleVisit`, `Other`
  - **Primary CTA:** `Request appointment` (validates fields, shows instant confirmation state with summary + optional webhook/WhatsApp dispatch).
  - **Secondary Link:** `OR BOOK AT [CLINIC-DOMAIN]` (configurable external booking URL).
  - **Dismissal:** `BACK` pill button centered directly beneath the card.

### 3.5 Overlay 3: Doctor Profile Sheet (`#doctor`)
- **Trigger:** `Speak with a doctor` or Menu / Care Flow toggle (`The doctor`).
- **Tanya Caption:** *"Private clients meet the doctor in Onyx. I can show you the way."*
- **Scrollable Frosted Sheet Content:**
  - Soft blush/pink pill badge: Specialty (e.g., `PERIODONTICS & IMPLANT SURGERY`).
  - Serif display heading: Doctor Name & Credentials (e.g., `Dr. [Name], MDS / BDS`).
  - Italic serif motto: *“The chair does not change for a famous name.”* (configurable).
  - Editorial biography paragraph (philosophy, in-house lab / precision approach).
  - **Chronological Career Timeline:** Year-by-year education, fellowships, teaching, and practice milestones.
  - **Verification Badges Row:** Pill badges (e.g., `RESEARCHED BY OUR CONCIERGE`, `VERIFIED`, `TOP RATED`, `BOARD CERTIFIED`, `CONCIERGE GEM`).
  - **Languages Row:** Dot-separated spoken languages (e.g., `ENGLISH · HINDI · MARATHI`).
  - **Ratings Across the Web:** Multi-platform star rating summary cards.
  - **Professional Associations & Disclaimers:** Educational/association references with explicit non-endorsement & non-guarantee clinical disclaimer.
  - **Footer Action Buttons:** `Care flow` (transitions to `#flow`) and `Learn more`.

### 3.6 Overlay 4: Care Flow Sheet (`#flow`)
- **Behavior:** Opening Care Flow smoothly fades out surrounding Front Desk chrome to eliminate visual clutter and centers a scrollable frosted sheet.
- **Header:** View toggle (`CARE` / `THE DOCTOR`) + serif tagline (*"The plan, in the order a visit actually uses it."*) + `BACK` / `CLOSE` control.
- **6 Horizontal Tabs:**
  1. **`THE DAY`:** 8 expandable accordion rows (`Start with the problem`, `Five steps`, `The day itself`, `Records`, `Comfort`, `Flying in` / outstation visits, `Three quiet days` / reserved complex-case days, `After hours`) + emergency disclaimer footer.
  2. **`THE WORK`:** Category filter pills (`ALL`, `JOINT`, `REBUILD`, `SMILE`, `TEETH`, `MOVE`) filtering clinical treatment cards/accordions (TMJ/TMD, Occlusion, Implants, Full-mouth rehab, Bone grafting, Digital lab/CBCT, Sedation, Periodontal care, Veneers, Crowns/Bridges, Root canals, Orthodontics) + cross-link note pointing to `Explore` for pricing ranges.
  3. **`CASES`:** Expandable clinical case story rows (title, presenting concern, sequenced clinical approach, outcome philosophy — 11 template slots).
  4. **`NOTES`:** Editorial field-note accordions (long-form 6–8 minute clinical essays on diagnosis, restraint, technology, and interdisciplinary care).
  5. **`ROOMS`:** 5 accordions describing the clinic environment, equipment purpose, lab handoff, and clinical team + full clinic street address footer.
  6. **`HOUSE`:** 4 accordions covering community/foundation initiatives, welcome-kit/home-care products, and desk privacy/non-payment disclaimer.

### 3.7 Overlay 5: Procedure Pricing Sheet (`#explore`)
- **Trigger:** `Explore` button on Front Desk or Menu → `Explore`.
- **Header:** `PRICING OF PROCEDURES` + subtitle (*"What similar care tends to cost in [City]. The visit writes the real figure."*).
- **Procedure List (12 Core Procedures):** Each row shows Procedure Name, Price Range (right-aligned), and 1–2 sentence clinical orientation note:
  1. Deep cleaning
  2. Gum treatment
  3. Periodontal surgery
  4. Gum graft
  5. Gum contouring
  6. Bone graft
  7. Single implant
  8. Implant denture
  9. All-on-X
  10. Crown
  11. Porcelain veneer
  12. Full-mouth care
- **Footer Disclaimer:** *"Orientation only. Not a fee schedule and not a promise of outcome. [City] ranges."*

### 3.8 Overlay 6: Virtual Clinic Tour & Rooms Gallery (`#tour` / `#gallery`)
- **`Show me around` (`#tour` / `#walk`):** Launches the immersive clinic walkthrough (`#walk-film` / `#walk-gl`). **Mandatory Graceful Fallback:** Unlike the reference site's dead-end error (`"THIS SCREEN CAN'T OPEN THE ROOMS."`) on non-WebGL/constrained devices, if WebGL or walk video is unavailable, automatically fall back to the interactive `#gallery` Rooms Viewer so the user never hits a broken screen.
- **`The rooms` (`#gallery`):** Full-screen dark slate/navy room viewer:
  - Top left: `MENU` button; Top right: `CLOSE` button.
  - Main viewport: Full-bleed high-resolution room visual (video loop, 360° panorama, or smooth Ken Burns photography) rendered via `#gallery-gl` or `<video>`/`<img>` fallback.
  - Bottom left: Uppercase room title + editorial serif caption (e.g., `WAITING AREA` — *"The chairs are just past the desk."*).
  - Bottom center: Horizontal pill switcher for all 5 rooms: `WAITING AREA`, `CORRIDOR`, `TREATMENT ROOM`, `THE LAB`, `SURGERY ROOM`. Clicking any tab switches the active room cleanly without dismissing the gallery.

---

## 4. Reference Bugs to Fix During Replication

During live inspection of `https://onyx.doctor/` at `1280x937`, three layout bugs were identified and MUST be prevented in our build:
1. **Bottom Chrome Collision:** On the Front Desk, Tanya's bottom-left quote (*"Great dentistry begins with a conversation."*) and right tagline (*"Smile Different"*) must use safe responsive flex/grid gutters so they never clip against the Tanya input dock or submit arrow button (`↗`).
2. **Modal vs. Background Ratings Overlap:** Opening `#onboard` (`Your visit`) or any frosted sheet must apply a full-viewport blurred scrim (`backdrop-filter: blur(20px)`, `rgba(8, 12, 18, 0.55)`) and fade Front Desk chrome (`opacity: 0; pointer-events: none`) — matching `#flow`'s behavior — so the Ratings bar and quotes never bleed through or overlap the form card.
3. **Menu Z-Index Collision:** The `Menu` overlay must sit on the highest application z-index layer (`z-50`) and hide/replace underlying `MENU` / `PHONE` / `CLOSE` headers when active so header pills never stack on top of each other.

---

## 5. Non-Functional Requirements

- **Performance:** First Contentful Paint `< 1.5s` via static poster image (`#still`) before lazy-loading background videos (`preload="metadata"`).
- **Responsiveness:** Full support for Desktop (`1440px`, `1280px`), Tablet (`768px`), and Mobile (`375px–430px` — critical for Indian dental patients browsing on smartphones).
- **Accessibility:** Keyboard navigation (`Escape` closes active overlay, `Tab` focus traps inside modals), `prefers-reduced-motion` pauses comet canvas and video motion, WCAG AA contrast on all frosted-glass cards.
- **Clinical Safety:** Built-in non-diagnostic, non-emergency, and orientation-only pricing disclaimers on all relevant views.
