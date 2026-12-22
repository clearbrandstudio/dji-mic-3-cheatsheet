import * as THREE from 'three';
import type { LedMode, MicSettings } from '../data/cheatsheet';

export function createOledCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { canvas, texture };
}

export function drawOledScreen(
  canvas: HTMLCanvasElement,
  settings: MicSettings,
  ledMode: LedMode,
  phase: number,
  reducedMotion: boolean
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  // Deep OLED black background
  ctx.fillStyle = '#06080c';
  ctx.fillRect(0, 0, w, h);

  // Subtle top bar divider
  ctx.strokeStyle = 'rgba(243, 245, 248, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 56);
  ctx.lineTo(w - 18, 56);
  ctx.stroke();

  // Top telemetry bar
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#f3f5f8';
  ctx.fillText(settings.channelMode.toUpperCase(), 22, 38);

  // Lossless badge
  const losslessColor = settings.lossless ? '#10b981' : '#556070';
  ctx.fillStyle = losslessColor;
  ctx.fillText(settings.lossless ? '48k/24b' : 'STD', 132, 38);

  // 32-bit Float badge
  ctx.fillStyle = settings.float32 ? '#ef4444' : '#556070';
  ctx.fillText(settings.float32 ? '32-BIT' : 'NO REC', 248, 38);

  // Battery / Signal block
  ctx.fillStyle = '#a4afbe';
  ctx.fillText('RX 98%', 398, 38);

  // Meter section
  const meterX = 22;
  const meterW = w - 44;
  const channels = settings.channelMode === 'Mono' ? ['TX 1'] : ['TX 1 L', 'TX 2 R'];
  const gainShift = settings.txGain / 24; // -0.5 to +0.5

  channels.forEach((label, idx) => {
    const y = channels.length === 1 ? 104 : 84 + idx * 54;
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillStyle = '#a4afbe';
    ctx.fillText(label, meterX, y);

    // Gain readout on right
    const gainText = `${settings.txGain > 0 ? '+' : ''}${settings.txGain} dB`;
    ctx.fillStyle = settings.txGain > 6 ? '#ef4444' : '#f59e0b';
    ctx.fillText(gainText, w - 98, y);

    // Meter bar track
    const barY = y + 10;
    const barH = 18;
    const segments = 24;
    const gap = 4;
    const segW = (meterW - (segments - 1) * gap) / segments;

    const animWave = reducedMotion
      ? 0.56
      : 0.42 +
        Math.sin(phase * 3.1 + idx * 1.9) * 0.16 +
        Math.sin(phase * 7.4 + idx * 0.7) * 0.1;

    const level = Math.max(0.12, Math.min(0.98, animWave + gainShift * 0.55));
    const litCount = Math.round(level * segments);

    for (let i = 0; i < segments; i++) {
      const sx = meterX + i * (segW + gap);
      let color = '#1c232e';
      if (i < litCount) {
        if (i >= 20) color = '#ef4444';
        else if (i >= 15) color = '#f59e0b';
        else color = '#10b981';
      }
      ctx.fillStyle = color;
      ctx.fillRect(sx, barY, segW, barH);
    }
  });

  // Bottom quick settings strip
  const stripY = 198;
  ctx.strokeStyle = 'rgba(243, 245, 248, 0.12)';
  ctx.beginPath();
  ctx.moveTo(18, stripY - 16);
  ctx.lineTo(w - 18, stripY - 16);
  ctx.stroke();

  const pills = [
    { label: `LC ${settings.lowCut ? 'ON' : 'OFF'}`, active: settings.lowCut },
    { label: `NC ${settings.noiseCancel}`, active: settings.noiseCancel !== 'Off' },
    { label: settings.voiceTone, active: true },
    { label: settings.adaptiveGain === 'Dynamic' ? 'DYN' : 'AUTO', active: true },
  ];

  ctx.font = '600 17px "JetBrains Mono", monospace';
  let px = 22;
  pills.forEach((pill) => {
    const tw = ctx.measureText(pill.label).width + 20;
    ctx.fillStyle = pill.active ? 'rgba(245, 158, 11, 0.18)' : 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect(px, stripY, tw, 34);
    ctx.strokeStyle = pill.active ? 'rgba(245, 158, 11, 0.55)' : 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, stripY, tw, 34);
    ctx.fillStyle = pill.active ? '#fbbf24' : '#727f91';
    ctx.fillText(pill.label, px + 10, stripY + 23);
    px += tw + 10;
  });

  // Status dot indicator in bottom right matching TX LED
  const ledHex: Record<LedMode, string> = {
    green: '#10b981',
    blue: '#3b82f6',
    red: '#ef4444',
    yellow: '#eab308',
  };
  ctx.fillStyle = ledHex[ledMode];
  ctx.beginPath();
  ctx.arc(w - 30, stripY + 17, 7, 0, Math.PI * 2);
  ctx.fill();
}
