// audio.js — every sound is synthesized with WebAudio oscillators and
// filtered noise. No audio files, no network. The context is created lazily
// on the first user gesture so the page never autoplays.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startHarborPad();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, { type = 'sine', gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, { gain = 0.25, lowpass = 1200, delay = 0 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A slow two-oscillator pad under everything: the harbor breathing.
function startHarborPad() {
  if (!ctx) return;
  const g = ctx.createGain();
  g.gain.value = 0.028;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  for (const freq of [110, 164.8, 220]) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.connect(filter);
    osc.start();
  }
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 140;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  filter.connect(g).connect(master);
}

export const sfx = {
  castWhoosh() { noiseBurst(0.35, { gain: 0.12, lowpass: 2400 }); },
  plop() {
    tone(320, 0.18, { type: 'sine', gain: 0.25, slideTo: 90 });
    noiseBurst(0.22, { gain: 0.18, lowpass: 900 });
  },
  nibble() { tone(880, 0.07, { type: 'triangle', gain: 0.1 }); },
  bite() {
    tone(1320, 0.14, { type: 'triangle', gain: 0.28 });
    tone(1760, 0.2, { type: 'triangle', gain: 0.24, delay: 0.09 });
    noiseBurst(0.3, { gain: 0.22, lowpass: 1600 });
  },
  hookSet() { tone(520, 0.12, { type: 'square', gain: 0.1, slideTo: 780 }); },
  reelClick() { tone(1900, 0.03, { type: 'square', gain: 0.05 }); },
  surge() { noiseBurst(0.45, { gain: 0.2, lowpass: 700 }); },
  snap() {
    tone(1400, 0.1, { type: 'sawtooth', gain: 0.2, slideTo: 200 });
    noiseBurst(0.15, { gain: 0.25, lowpass: 3000 });
  },
  escape() { tone(600, 0.4, { type: 'sine', gain: 0.18, slideTo: 240 }); },
  caught(rarity = 0) {
    const base = [523, 659, 784, 1047];
    base.forEach((f, i) => tone(f, 0.32, { type: 'triangle', gain: 0.22, delay: i * 0.09 }));
    if (rarity >= 2) [1319, 1568].forEach((f, i) =>
      tone(f, 0.5, { type: 'triangle', gain: 0.2, delay: 0.38 + i * 0.12 }));
    noiseBurst(0.5, { gain: 0.15, lowpass: 1100 });
  },
  coin() {
    tone(1568, 0.09, { type: 'square', gain: 0.08 });
    tone(2093, 0.16, { type: 'square', gain: 0.08, delay: 0.07 });
  },
  buy() {
    tone(784, 0.12, { type: 'triangle', gain: 0.2 });
    tone(1175, 0.22, { type: 'triangle', gain: 0.2, delay: 0.08 });
  },
  denied() { tone(196, 0.22, { type: 'square', gain: 0.12 }); },
  dayEnd() {
    [392, 523, 659, 523].forEach((f, i) =>
      tone(f, 0.55, { type: 'triangle', gain: 0.18, delay: i * 0.22 }));
  },
};
