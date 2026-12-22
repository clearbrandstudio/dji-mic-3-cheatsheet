import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ADVANCED_SETTINGS_REF,
  formatPresetClipboardText,
  type HardwareFocus,
  JOED_RANDOM_QUIPS,
  type JoedMood,
  LED_SPECS,
  type LedMode,
  type MicSettings,
  PAIRING_METHODS,
  STARTING_PRESET,
  STARTING_PRESET_ROWS,
  UNFAIR_ADVANTAGE_TIPS,
  USE_CASE_RIGS,
} from './data/cheatsheet';
import { Mic3Stage } from './components/Mic3Stage';
import { JoedDock } from './components/JoedDock';
import {
  IconCheck,
  IconChevron,
  IconCopy,
  IconMic,
  IconPause,
  IconPlay,
  IconPrint,
  IconRotate,
  IconSliders,
} from './components/Icons';

const CHECKLIST_STORAGE_KEY = 'dji-mic3-checklist-v1';
const SETTINGS_STORAGE_KEY = 'dji-mic3-settings-v1';

function loadCheckedMap(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadSettings(): MicSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return STARTING_PRESET;
    return { ...STARTING_PRESET, ...JSON.parse(raw) };
  } catch {
    return STARTING_PRESET;
  }
}

export default function App() {
  const [ledMode, setLedMode] = useState<LedMode>('green');
  const [focus, setFocus] = useState<HardwareFocus>('kit');
  const [settings, setSettings] = useState<MicSettings>(loadSettings);
  const [pairingMethod, setPairingMethod] = useState<'case' | 'manual'>('case');
  const [activeRigId, setActiveRigId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search);
    const rigParam = params.get('rig');
    if (rigParam && USE_CASE_RIGS.some((r) => r.id === rigParam)) return rigParam;
    return USE_CASE_RIGS[0].id;
  });
  const [phoneSubMode, setPhoneSubMode] = useState<'adapter' | 'bluetooth'>('adapter');
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(loadCheckedMap);
  const [motionPaused, setMotionPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [copiedPreset, setCopiedPreset] = useState(false);
  const [allExpanded, setAllExpanded] = useState(false);
  const [quipIndex, setQuipIndex] = useState(0);
  const [joedOpen, setJoedOpen] = useState(false);
  const [joedState, setJoedState] = useState<{ mood: JoedMood; message: string }>({
    mood: 'chill',
    message:
      'They usually come pre-paired. If the light is green, you are good. If not, put them in the case like magic.',
  });

  const notifyJoed = (mood: JoedMood, message: string, autoOpen = true) => {
    setJoedState({ mood, message });
    if (autoOpen) setJoedOpen(true);
  };

  const accordionRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Available Joed avatar portraits (resolved via BASE_URL so GitHub Pages subpaths work cleanly)
  const baseUrl = import.meta.env.BASE_URL;
  const [availableMoods, setAvailableMoods] = useState<Partial<Record<JoedMood, string>>>({
    chill: `${baseUrl}avatars/joed-chill.jpg`,
  });

  useEffect(() => {
    const candidates: [JoedMood, string][] = [
      ['savage', `${baseUrl}avatars/joed-savage.jpg`],
      ['pointing', `${baseUrl}avatars/joed-pointing.jpg`],
      ['hyped', `${baseUrl}avatars/joed-hyped.jpg`],
    ];
    candidates.forEach(([moodKey, url]) => {
      const img = new Image();
      img.onload = () => {
        setAvailableMoods((prev) => ({ ...prev, [moodKey]: url }));
      };
      img.src = url;
    });
  }, [baseUrl]);

  // Sync reduced-motion media query
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll progress JS fallback only when CSS scroll-driven animations are unsupported
  useEffect(() => {
    if (CSS.supports('animation-timeline', 'scroll()')) return;
    const bar = document.getElementById('scroll-progress-bar');
    if (!bar) return;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Persist checklist & settings
  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // ignore storage errors
    }
  }, [checkedMap]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage errors
    }
  }, [settings]);

  // Update URL query param cleanly when switching rigs (supports direct YouTube description deep links)
  // Does not pop open the floating bubble because Joed's field note is already shown inline in the rig panel.
  const selectRig = (rigId: string, scrollTab = true) => {
    setActiveRigId(rigId);
    const rigIdx = USE_CASE_RIGS.findIndex((r) => r.id === rigId);
    const rig = USE_CASE_RIGS[rigIdx];
    if (rig) {
      setLedMode(rig.ledPreview);
      setFocus(rig.cameraFocus);
      notifyJoed(rig.joedMood, rig.joedQuote, false);
    }
    if (scrollTab && rigIdx >= 0) {
      tabRefs.current[rigIdx]?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('rig', rigId);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  // Ensure deep-linked initial rig tab is scrolled into view on narrow screens
  useEffect(() => {
    const idx = USE_CASE_RIGS.findIndex((r) => r.id === activeRigId);
    if (idx > 0) {
      tabRefs.current[idx]?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }, []);

  // Handle browser Find-in-page beforematch event on hidden="until-found" tab panels
  useEffect(() => {
    const handler = (event: Event) => {
      const target = event.target as HTMLElement | null;
      const rigId = target?.getAttribute('data-rig-panel');
      if (rigId) setActiveRigId(rigId);
    };
    document.addEventListener('beforematch', handler);
    return () => document.removeEventListener('beforematch', handler);
  }, []);

  const currentPairing = useMemo(
    () => PAIRING_METHODS.find((m) => m.id === pairingMethod) ?? PAIRING_METHODS[0],
    [pairingMethod]
  );

  const activeRig = useMemo(
    () => USE_CASE_RIGS.find((r) => r.id === activeRigId) ?? USE_CASE_RIGS[0],
    [activeRigId]
  );

  const activeRigSteps = useMemo(() => {
    if (activeRig.subModes) {
      const sub = activeRig.subModes.find((s) => s.id === phoneSubMode) ?? activeRig.subModes[0];
      return sub.steps;
    }
    return activeRig.steps ?? [];
  }, [activeRig, phoneSubMode]);

  const totalChecked = useMemo(
    () => Object.values(checkedMap).filter(Boolean).length,
    [checkedMap]
  );

  const toggleStep = (stepId: string, stepListLength: number, listIds: string[]) => {
    setCheckedMap((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      const doneInList = listIds.filter((id) => next[id]).length;
      if (doneInList === stepListLength && !prev[stepId]) {
        notifyJoed(
          'hyped',
          'All steps ticked. Watch the Receiver bars, avoid red, and hit record.',
          true
        );
      }
      return next;
    });
  };

  const resetChecklist = (ids: string[]) => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
  };

  const updateSetting = <K extends keyof MicSettings>(
    key: K,
    value: MicSettings[K],
    joedMood: JoedMood,
    joedMsg: string
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setFocus('rx');
    if (key === 'float32' && value === true) setLedMode('red');
    if (key === 'noiseCancel' && value !== 'Off') setLedMode('yellow');
    if (key === 'noiseCancel' && value === 'Off') setLedMode('green');
    setJoedState({ mood: joedMood, message: joedMsg });
    setJoedOpen(true);
  };

  const applyStartingPreset = () => {
    setSettings(STARTING_PRESET);
    setLedMode('green');
    setFocus('rx');
    notifyJoed(
      'hyped',
      'Best quality starting preset loaded: 48kHz Lossless, Low Cut ON, Basic NC, Dynamic Gain, 0 dB, and 32-bit Float backup.',
      true
    );
  };

  const copyPreset = async () => {
    const text = formatPresetClipboardText(settings);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPreset(true);
      notifyJoed(
        'hyped',
        'Copied to clipboard. Drop it in your phone notes so you never second-guess gain before a shoot.',
        true
      );
      window.setTimeout(() => setCopiedPreset(false), 2400);
    } catch {
      notifyJoed(
        'pointing',
        'Clipboard blocked here — hit Print pocket card instead to save a clean PDF.',
        true
      );
    }
  };

  const toggleAllAccordion = () => {
    const container = accordionRef.current;
    if (!container) return;
    const next = !allExpanded;
    container.querySelectorAll<HTMLDetailsElement>('details').forEach((d) => {
      d.open = next;
    });
    setAllExpanded(next);
  };

  const handleTabKeyDown = (index: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    const count = USE_CASE_RIGS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const targetTab = tabRefs.current[nextIdx];
      targetTab?.focus();
      targetTab?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      selectRig(USE_CASE_RIGS[nextIdx].id);
    }
  };

  const cycleJoedTip = () => {
    const nextIdx = (quipIndex + 1) % JOED_RANDOM_QUIPS.length;
    setQuipIndex(nextIdx);
    const quip = JOED_RANDOM_QUIPS[nextIdx];
    notifyJoed(quip.mood, quip.text, true);
  };

  const activeRigDoneCount = activeRigSteps.filter((s) => checkedMap[s.id]).length;

  return (
    <>
      <div id="scroll-progress-bar" className="scroll-progress" aria-hidden="true" />

      <header className="site-header">
        <div className="container header-inner">
          <a href="#top" className="brand-mark">
            <IconMic className="brand-icon" />
            <span>DJI Mic 3 Field Cheatsheet</span>
          </a>

          <nav className="header-nav" aria-label="Cheatsheet sections">
            <a className="nav-link" href="#pairing">Pairing</a>
            <a className="nav-link" href="#settings">Settings</a>
            <a className="nav-link" href="#playbooks">Use cases</a>
            <a className="nav-link" href="#preset">Starting preset</a>
          </nav>

          <div className="readiness-chip" title="Steps checked across your guides">
            <span>Checked</span>
            <span className="readiness-count">{totalChecked}</span>
          </div>
        </div>
      </header>

      <main id="top">
        {/* HERO — Asymmetric hardware studio split, fits 1280x800 cleanly */}
        <section className="hero-section" aria-labelledby="hero-heading">
          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 id="hero-heading" className="hero-title">
                DJI Mic 3, minus the guesswork.
              </h1>
              <p className="hero-promise">
                Pair in 10 seconds, lock 32-bit float audio, and tick through your exact rig.
              </p>

              <div className="hero-actions">
                <a href="#playbooks" className="btn btn-primary">
                  Pick your rig
                </a>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    applyStartingPreset();
                    document.getElementById('settings')?.scrollIntoView({
                      behavior: reducedMotion ? 'auto' : 'smooth',
                    });
                  }}
                >
                  <IconSliders className="btn-icon" />
                  Load starting preset
                </button>
              </div>

              <div className="hero-telemetry-strip" aria-label="Core starting specs">
                <div className="telemetry-item">
                  <span className="telemetry-value">48kHz/24-bit</span>
                  <span className="telemetry-label">Lossless wireless</span>
                </div>
                <div className="telemetry-item">
                  <span className="telemetry-value">32-bit Float</span>
                  <span className="telemetry-label">Clip-proof TX backup</span>
                </div>
                <div className="telemetry-item">
                  <span className="telemetry-value">Rec Level 1</span>
                  <span className="telemetry-label">Sony ZV-E10 sweet spot</span>
                </div>
              </div>
            </div>

            <div className="stage-shell" aria-label="Interactive 3D DJI Mic 3 hardware rig">
              <div className="stage-toolbar">
                <div className="vantage-group" role="group" aria-label="Inspect hardware part">
                  {(
                    [
                      ['kit', 'Full kit'],
                      ['tx', 'Transmitter TX'],
                      ['rx', 'Receiver OLED'],
                      ['case', 'Magic case'],
                    ] as [HardwareFocus, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className="vantage-btn"
                      aria-pressed={focus === id}
                      onClick={() => {
                        setFocus(id);
                        if (id === 'case') {
                          notifyJoed(
                            'chill',
                            'Drop TX and RX in the case, close the lid, open it — auto-linked.',
                            true
                          );
                        } else if (id === 'tx') {
                          notifyJoed(
                            'pointing',
                            'Amber side button = Linking (hold 2s). Opposite side = Power (short press records internally).',
                            true
                          );
                        } else if (id === 'rx') {
                          notifyJoed(
                            'chill',
                            'Swipe down on the Receiver OLED to reach Receiver or Transmitter Settings.',
                            true
                          );
                        }
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setMotionPaused((p) => !p)}
                  aria-label={motionPaused ? 'Resume 3D motion' : 'Pause 3D motion'}
                >
                  {motionPaused ? (
                    <>
                      <IconPlay className="btn-icon" />
                      Resume 3D
                    </>
                  ) : (
                    <>
                      <IconPause className="btn-icon" />
                      Pause 3D
                    </>
                  )}
                </button>
              </div>

              <div className="stage-viewport">
                <Mic3Stage
                  ledMode={ledMode}
                  focus={focus}
                  settings={settings}
                  motionPaused={motionPaused}
                  reducedMotion={reducedMotion}
                  onSelectFocus={setFocus}
                />
              </div>

              <div className="stage-footer">
                <div className="stage-led-bar" role="group" aria-label="Preview transmitter LED color">
                  {LED_SPECS.map((led) => (
                    <button
                      key={led.id}
                      type="button"
                      className="led-chip"
                      aria-pressed={ledMode === led.id}
                      onClick={() => {
                        setLedMode(led.id);
                        setFocus('tx');
                        notifyJoed(led.joedMood, led.joedQuote, true);
                      }}
                    >
                      <span
                        className={`led-lens led-lens-${led.id} ${led.pattern === 'blink' ? 'led-lens-blink' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{led.label}</span>
                    </button>
                  ))}
                </div>
                <span className="stage-caption">
                  <span className="hint-mouse">Drag to orbit</span>
                  <span className="hint-touch">Swipe to orbit</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1 — QUICK PAIRING BASICS + LIVE LED DECODER */}
        <section id="pairing" className="section" aria-labelledby="pairing-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="pairing-heading" className="section-title">
                  Quick pairing basics
                </h2>
                <p className="section-lead">
                  Do this first. Units usually ship pre-paired — if the LED is solid green, skip straight to your rig.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => resetChecklist(currentPairing.steps.map((s) => s.id))}
              >
                <IconRotate className="btn-icon" />
                Reset pairing steps
              </button>
            </div>

            <div className="pairing-grid">
              <div className="workbench-panel">
                <div className="method-switch" role="group" aria-label="Choose pairing method">
                  {PAIRING_METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="method-btn"
                      aria-pressed={pairingMethod === m.id}
                      onClick={() => {
                        setPairingMethod(m.id);
                        setFocus(m.cameraFocus);
                        notifyJoed(
                          m.id === 'case' ? 'chill' : 'pointing',
                          m.id === 'case'
                            ? 'Put TX and RX in the charging case, close it, open it. Done.'
                            : 'Hold the side Linking Button on the TX for 2 seconds until it blinks blue/green.',
                          true
                        );
                      }}
                    >
                      <span>{m.title}</span>
                      <span className="method-tag">{m.badge}</span>
                    </button>
                  ))}
                </div>

                <p className="method-summary">{currentPairing.summary}</p>

                <ol className="step-list">
                  {currentPairing.steps.map((step, idx) => {
                    const checked = Boolean(checkedMap[step.id]);
                    return (
                      <li key={step.id} className="step-row" data-done={checked}>
                        <label className="step-label">
                          <input
                            type="checkbox"
                            className="step-checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleStep(
                                step.id,
                                currentPairing.steps.length,
                                currentPairing.steps.map((s) => s.id)
                              )
                            }
                          />
                          <span className="step-num">0{idx + 1}</span>
                          <span className="step-text">{step.text}</span>
                        </label>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="led-decoder-panel">
                <h3 className="subpanel-title">Transmitter LED decoder</h3>
                <p className="subpanel-hint">
                  Tap any LED state to light up the 3D Transmitter above and hear Joed’s take.
                </p>

                <div className="led-list">
                  {LED_SPECS.map((led) => (
                    <button
                      key={led.id}
                      type="button"
                      className="led-row-btn"
                      aria-pressed={ledMode === led.id}
                      onClick={() => {
                        setLedMode(led.id);
                        setFocus('tx');
                        notifyJoed(led.joedMood, led.joedQuote, true);
                      }}
                    >
                      <span
                        className={`led-lens led-lens-${led.id} ${led.pattern === 'blink' ? 'led-lens-blink' : ''}`}
                        style={{ marginTop: '0.35rem' }}
                        aria-hidden="true"
                      />
                      <div className="led-row-body">
                        <div className="led-row-head">
                          <span className="led-row-name">{led.label}</span>
                          <span className="led-row-meaning">{led.meaning}</span>
                        </div>
                        <span className="led-row-hint">{led.actionHint}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — LIVE SETTINGS CONSOLE + COLLAPSIBLE REFERENCE */}
        <section id="settings" className="section" aria-labelledby="settings-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="settings-heading" className="section-title">
                  Advanced settings, explained simply
                </h2>
                <p className="section-lead">
                  Toggle any control to watch the 3D Receiver OLED update live, or expand the field notes beside it.
                </p>
              </div>
              <button type="button" className="btn btn-primary" onClick={applyStartingPreset}>
                Apply Joed’s starting preset
              </button>
            </div>

            <div className="settings-layout">
              <div className="console-panel">
                <div className="console-header">
                  <h3 className="subpanel-title" style={{ margin: 0 }}>
                    Interactive Receiver console
                  </h3>
                  <span className="stage-caption">Synced to 3D OLED above</span>
                </div>

                <div className="control-list">
                  {/* Lossless Audio */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">Lossless Audio</span>
                      <span className="control-rec">Uncompressed 48kHz / 24-bit to receiver</span>
                    </div>
                    <div className="segmented" role="group" aria-label="Lossless Audio">
                      {([true, false] as const).map((val) => (
                        <button
                          key={String(val)}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.lossless === val}
                          onClick={() =>
                            updateSetting(
                              'lossless',
                              val,
                              val ? 'hyped' : 'savage',
                              val
                                ? 'Lossless ON. Crisp 48kHz/24-bit signal locked.'
                                : 'Turn Lossless back on. You are not streaming Minecraft.'
                            )
                          }
                        >
                          {val ? 'ON' : 'OFF'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 32-bit Float */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">32-bit Float (Internal)</span>
                      <span className="control-rec">Clip-proof raw backup track on TX</span>
                    </div>
                    <div className="segmented" role="group" aria-label="32-bit Float Internal">
                      {([true, false] as const).map((val) => (
                        <button
                          key={String(val)}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.float32 === val}
                          onClick={() =>
                            updateSetting(
                              'float32',
                              val,
                              val ? 'hyped' : 'savage',
                              val
                                ? 'Your safety net is armed. Clip-proof in post.'
                                : 'Living dangerously without a backup track. Turn 32-bit Float on for anything that matters.'
                            )
                          }
                        >
                          {val ? 'ON' : 'OFF'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Low Cut */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">Low Cut (~100Hz)</span>
                      <span className="control-rec">Kills rumble, AC hum, and cloth handling</span>
                    </div>
                    <div className="segmented" role="group" aria-label="Low Cut">
                      {([true, false] as const).map((val) => (
                        <button
                          key={String(val)}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.lowCut === val}
                          onClick={() =>
                            updateSetting(
                              'lowCut',
                              val,
                              val ? 'chill' : 'savage',
                              val
                                ? 'Low Cut ON. Goodbye table bumps and AC rumble.'
                                : 'Low Cut OFF? Only do that if you are miking a bass guitar.'
                            )
                          }
                        >
                          {val ? 'ON' : 'OFF'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Noise Cancellation */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">Noise Cancellation</span>
                      <span className="control-rec">Basic indoors, Strong outdoors</span>
                    </div>
                    <div className="segmented" role="group" aria-label="Noise Cancellation">
                      {(['Off', 'Basic', 'Strong'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.noiseCancel === mode}
                          onClick={() =>
                            updateSetting(
                              'noiseCancel',
                              mode,
                              'pointing',
                              mode === 'Basic'
                                ? 'Basic is the sweet spot indoors. Double-press power on TX to toggle.'
                                : mode === 'Strong'
                                  ? 'Strong saves loud street shoots — watch for robotic voice artifacts indoors.'
                                  : 'Noise Cancellation off for quiet, treated studio rooms.'
                            )
                          }
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Voice Tone */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">Voice Tone</span>
                      <span className="control-rec">Start with Regular, then A/B test</span>
                    </div>
                    <div className="segmented" role="group" aria-label="Voice Tone">
                      {(['Regular', 'Rich', 'Bright'] as const).map((tone) => (
                        <button
                          key={tone}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.voiceTone === tone}
                          onClick={() =>
                            updateSetting(
                              'voiceTone',
                              tone,
                              'chill',
                              'Rich = deeper. Bright = clearer. Start on Regular and test your own voice.'
                            )
                          }
                        >
                          {tone}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Adaptive Gain */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">Adaptive Gain</span>
                      <span className="control-rec">Dynamic indoors, Automatic outdoors</span>
                    </div>
                    <div className="segmented" role="group" aria-label="Adaptive Gain">
                      {(['Dynamic', 'Automatic'] as const).map((gainMode) => (
                        <button
                          key={gainMode}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.adaptiveGain === gainMode}
                          onClick={() =>
                            updateSetting(
                              'adaptiveGain',
                              gainMode,
                              'savage',
                              'Set it and forget it... or do not if you are a control freak.'
                            )
                          }
                        >
                          {gainMode}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Channel Mode */}
                  <div className="control-row">
                    <div className="control-meta">
                      <span className="control-name">Channel Mode</span>
                      <span className="control-rec">Mono (1 person), Stereo (2 people)</span>
                    </div>
                    <div className="segmented" role="group" aria-label="Channel Mode">
                      {(['Mono', 'Stereo', 'Quad'] as const).map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          className="seg-btn"
                          aria-pressed={settings.channelMode === ch}
                          onClick={() =>
                            updateSetting(
                              'channelMode',
                              ch,
                              'pointing',
                              ch === 'Stereo'
                                ? 'Stereo is king for interviews — each person lands on a separate track.'
                                : ch === 'Mono'
                                  ? 'Mono keeps a solo voice centered in both ears automatically.'
                                  : 'Quad mode ready for multi-transmitter setups.'
                            )
                          }
                        >
                          {ch}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* TX Gain slider */}
                  <div className="control-row">
                    <div className="control-meta">
                      <label htmlFor="tx-gain-range" className="control-name">
                        TX Gain
                      </label>
                      <span className="control-rec">Start at 0 dB, adjust while speaking</span>
                    </div>
                    <div className="gain-control">
                      <input
                        id="tx-gain-range"
                        type="range"
                        min={-12}
                        max={12}
                        step={1}
                        value={settings.txGain}
                        className="gain-slider"
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          updateSetting(
                            'txGain',
                            val,
                            val > 6 ? 'savage' : 'chill',
                            val > 6
                              ? 'Watch the Receiver meter — pushing past +6 dB flirts with red clipping.'
                              : 'Start at 0 dB and speak at normal volume while watching the Receiver bars.'
                          );
                        }}
                      />
                      <span className="gain-value" data-hot={settings.txGain > 6}>
                        {settings.txGain > 0 ? `+${settings.txGain}` : settings.txGain} dB
                      </span>
                    </div>
                  </div>
                </div>

                <div className="access-callout">
                  <strong>How to reach these on the Receiver:</strong> Swipe down on the Receiver screen, then tap Receiver Settings or Transmitter Settings.
                </div>
              </div>

              {/* Native <details> collapsible breakdown (Modern Web Guidance) */}
              <div>
                <div className="accordion-header">
                  <h3 className="subpanel-title" style={{ margin: 0 }}>
                    Setting breakdown
                  </h3>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    aria-expanded={allExpanded}
                    onClick={toggleAllAccordion}
                  >
                    {allExpanded ? 'Collapse all' : 'Expand all'}
                  </button>
                </div>

                <div ref={accordionRef} className="accordion-list">
                  {ADVANCED_SETTINGS_REF.map((item, idx) => (
                    <details
                      key={item.key}
                      className="acc-item"
                      open={idx === 0}
                      onToggle={(e) => {
                        const el = e.currentTarget;
                        if (el.open) {
                          setJoedState({ mood: item.joedMood, message: item.joedComment });
                        }
                      }}
                    >
                      <summary className="acc-summary">
                        <IconChevron className="acc-chevron" />
                        <span>{item.name}</span>
                        <span className="acc-summary-rec">{item.recommended}</span>
                      </summary>
                      <div className="acc-body">
                        <p style={{ margin: 0 }}>{item.whatItDoes}</p>
                        <p className="acc-quote">“{item.joedComment}”</p>
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — IDIOT-PROOF USE CASE PLAYBOOKS (Accessible Single-Row Tabs) */}
        <section id="playbooks" className="section" aria-labelledby="playbooks-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="playbooks-heading" className="section-title">
                  Idiot-proof rig playbooks
                </h2>
                <p className="section-lead">
                  Choose what you are plugging into. Every step saves automatically in your browser so you never miss a setting mid-shoot.
                </p>
              </div>
            </div>

            <div className="tablist-wrap">
              <div className="tablist" role="tablist" aria-label="Recording rig guides">
                {USE_CASE_RIGS.map((rig, idx) => {
                  const selected = rig.id === activeRigId;
                  return (
                    <button
                      key={rig.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`tab-${rig.id}`}
                      className="tab-btn"
                      aria-selected={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => selectRig(rig.id)}
                      onKeyDown={(e) => handleTabKeyDown(idx, e)}
                    >
                      {rig.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="tabpanel-stack">
              {USE_CASE_RIGS.map((rig) => {
                const isSelected = rig.id === activeRigId;
                const steps = rig.subModes
                  ? (rig.subModes.find((s) => s.id === phoneSubMode) ?? rig.subModes[0]).steps
                  : rig.steps ?? [];
                const doneCount = steps.filter((s) => checkedMap[s.id]).length;

                return (
                  <div
                    key={rig.id}
                    role="tabpanel"
                    aria-labelledby={`tab-${rig.id}`}
                    data-rig-panel={rig.id}
                    className="tabpanel-slot"
                    hidden={!isSelected ? ('until-found' as unknown as boolean) : undefined}
                  >
                    <div className="tabpanel-inner">
                      <div className="rig-layout">
                        <div>
                          <h3 className="rig-title">{rig.title}</h3>
                          <p className="rig-subtitle">{rig.subtitle}</p>

                          {rig.subModes && (
                            <div className="submode-bar" role="group" aria-label="Phone connection method">
                              {rig.subModes.map((sub) => (
                                <button
                                  key={sub.id}
                                  type="button"
                                  className="method-btn"
                                  aria-pressed={phoneSubMode === sub.id}
                                  onClick={() => {
                                    setPhoneSubMode(sub.id as 'adapter' | 'bluetooth');
                                    setLedMode(sub.id === 'bluetooth' ? 'blue' : 'green');
                                    setJoedState({
                                      mood: sub.id === 'bluetooth' ? 'savage' : 'chill',
                                      message:
                                        sub.id === 'bluetooth'
                                          ? 'Bluetooth works in a pinch, just expect lower quality than the Receiver adapter.'
                                          : 'Receiver + adapter gives you full digital quality right in your camera app.',
                                    });
                                  }}
                                >
                                  <span>{sub.label}</span>
                                  <span className="method-tag">{sub.tag}</span>
                                </button>
                              ))}
                            </div>
                          )}

                          <ol className="step-list">
                            {steps.map((step, idx) => {
                              const checked = Boolean(checkedMap[step.id]);
                              return (
                                <li key={step.id} className="step-row" data-done={checked}>
                                  <label className="step-label">
                                    <input
                                      type="checkbox"
                                      className="step-checkbox"
                                      checked={checked}
                                      onChange={() =>
                                        toggleStep(
                                          step.id,
                                          steps.length,
                                          steps.map((s) => s.id)
                                        )
                                      }
                                    />
                                    <span className="step-num">0{idx + 1}</span>
                                    <span className="step-text">{step.text}</span>
                                  </label>
                                </li>
                              );
                            })}
                          </ol>

                          <div className="rig-progress-bar">
                            <span>
                              {doneCount} of {steps.length} steps ready
                              {isSelected && activeRigDoneCount === activeRigSteps.length
                                ? ' — Ready to roll'
                                : ''}
                            </span>
                            <button
                              type="button"
                              className="btn btn-ghost"
                              onClick={() => resetChecklist(steps.map((s) => s.id))}
                            >
                              <IconRotate className="btn-icon" />
                              Reset
                            </button>
                          </div>
                        </div>

                        <aside className="rig-aside">
                          {rig.highlightDial && (
                            <div className="dial-callout">
                              <div className="dial-label">{rig.highlightDial.label}</div>
                              <div className="dial-number">{rig.highlightDial.value}</div>
                              <p className="dial-note">{rig.highlightDial.note}</p>
                            </div>
                          )}

                          <div className="joed-inline-note">
                            <span className="joed-inline-by">Joed’s field note</span>
                            <p className="joed-inline-quote">“{rig.joedQuote}”</p>
                          </div>

                          {rig.extraNote && <p className="rig-extra-note">{rig.extraNote}</p>}
                        </aside>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4 — BEST QUALITY STARTING PRESET + EXTRA UNFAIR ADVANTAGE TIPS */}
        <section id="preset" className="section-tight" aria-labelledby="preset-heading">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 id="preset-heading" className="section-title">
                  Best quality starting preset & field habits
                </h2>
                <p className="section-lead">
                  Save this 8-line preset to your phone notes or print a single-page pocket sheet for your camera bag.
                </p>
              </div>
            </div>

            <div className="preset-tips-grid">
              <div className="spec-sheet">
                <h3 className="subpanel-title">8-point starting preset</h3>
                <p className="subpanel-hint">
                  Baseline settings that hold up across indoor YouTube shoots, podcasts, and outdoor clips.
                </p>

                <div className="spec-actions">
                  <button type="button" className="btn btn-primary" onClick={copyPreset}>
                    {copiedPreset ? (
                      <>
                        <IconCheck className="btn-icon" />
                        Copied to clipboard
                      </>
                    ) : (
                      <>
                        <IconCopy className="btn-icon" />
                        Copy cheat card
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => window.print()}
                  >
                    <IconPrint className="btn-icon" />
                    Print pocket card
                  </button>
                </div>

                <ol className="spec-list">
                  {STARTING_PRESET_ROWS.map((row) => (
                    <li key={row.step} className="spec-row">
                      <span className="spec-idx">{row.step}</span>
                      <span className="spec-key">{row.label}</span>
                      <span className="spec-val">{row.value}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="subpanel-title">Extra unfair advantage tips</h3>
                <p className="subpanel-hint">
                  Six habits that separate clean studio tracks from unusable footage.
                </p>

                <ol className="tips-rail">
                  {UNFAIR_ADVANTAGE_TIPS.map((tip) => (
                    <li key={tip.id} className="tip-row">
                      <span className="tip-num">{tip.id}</span>
                      <div>
                        <h4 className="tip-title">{tip.title}</h4>
                        <p className="tip-detail">{tip.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>DJI Mic 3 Ultimate Idiot-Proof Cheatsheet by Joed</span>
          <span className="footer-disclaimer">
            Unofficial interactive hardware study and field reference — not affiliated with DJI.
          </span>
        </div>
      </footer>

      <JoedDock
        mood={joedState.mood}
        message={joedState.message}
        isOpen={joedOpen}
        availableMoods={availableMoods}
        onToggleOpen={setJoedOpen}
        onCycleTip={cycleJoedTip}
      />
    </>
  );
}
