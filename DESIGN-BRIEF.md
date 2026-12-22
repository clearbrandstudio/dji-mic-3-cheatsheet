# Design Brief — DJI Mic 3 Ultimate Idiot-Proof Cheatsheet

**Generating Model:** Gemini Neon (High) — Antigravity

1. **Offer** — A free, interactive 3D hardware cheatsheet and pre-shoot checklist for DJI Mic 3 owners who want clean, clip-proof audio on iPhone, Android, MacBook, Zoom/Meet, Sony ZV-E10, or standalone 32-bit float recording in under 2 minutes.
2. **Proof** — Grounded strictly in verified field settings from Joed's cheatsheet: 48kHz/24-bit uncompressed Lossless Audio, 32-bit Float internal backup recording, ~100Hz Low Cut filter, Sony ZV-E10 Recording Level set to `1`, 2-second side-button manual link, and 0 dB baseline TX gain.
3. **Call to action** — Two concrete on-page utility actions: **Pick your rig** (jumps to the interactive rig playbooks with persistent checklists) and **Load starting preset** (configures the live Receiver OLED simulator + enables one-click Copy / Print pocket card).
4. **Assets** — Procedural 3D DJI Mic 3 hardware kit (Transmitter TX with functional LED & buttons, Receiver RX with live CanvasTexture OLED display, Magnetic Charging Case) rendered in Three.js / React Three Fiber; 4 custom Nano Banana illustrated portraits of Joed (`public/avatars/joed-{chill,pointing,savage,hyped}.png`); custom inline SVG hardware & UI icons inheriting `currentColor`.
5. **Reference (Three Stolen Mechanisms)** —
   - **Teenage Engineering (`teenage.engineering`)**: Hairline 1px industrial rules, matte obsidian panels, and tabular monospace telemetry labels that mirror tactile physical audio hardware.
   - **Linear (`linear.app`)**: Interactive live-preview workbench where toggling a setting updates the hardware readout immediately in place instead of burying users in static tables.
   - **Apple Product Pages (`apple.com`)**: Strict above-the-fold composition at `1280×800` — single-line display headline, one promise sentence, two crisp actions, and one unmistakable 3D hero object with generous breathing room.
6. **Constraints** — Personal world only (zero employer references). Dark cinematic studio theme (`#0B0D11` obsidian ground, matte graphite elevated panels, warm broadcast-amber primary accent, functional hardware LED green/blue/red/yellow accents). Strictly obeys Hallmark Floor (tokens only in CSS, zero eyebrows/tracked uppercase, zero middle-dots, zero card-in-card, zero purple-blue gradients, `:focus-visible`, `prefers-reduced-motion`, `overflow-x: clip`). Unofficial field guide disclaimer (no official DJI logos).
