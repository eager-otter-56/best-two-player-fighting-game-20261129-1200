// audio.js — WebAudio synth hits, blocks and jingles. No audio files.
// One job: every sound the game makes, synthesised on the fly.

let ctx = null;
let muted = false;

export function initAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol || 0.15, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, lowpass) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = lowpass || 1200;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol || 0.2, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(ctx.destination);
  src.start(t0);
}

export function playSwing() { tone(300, 0.08, 'sine', 0.08, 140); }
export function playHit(heavy) {
  noiseBurst(heavy ? 0.16 : 0.09, heavy ? 0.3 : 0.2, heavy ? 900 : 1600);
  tone(heavy ? 120 : 180, heavy ? 0.18 : 0.1, 'square', 0.16, 60);
}
export function playBlock() {
  tone(620, 0.09, 'triangle', 0.18, 880);
  noiseBurst(0.06, 0.1, 3200);
}
export function playJump() { tone(220, 0.12, 'sine', 0.08, 420); }
export function playSpecial() {
  tone(180, 0.35, 'sawtooth', 0.14, 720);
  noiseBurst(0.3, 0.14, 2400);
}
export function playRound() { tone(440, 0.12, 'square', 0.14); setTimeout(() => tone(660, 0.18, 'square', 0.14), 120); }
export function playFight() { tone(523, 0.1, 'square', 0.16); setTimeout(() => tone(784, 0.22, 'square', 0.16), 100); }
export function playKO() {
  [523, 392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'square', 0.16), i * 160));
  noiseBurst(0.5, 0.25, 700);
}
export function playWin() {
  [262, 330, 392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.15), i * 130));
}
