// Small synthesised sound effects (original, no audio files).
import { SETTINGS } from './config.js';
let ctx = null;

export function unlockAudio() { // must be called from a tap or click
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctx && AC) ctx = new AC();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

function tone(freq, end, time, gain, type, delay = 0) {
  if (!ctx || !SETTINGS.sound) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + time);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + time);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + time);
}

export const sfx = {
  tap: () => tone(150 + Math.random() * 60, 50, 0.09, 0.25, 'triangle'),
  button: () => { tone(520, 520, 0.07, 0.15, 'square'); tone(780, 780, 0.09, 0.12, 'square', 0.07); },
  door: () => { tone(90, 45, 0.6, 0.3, 'sawtooth'); tone(240, 70, 0.4, 0.12, 'triangle', 0.1); },
};
