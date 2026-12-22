export type LedMode = 'green' | 'blue' | 'red' | 'yellow';
export type HardwareFocus = 'kit' | 'tx' | 'rx' | 'case';
export type JoedMood = 'chill' | 'pointing' | 'savage' | 'hyped';

export interface MicSettings {
  lossless: boolean;
  float32: boolean;
  lowCut: boolean;
  noiseCancel: 'Off' | 'Basic' | 'Strong';
  voiceTone: 'Regular' | 'Rich' | 'Bright';
  adaptiveGain: 'Dynamic' | 'Automatic';
  channelMode: 'Mono' | 'Stereo' | 'Quad';
  txGain: number; // -12 to +12 dB
}

export const STARTING_PRESET: MicSettings = {
  lossless: true,
  float32: true,
  lowCut: true,
  noiseCancel: 'Basic',
  voiceTone: 'Regular',
  adaptiveGain: 'Dynamic',
  channelMode: 'Mono',
  txGain: 0,
};

export interface LedSpec {
  id: LedMode;
  label: string;
  pattern: 'solid' | 'blink';
  meaning: string;
  actionHint: string;
  joedMood: JoedMood;
  joedQuote: string;
}

export const LED_SPECS: LedSpec[] = [
  {
    id: 'green',
    label: 'Solid green',
    pattern: 'solid',
    meaning: 'Linked and ready',
    actionHint: 'Signal locked to Receiver. Clip it and hit record.',
    joedMood: 'chill',
    joedQuote: 'Solid green means you are good to roll. Stop overthinking and press record.',
  },
  {
    id: 'blue',
    label: 'Solid blue',
    pattern: 'solid',
    meaning: 'Bluetooth mode',
    actionHint: 'Direct to phone over Bluetooth. Convenient, lower bitrate than Receiver.',
    joedMood: 'savage',
    joedQuote: 'Bluetooth is for when you are lazy. Use the Receiver + adapter when quality matters.',
  },
  {
    id: 'red',
    label: 'Solid red',
    pattern: 'solid',
    meaning: 'Internal recording active',
    actionHint: 'WAV safety track is writing straight to TX internal storage.',
    joedMood: 'hyped',
    joedQuote: 'That red light is your secret weapon. Always run internal recording as a safety track.',
  },
  {
    id: 'yellow',
    label: 'Blinking yellow',
    pattern: 'blink',
    meaning: 'Noise cancellation on',
    actionHint: 'Double-press the side power button on the TX anytime to toggle.',
    joedMood: 'pointing',
    joedQuote: 'Double-press the power button to toggle Noise Cancellation. Basic indoors, Strong outdoors.',
  },
];

export interface PairingMethod {
  id: 'case' | 'manual';
  title: string;
  badge: string;
  summary: string;
  cameraFocus: HardwareFocus;
  steps: { id: string; text: string }[];
}

export const PAIRING_METHODS: PairingMethod[] = [
  {
    id: 'case',
    title: 'Method 1 — Magic case',
    badge: 'Recommended',
    summary: 'Zero menus. Close the lid, open it, and the TX and RX handshake automatically.',
    cameraFocus: 'case',
    steps: [
      { id: 'pair-case-1', text: 'Put the Transmitter(s) + Receiver into the charging case.' },
      { id: 'pair-case-2', text: 'Close the case lid completely.' },
      { id: 'pair-case-3', text: 'Open it again — they auto-link automatically.' },
    ],
  },
  {
    id: 'manual',
    title: 'Method 2 — Manual link',
    badge: 'Fallback',
    summary: 'Use when pairing a spare transmitter or if the case is left back in your bag.',
    cameraFocus: 'tx',
    steps: [
      { id: 'pair-man-1', text: 'Power on both Transmitter (TX) and Receiver (RX).' },
      { id: 'pair-man-2', text: 'On Receiver: Swipe down -> Device Linking -> Add TX.' },
      { id: 'pair-man-3', text: 'On Transmitter: Press and hold the side Linking Button for 2 seconds until LED blinks blue/green.' },
      { id: 'pair-man-4', text: 'Wait until the Transmitter LED turns solid green.' },
    ],
  },
];

export interface SettingReference {
  key: keyof MicSettings;
  name: string;
  whatItDoes: string;
  recommended: string;
  joedComment: string;
  joedMood: JoedMood;
}

export const ADVANCED_SETTINGS_REF: SettingReference[] = [
  {
    key: 'lossless',
    name: 'Lossless Audio',
    whatItDoes: 'Sends uncompressed 48kHz / 24-bit audio straight to the Receiver.',
    recommended: 'ON for best quality',
    joedComment: 'Turn this on. You are not streaming Minecraft.',
    joedMood: 'savage',
  },
  {
    key: 'float32',
    name: '32-bit Float (Internal)',
    whatItDoes: 'Records raw high-dynamic-range backup audio directly on the Transmitter.',
    recommended: 'ON if you want backup',
    joedComment: 'Your safety net. Clip-proof in post.',
    joedMood: 'hyped',
  },
  {
    key: 'lowCut',
    name: 'Low Cut',
    whatItDoes: 'Filters rumble and handling noise below ~100Hz.',
    recommended: 'ON most of the time',
    joedComment: 'Yes. Always. Unless you are recording a bass guitar.',
    joedMood: 'savage',
  },
  {
    key: 'noiseCancel',
    name: 'Noise Cancellation',
    whatItDoes: 'Two-stage ambient noise suppression (Basic or Strong).',
    recommended: 'Basic indoors, Strong outdoors',
    joedComment: 'Double-press the power button to toggle.',
    joedMood: 'pointing',
  },
  {
    key: 'voiceTone',
    name: 'Voice Tone',
    whatItDoes: 'Applies subtle EQ voicing: Regular, Rich, or Bright.',
    recommended: 'Start with Regular',
    joedComment: 'Rich = deeper. Bright = clearer. Test it.',
    joedMood: 'chill',
  },
  {
    key: 'adaptiveGain',
    name: 'Adaptive Gain',
    whatItDoes: 'Auto-levels volume using Dynamic (smooth) or Automatic (outdoor peaks) control.',
    recommended: 'Dynamic (indoor), Automatic (outdoor)',
    joedComment: 'Set it and forget it... or do not if you are a control freak.',
    joedMood: 'savage',
  },
  {
    key: 'channelMode',
    name: 'Channel Mode',
    whatItDoes: 'Routes audio as Mono, Stereo (split left/right), or Quad.',
    recommended: 'Mono (1 person), Stereo (2 people)',
    joedComment: 'Stereo is king for interviews.',
    joedMood: 'pointing',
  },
];

export interface UseCaseSubMode {
  id: string;
  label: string;
  tag: string;
  steps: { id: string; text: string }[];
}

export interface UseCaseRig {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  ledPreview: LedMode;
  cameraFocus: HardwareFocus;
  joedMood: JoedMood;
  joedQuote: string;
  highlightDial?: { label: string; value: string; note: string };
  subModes?: UseCaseSubMode[];
  steps?: { id: string; text: string }[];
  extraNote?: string;
}

export const USE_CASE_RIGS: UseCaseRig[] = [
  {
    id: 'phone',
    shortLabel: 'iPhone / Android',
    title: 'iPhone or Android',
    subtitle: 'Typical recording, native camera app, or vertical social clips.',
    ledPreview: 'green',
    cameraFocus: 'rx',
    joedMood: 'savage',
    joedQuote: 'Use the receiver + cable when you care about quality. Bluetooth is for when you are lazy.',
    subModes: [
      {
        id: 'adapter',
        label: 'Receiver + Adapter',
        tag: 'Highest quality',
        steps: [
          { id: 'phone-a-1', text: 'Insert the USB-C (or Lightning) adapter into the Receiver.' },
          { id: 'phone-a-2', text: 'Plug the Receiver straight into your phone.' },
          { id: 'phone-a-3', text: 'Clip the Transmitter high on your chest.' },
          { id: 'phone-a-4', text: 'Open your camera app — it should detect the mic automatically.' },
          { id: 'phone-a-5', text: 'Optional: Enable Lossless + Low Cut + 32-bit Float.' },
        ],
      },
      {
        id: 'bluetooth',
        label: 'Bluetooth Direct',
        tag: 'Quick & dirty',
        steps: [
          { id: 'phone-b-1', text: 'Power on the Transmitter (TX).' },
          { id: 'phone-b-2', text: 'Hold the Linking Button for 2 seconds (LED blinks blue/green).' },
          { id: 'phone-b-3', text: 'Open Phone Bluetooth settings and connect to "DJI Mic 3 TX".' },
          { id: 'phone-b-4', text: 'Confirm the LED turns solid blue — you are connected.' },
        ],
      },
    ],
  },
  {
    id: 'macbook',
    shortLabel: 'MacBook',
    title: 'MacBook (OBS, Studio, Calls)',
    subtitle: 'Clean USB-C digital audio straight into macOS without an audio interface.',
    ledPreview: 'green',
    cameraFocus: 'rx',
    joedMood: 'pointing',
    joedQuote: 'Set the input in both System Settings and the app. Apps love ignoring the system default.',
    steps: [
      { id: 'mac-1', text: 'Connect the Receiver to your Mac via USB-C cable (or adapter).' },
      { id: 'mac-2', text: 'Open System Settings -> Sound -> Input.' },
      { id: 'mac-3', text: 'Select the DJI device (usually appears as DJI MIC or similar).' },
      { id: 'mac-4', text: 'In Zoom / Meet / OBS: open Audio Settings -> Microphone and choose the DJI input.' },
      { id: 'mac-5', text: 'Enable Lossless Audio on the mic for cleanest digital capture.' },
    ],
  },
  {
    id: 'calls',
    shortLabel: 'Zoom / Meet / Teams',
    title: 'Zoom, Google Meet & Teams',
    subtitle: 'Same USB-C workflow as MacBook, tuned for noisy rooms and live monitoring.',
    ledPreview: 'yellow',
    cameraFocus: 'rx',
    joedMood: 'chill',
    joedQuote: 'Plug headphones straight into the Receiver when you want zero-latency proof you sound crisp.',
    steps: [
      { id: 'call-1', text: 'Prefer USB-C connection through the Receiver over Bluetooth.' },
      { id: 'call-2', text: 'Select the DJI Mic input inside the meeting app audio settings.' },
      { id: 'call-3', text: 'Turn on Noise Cancellation (Basic) if the room has AC or street hum.' },
      { id: 'call-4', text: 'Monitor with headphones plugged into the Receiver if possible.' },
    ],
  },
  {
    id: 'sony-zve10',
    shortLabel: 'Sony ZV-E10',
    title: 'Sony ZV-E10 & Sony Cameras',
    subtitle: 'Bypass noisy camera preamps so the Mic 3 does the clean gain work.',
    ledPreview: 'green',
    cameraFocus: 'rx',
    joedMood: 'savage',
    joedQuote: 'Set the camera to 1. Then fine-tune gain on the Mic 3 if needed. Do not let the camera cook the audio.',
    highlightDial: {
      label: 'ZV-E10 Audio Rec Level',
      value: '1',
      note: 'DJI recommended baseline — keeps the Sony preamp noise floor down.',
    },
    steps: [
      { id: 'sony-1', text: 'Mount Receiver on the camera hot shoe (or place it nearby).' },
      { id: 'sony-2', text: 'Connect the included 3.5mm TRS cable from Receiver OUT to camera MIC IN.' },
      { id: 'sony-3', text: 'On ZV-E10: Set Audio Recording Level to 1 (DJI recommended).' },
      { id: 'sony-4', text: 'Turn OFF camera Wind Noise Reduction and Auto Gain if available.' },
      { id: 'sony-5', text: 'On Mic 3: Enable Lossless (if digital path), Low Cut, and Stereo if using 2 TX.' },
      { id: 'sony-6', text: 'Optional: Enable Auto On/Off With Camera on the Receiver.' },
    ],
  },
  {
    id: 'standalone',
    shortLabel: 'Standalone 32-bit',
    title: 'Standalone / Internal Recording',
    subtitle: 'No camera or phone needed. Built for backups, voiceovers, or wireless dropouts.',
    ledPreview: 'red',
    cameraFocus: 'tx',
    joedMood: 'hyped',
    joedQuote: 'This is the secret weapon. Always run internal recording as a safety track.',
    steps: [
      { id: 'solo-1', text: 'Enable 32-bit Float internal recording first for maximum post flexibility.' },
      { id: 'solo-2', text: 'Power on the Transmitter (TX) only.' },
      { id: 'solo-3', text: 'Short-press the Power Button -> Solid Red LED lights up (recording starts).' },
      { id: 'solo-4', text: 'Short-press the Power Button again to stop recording.' },
      { id: 'solo-5', text: 'Transfer files: Place TX in charging case -> Connect case to computer via USB-C -> Pull WAV files like a drive.' },
    ],
    extraNote: '32-bit Float lets you rescue loud shouts or whispered lines in DaVinci Resolve or Premiere without clipping.',
  },
];

export const STARTING_PRESET_ROWS = [
  { step: '01', label: 'Lossless Audio', value: 'ON' },
  { step: '02', label: 'Low Cut', value: 'ON' },
  { step: '03', label: 'Noise Cancellation', value: 'Basic (Strong only when needed)' },
  { step: '04', label: 'Voice Tone', value: 'Regular' },
  { step: '05', label: 'Adaptive Gain', value: 'Dynamic (or Automatic outdoors)' },
  { step: '06', label: 'TX Gain', value: '0 dB (adjust while speaking)' },
  { step: '07', label: '32-bit Float Internal', value: 'ON' },
  { step: '08', label: 'Channel Mode', value: 'Mono or Stereo as needed' },
];

export const UNFAIR_ADVANTAGE_TIPS = [
  {
    id: '01',
    title: 'Always run internal recording as a backup',
    detail: 'Even when wireless looks spotless, a 32-bit Float track on the TX saves the shoot if RF drops.',
  },
  {
    id: '02',
    title: 'Clip the windscreen outdoors',
    detail: 'A deadcat windscreen stops wind blasts at the capsule — way cleaner than aggressive DSP.',
  },
  {
    id: '03',
    title: 'Clip TX high on the chest with breathing room',
    detail: 'Leave clear air around the top capsule so collars and jacket zippers never rub the mic.',
  },
  {
    id: '04',
    title: 'Update firmware via the DJI Mimo app',
    detail: 'Do it the night before a shoot, never 5 minutes before a client sits down.',
  },
  {
    id: '05',
    title: 'Use Stereo mode for two-person shoots',
    detail: 'Each speaker lands on an independent channel so you can balance levels separately in post.',
  },
  {
    id: '06',
    title: 'Watch the Receiver meters — avoid red',
    detail: 'Aim for steady healthy green/amber peaks on the OLED screen; pull TX gain down if bars touch red.',
  },
];

export const JOED_RANDOM_QUIPS: { mood: JoedMood; text: string }[] = [
  { mood: 'chill', text: 'They usually come pre-paired. If the light is green, you are good. If not, drop them in the case like magic.' },
  { mood: 'savage', text: 'Turn Lossless Audio on. You are not streaming Minecraft.' },
  { mood: 'hyped', text: '32-bit Float internal recording is your safety net. Clip-proof in post.' },
  { mood: 'pointing', text: 'Swipe down on the Receiver screen to jump into Receiver Settings or Transmitter Settings.' },
  { mood: 'savage', text: 'Set your Sony ZV-E10 Recording Level to 1. Do not let the camera cook the audio.' },
  { mood: 'chill', text: 'Clip TX high on your chest with space around the capsule. Your collar is not a pop filter.' },
];

export function formatPresetClipboardText(settings: MicSettings): string {
  return [
    'DJI Mic 3 — Joed Field Preset',
    '-----------------------------',
    `1. Lossless Audio: ${settings.lossless ? 'ON (48kHz/24-bit)' : 'OFF'}`,
    `2. Low Cut (~100Hz): ${settings.lowCut ? 'ON' : 'OFF'}`,
    `3. Noise Cancellation: ${settings.noiseCancel}`,
    `4. Voice Tone: ${settings.voiceTone}`,
    `5. Adaptive Gain: ${settings.adaptiveGain}`,
    `6. TX Gain: ${settings.txGain > 0 ? `+${settings.txGain}` : settings.txGain} dB`,
    `7. 32-bit Float Internal: ${settings.float32 ? 'ON' : 'OFF'}`,
    `8. Channel Mode: ${settings.channelMode}`,
    '',
    'Sony ZV-E10 quick reminder: Camera Rec Level = 1, Wind Noise OFF, Auto Gain OFF.',
  ].join('\n');
}
