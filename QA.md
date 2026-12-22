# QA Verification Checklist — DJI Mic 3 Ultimate Idiot-Proof Cheatsheet

- [x] **Model Gate**: Drafted on Gemini Neon (High); external visual critique executed on independent `pro` critic (`CRITIQUE.md`).
- [x] **Brief & Art Direction**: `DESIGN-BRIEF.md`, `ART-DIRECTION.md`, `.agents/product-marketing.md`, and `AGENTS.md` written with zero placeholders.
- [x] **Hallmark Floor Gate**: Zero literal colors or font-families past `src/styles/tokens.css`, zero `transition: all`, zero `width`/`height`/`top`/`left` transitions, `overflow-x: clip`, instant `:focus-visible`, `prefers-reduced-motion` honored, zero eyebrows/tracked capitals, zero middle-dot meta strings, zero card-in-card, zero purple-blue gradients.
- [x] **Desktop Hero (`1280×800` & `1440×900`)**: Headline, single-sentence promise, primary/secondary CTAs, 3-column telemetry strip, and interactive 3D DJI Mic 3 hardware stage all visible above the fold without scrolling.
- [x] **Mobile (`390×844`)**: Zero horizontal overflow (`375px <= 390px`), 3D rig visible above the fold, single-row horizontal scroll controls, stacked accordion recommendations, CSS scroll-driven tablist fade mask, and collapsed default Joed avatar dock.
- [x] **All 4 Joed Avatar Portraits**: Generated via Nano Banana with zero text/artifacts, resized to `320×320` (~21 KB each), verified HTTP 200 `image/jpeg` in browser network log.
- [x] **Interactive Flows Verified**: LED decoder syncs 3D TX LED + Joed reactions; Receiver Settings Console updates 3D OLED screen live; One-Click Starting Preset, Copy Cheat Card, Print Pocket Card (`@media print`), persistent `localStorage` rig checklists, and `?rig=<id>` deep links verified.
- [x] **Build & Runtime**: `tsc -b && vite build` succeeds cleanly with zero TypeScript errors and zero browser console errors.
