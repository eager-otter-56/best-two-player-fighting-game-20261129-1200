// WebAudio synth sound effects — no audio files, everything is oscillators
// and filtered noise shaped per event: swings, hits, blocks, specials, K.O.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freqA, freqB, seconds, type, volume, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqB), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, volume, filterFreq, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * seconds));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  swing() { this.noise(0.09, 0.16, 1800); }
  hitLight() { this.noise(0.07, 0.3, 900); this.tone(210, 70, 0.08, 'square', 0.16); }
  hitHeavy() { this.noise(0.16, 0.42, 500); this.tone(140, 40, 0.2, 'square', 0.26); }
  block() { this.tone(880, 660, 0.07, 'triangle', 0.2); this.noise(0.05, 0.12, 2600); }
  specialCast() { this.tone(240, 980, 0.22, 'sawtooth', 0.14); }
  specialHit() { this.noise(0.2, 0.4, 700); this.tone(320, 50, 0.26, 'sawtooth', 0.22); }
  jump() { this.tone(300, 520, 0.09, 'sine', 0.07); }
  dash() { this.noise(0.11, 0.1, 3000); }
  bell() { this.tone(1175, 1170, 0.5, 'sine', 0.22); this.tone(1568, 1560, 0.4, 'sine', 0.1); }
  ko() { this.tone(392, 392, 0.16, 'square', 0.2); this.tone(311, 311, 0.16, 'square', 0.2, 0.16); this.tone(233, 60, 0.5, 'square', 0.24, 0.32); }
  uiClick() { this.tone(660, 880, 0.06, 'triangle', 0.14); }
}
