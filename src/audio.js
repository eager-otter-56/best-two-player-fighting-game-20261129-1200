// audio.js — WebAudio synth sound effects only; no audio files, no network.

export class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freqA, freqB, dur, type, vol, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, freq, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  swing(heavy) { this.noise(heavy ? 0.16 : 0.09, 0.12, heavy ? 700 : 1200); }
  hit(heavy) {
    this.noise(heavy ? 0.2 : 0.11, heavy ? 0.3 : 0.2, heavy ? 300 : 500);
    this.tone(heavy ? 160 : 220, 55, heavy ? 0.22 : 0.13, 'square', 0.16);
  }
  block() { this.tone(880, 620, 0.07, 'square', 0.1); this.noise(0.05, 0.08, 2400); }
  dash() { this.noise(0.14, 0.07, 1800); }
  jump() { this.tone(240, 520, 0.12, 'sine', 0.07); }
  special() { this.tone(180, 990, 0.3, 'sawtooth', 0.12); this.noise(0.25, 0.08, 900, 0.05); }
  ko() {
    this.tone(392, 392, 0.14, 'square', 0.14);
    this.tone(311, 311, 0.14, 'square', 0.14, 0.15);
    this.tone(233, 110, 0.5, 'square', 0.16, 0.3);
    this.noise(0.5, 0.2, 220, 0.02);
  }
  roundBeep(final) { this.tone(final ? 880 : 520, final ? 880 : 520, final ? 0.3 : 0.1, 'square', 0.1); }
}
