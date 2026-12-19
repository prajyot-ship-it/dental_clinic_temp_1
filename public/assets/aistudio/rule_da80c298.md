---
trigger: always_on
description: Core architectural, visual, and behavioral rules for building the Onyx Dental Front Desk white-label template in Google Antigravity IDE.
---

# Antigravity Workspace Rules — Onyx Dental Front Desk

> **Placement Guide for Google Antigravity IDE:**
> - Place this file at `.agents/rules/rule.md` (auto-discovered by Antigravity when YAML frontmatter `trigger: always_on` is present), **OR** rename/copy it to `AGENTS.md` / `GEMINI.md` in your workspace root.
> - Keep `prd.md`, `structure.md`, and `additional_features.md` in `docs/` (or workspace root) so you can reference them in Antigravity prompts via `@prd.md`, `@structure.md`, and `@additional_features.md`.

---

## 1. Mandatory Agent Workflow (Plan → Act → Verify)

1. **Plan First:** Before modifying or creating more than 2 files, read `prd.md` and `structure.md` and write a concise implementation plan listing exact file paths and state transitions.
2. **Phase Isolation (Strict):**
   - **Phase 1 (Core Replication):** Build ONLY what is specified in `prd.md` and `structure.md` to achieve 1:1 visual and functional parity with `https://onyx.doctor/`.
   - **Phase 2 (Additional Features):** Do NOT implement items from `additional_features.md` unless the user explicitly asks to enable a specific feature from that file.
3. **Verify Before Claiming Done:** After every meaningful UI or logic change, run:
   - `npm run typecheck` (or `tsc --noEmit`)
   - `npm run build`
   - Visually inspect desktop (`1280x937`) and mobile (`390x844`) viewports in the preview browser to confirm zero overlapping pills, zero z-index collisions, and working modal transitions.

---

## 2. Tech Stack & Code Standards

- **Framework:** React 19 + TypeScript (strict mode) + Vite (or Next.js App Router if SSR/SEO is explicitly requested in Phase 2). Default to **Vite + React + TypeScript** for instant static deployment on Vercel/Netlify/Cloudflare Pages.
- **Styling:** Tailwind CSS v4 + CSS custom properties (`src/styles/tokens.css`) for exact glassmorphism blur, saturation, and typography tokens.
- **Animation:** Framer Motion (`motion/react`) for smooth opacity/blur view transitions and accordion reveals, plus native HTML5 `<canvas>` (`requestAnimationFrame`) for the `#flight` golden particle comet border trail.
- **Icons:** `lucide-react` for crisp hairline UI icons (phone, mic, arrow, pencil, menu, close, social icons).
- **Validation:** `zod` for booking form (`#onboard`) and `clinic.config.ts` schema validation.
- **TypeScript Rules:**
  - Never use `any` or `@ts-ignore`.
  - All clinic data structures must be strictly typed in `src/types/clinic.ts`.
  - Keep components small, single-responsibility, and under 250 lines.

---

## 3. White-Label & Zero-Hardcoding Invariant (CRITICAL)

This codebase is a **reusable agency template** for pitching multiple Indian dental clinics.
- **NEVER hardcode** a clinic name, doctor name, phone number, address, city, review score, social URL, procedure price, or language list inside JSX components.
- **ALL** clinic-specific text, media paths, badges, procedures, cases, notes, and room captions MUST come from `src/config/clinic.config.ts`.
- Changing `src/config/clinic.config.ts` + swapping media files in `public/assets/` must completely rebrand the entire site for a new dental clinic with zero component edits.

---

## 4. Visual Fidelity Invariants (Matching `onyx.doctor`)

1. **Typography Lock:**
   - Always load Google Fonts **`Cormorant Garamond`** (weights `300`, `400`, `500`, normal & italic) and **`Outfit`** (weights `300`, `400`, `500`, `600`).
   - Display headlines, quotes, doctor name, motto, and room captions MUST use `Cormorant Garamond` (`font-serif`).
   - UI controls, uppercase tracked labels, tabs, forms, and pricing rows MUST use `Outfit` (`font-sans`).
2. **Glassmorphism Lock:**
   - Never replace frosted glass pills with solid opaque buttons.
   - Maintain exact translucent surfaces (`rgba(255,255,255,0.07)` to `0.12` on light/video stage; `rgba(14,19,28,0.72)` on dark sheets) with `backdrop-filter: blur(24px–32px)` and hairline `1px` translucent white borders.
3. **Zero-Scroll Stage Lock:**
   - The root Front Desk container (`#front-desk`) MUST stay locked to `100dvh` with `overflow: hidden` on desktop.
   - Only internal modal sheets (`#doctor`, `#flow`, `#explore`, `#onboard`) may scroll vertically inside their frosted card containers.
4. **Comet Border Trail (`#flight`):**
   - Render the animated golden/amber particle spark orbiting the active/hovered Front Desk 2x2 action pill button on a `pointer-events: none` canvas layer.
   - Respect `window.matchMedia('(prefers-reduced-motion: reduce)')` by pausing the animation loop cleanly.

---

## 5. Layout & Z-Index Contract (Preventing Reference Bugs)

Strictly enforce this z-index layering stack in `src/styles/tokens.css` so overlays NEVER collide:

| Layer | Z-Index | Element |
| :--- | :--- | :--- |
| Background Media | `0` | `#still`, `#idle-a`, `#idle-b`, `#clip`, `#gl` |
| Ambient Vignette | `10` | Subtle readability gradient scrim |
| Front Desk Chrome | `20` | Top bar, Hero typography, Ratings bar, Tanya dock, Footer |
| Comet Trail Canvas | `25` | `#flight` (`pointer-events: none`) |
| Active Overlay Scrim | `30` | Full-viewport blur backdrop when any sheet is open |
| Overlay Sheets & Gallery | `40` | `#onboard`, `#doctor`, `#flow`, `#explore`, `#gallery`, `#tour` |
| Entry Splash Veil | `45` | Initial `#E8EEF2` frosted splash screen |
| Global Menu Overlay | `50` | Full-screen `Menu` overlay (always topmost) |

- **Chrome Fade Rule:** Whenever any overlay in Layer `40` (`#onboard`, `#doctor`, `#flow`, `#explore`) is open, fade Layer `20` (`Front Desk Chrome`) to `opacity: 0` and `pointer-events: none` so Ratings pills and Tanya's quote NEVER bleed behind or overlap form cards.
- **Safe Gutter Rule:** On desktop (`>= 1024px`), reserve explicit horizontal space between the bottom-left Tanya quote, centered Tanya input dock, and bottom-right tagline (`Smile Different`) using a 3-column CSS grid (`1fr auto 1fr`) rather than absolute positioning that causes clipping.

---

## 6. Media & WebGL Fallback Rules

- **Never show a broken screen:** Never display an error like `"THIS SCREEN CAN'T OPEN THE ROOMS."` If WebGL context creation fails or a video asset is missing/unplayable, silently fall back to the high-resolution image viewer (`<img>` with smooth CSS Ken Burns pan/zoom).
- **Autoplay Policy Compliance:** Ambient idle videos (`#idle-a`, `#idle-b`, `#room`) MUST include `muted playsInline loop autoPlay`. Unmuted spoken clips (`#clip`) may only play audio after a direct user gesture (such as clicking `ENTER` or a Tanya action button).
- **Performance:** All background videos must specify a `poster` attribute pointing to a compressed `.webp`/`.jpg` still image.

---

## 7. Security, Privacy & Clinical Compliance Rules

- **No Secrets in Client Code:** Never hardcode API keys (weather, LLM, webhook, WhatsApp tokens) in source files. Use `import.meta.env.VITE_*` and provide a `.env.example`.
- **No Payment Collection in Chat:** Tanya's TeleChat must explicitly warn users never to share payment/card/UPI PIN details in chat, matching the reference site's safety posture.
- **Mandatory Disclaimers:** Preserve the non-diagnostic, emergency, and pricing-orientation disclaimers on `Care Flow`, `Procedure Pricing`, and `Doctor Profile` views.
- **Sanitize Inputs:** Validate all booking form inputs with `zod` before submission.
