# External Design Critique Log

**Critique Model:** Independent `pro` critic (different model from generator)
**Pass 1 Date:** 2026-12-22

## Pass 1 Scores (Before Polish)
`Scores: hierarchy 6 · typography 7 · composition 5 · colour 5 · specificity 8 · motion 6`

### Slop Hits Flagged
- Section number eyebrows (`01`, `03`) without a visible structural rail -> **Fixed:** Removed loose chapter index numbers from section headings.
- Card-in-card nesting on `ZV-E10 Audio Rec Level` box inside bordered playbook panel -> **Fixed:** Converted to borderless left-hairline typographic callout.
- Hero subhead ran 3 lines (29 words) -> **Fixed:** Tightened to a single crisp 14-word promise sentence.
- Straight quotes in step 06 read visually noisy -> **Fixed:** Rendered `Auto On/Off With Camera` cleanly in an inline `<code>` chip.

### Worst 3 Defects & Fixes Applied
1. **Floating Joed dock collided with primary content on desktop and mobile, and duplicated inline rig field notes.**
   - *Fix:* Defaulted Joed dock to collapsed (avatar trigger only) on first load; suppressed auto-pop when switching rig tabs that already show Joed's inline field note; formatted mobile open state as a clean compact bottom sheet.
2. **Black-on-black 3D hardware silhouette loss + mobile fold starvation (2+1 orphan telemetry row & multi-row wrapped controls).**
   - *Fix:* Lifted 3D stage studio backdrop gradient, raised anodized dark-titanium hardware material albedo and brushed metallic bevels, added high-contrast cool-neutral rim + warm top key studio softboxes; switched mobile telemetry to a compact 3-column single row and turned 3D vantage/LED rows into single-row horizontal scrollers; added coarse-pointer touch hint copy.
3. **Low-contrast muted/checked text, cramped mobile accordion wrapping, hard-clipped mobile tabs, and white browser scrollbar.**
   - *Fix:* Added `color-scheme: dark` on `:root`; raised muted/checked ink contrast above WCAG AA (>=4.5:1); stacked mobile accordion recommendations cleanly in proportional sans under each label; added CSS scroll-driven edge-fade mask (`@property --fade-start/--fade-end`) + active-tab `scrollIntoView` on the rig tablist.

### Kept
- Live 3D Receiver OLED closeup paired with verified hardware settings (`48kHz / 24-bit`, `32-bit Float`, `Rec Level 1`, `Sony ZV-E10` wiring, and Joed's blunt field notes).
