# Art Direction — DJI Mic 3 Field Studio

## Concept-to-Form Sentence
> This scene shows **an interactive procedural 3D DJI Mic 3 kit (Transmitter TX, Receiver RX with live OLED screen, and Charging Case)**, moving like **precision studio hardware on a damped turntable with live LED indicators and subtle acoustic level metering**, because **creators learning the Mic 3 need to see where the side linking button, power button, windscreen capsule, and color-coded status LED physically sit while toggling real settings**.

## Typography
- **Display face:** `Space Grotesk` (geometric industrial warmth, crisp at large display sizes, tight headline tracking)
- **Body face:** `Plus Jakarta Sans` (clean humanist legibility on dark obsidian surfaces)
- **Telemetry / Control face:** `JetBrains Mono` (tabular numerals for dB, kHz, step indices, and OLED readouts — sentence case or lowercase, untracked)

## Palette (≤3 Core Accents + Ink + Paper, plus functional hardware LED signals)
- **Paper (Ground):** `--bg-canvas: #0b0d11` (studio obsidian)
- **Surface 1:** `--bg-surface: #12161d` (matte anodized aluminum)
- **Surface 2:** `--bg-elevated: #181e27` (machined control deck)
- **Ink primary:** `--ink-primary: #f3f5f8`
- **Ink secondary:** `--ink-secondary: #a4afbe`
- **Ink muted:** `--ink-muted: #727f91`
- **Primary accent (Studio Amber):** `--accent-amber: #f59e0b` (primary actions, active tab underline, key callouts)
- **Hardware LED tokens (functional only, matching real DJI Mic 3 LED states):**
  - `--led-green: #10b981` (linked & ready)
  - `--led-blue: #3b82f6` (Bluetooth mode)
  - `--led-red: #ef4444` (internal recording / clip warning)
  - `--led-yellow: #eab308` (noise cancellation active)

## Signature Move
**Live Hardware-Synced Cheatsheet:** Clicking any LED color in Pairing, toggling any setting in the Settings Console, or pressing **Load Joed's Starting Preset** physically updates the 3D DJI Mic 3's Transmitter LED color, Receiver OLED display readouts, and triggers Joed's contextual avatar expression + deadpan commentary.

## Motion Motif
- Mechanical studio precision: crisp, damped easing (`cubic-bezier(0.22, 1, 0.36, 1)`), subtle turntable drift in 3D when motion is enabled, native CSS `animation-timeline: scroll()` progress hairline at viewport top.
- Zero "every block fades up on scroll" slop. Static layout sections stay anchored and fast to scan.
- Full `@media (prefers-reduced-motion: no-preference)` opt-in + visible Pause 3D Motion control.
