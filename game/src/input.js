// input.js — keyboard state, per-player intent polling, double-tap dash detection, mouse clicks.

import { DASH_WINDOW_MS } from './config.js';

const P1_KEYS = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' };
const P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', light: 'Comma', heavy: 'Period', special: 'Slash' };

export class Input {
  constructor(canvas) {
    this.down = new Set();
    this.pressed = new Set();
    this.lastTap = [ { left: -1e9, right: -1e9 }, { left: -1e9, right: -1e9 } ];
    this.dashQueued = [0, 0];
    this.click = null;
    this.anyKey = false;
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash'].includes(e.code)) e.preventDefault();
      this.anyKey = true;
      if (!e.repeat) {
        this.pressed.add(e.code);
        this.noteTap(e.code);
      }
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => this.down.clear());
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.click = {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height),
      };
    });
  }

  noteTap(code) {
    const now = performance.now();
    for (let p = 0; p < 2; p++) {
      const keys = p === 0 ? P1_KEYS : P2_KEYS;
      for (const dir of ['left', 'right']) {
        if (code === keys[dir]) {
          if (now - this.lastTap[p][dir] <= DASH_WINDOW_MS) {
            this.dashQueued[p] = dir === 'left' ? -1 : 1;
            this.lastTap[p][dir] = -1e9;
          } else {
            this.lastTap[p][dir] = now;
          }
        }
      }
    }
  }

  intent(playerIdx) {
    const keys = playerIdx === 0 ? P1_KEYS : P2_KEYS;
    const d = (c) => this.down.has(c);
    const p = (c) => this.pressed.has(c);
    let move = 0;
    if (d(keys.left)) move -= 1;
    if (d(keys.right)) move += 1;
    const dash = this.dashQueued[playerIdx];
    this.dashQueued[playerIdx] = 0;
    return {
      move,
      down: d(keys.down),
      jump: p(keys.up),
      light: p(keys.light),
      heavy: p(keys.heavy),
      special: p(keys.special),
      dash,
    };
  }

  wasPressed(code) { return this.pressed.has(code); }

  takeClick() {
    const c = this.click;
    this.click = null;
    return c;
  }

  endFrame() { this.pressed.clear(); }
}
