// WebAudio synth sounds — no audio files, everything generated.
// Created lazily on first user gesture so autoplay policies stay happy.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function unlockAudio() { ensure(); }
export function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.32; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'square', vol = 0.5, slideTo = null, delay = 0) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.4, freq = 1200, delay = 0) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t0);
}

export const sfx = {
  swing() { noise(0.09, 0.25, 2400); },
  hitLight() { tone(190, 0.08, 'square', 0.5, 90); noise(0.07, 0.35, 900); },
  hitHeavy() { tone(120, 0.16, 'sawtooth', 0.65, 45); noise(0.14, 0.5, 500); tone(60, 0.18, 'sine', 0.7, 30, 0.01); },
  block() { tone(880, 0.07, 'triangle', 0.4, 660); tone(1320, 0.05, 'sine', 0.25, 990, 0.01); },
  jump() { tone(280, 0.14, 'sine', 0.3, 620); },
  dash() { noise(0.12, 0.3, 1800); },
  special() { tone(220, 0.3, 'sawtooth', 0.5, 880); tone(440, 0.25, 'square', 0.3, 1760, 0.05); noise(0.25, 0.3, 3000, 0.05); },
  ko() { tone(90, 0.5, 'sawtooth', 0.7, 35); noise(0.4, 0.5, 300); tone(180, 0.35, 'square', 0.4, 60, 0.08); },
  round() { tone(523, 0.12, 'square', 0.4); tone(659, 0.12, 'square', 0.4, null, 0.12); tone(784, 0.22, 'square', 0.45, null, 0.24); },
  select() { tone(660, 0.06, 'square', 0.35); tone(990, 0.09, 'square', 0.35, null, 0.06); },
  count() { tone(440, 0.09, 'square', 0.4); },
};
