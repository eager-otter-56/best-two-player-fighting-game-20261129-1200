// Keyboard and mouse input. Builds one "intent" object per player per frame:
// held directions, edge-triggered attack buttons, and double-tap dash events.

const P1_KEYS = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' };
const P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', light: 'Comma', heavy: 'Period', special: 'Slash' };

export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.edges = new Set();
    this.dashEvents = { p1: 0, p2: 0 };       // -1 / 0 / +1, consumed by fighters
    this.lastTap = { p1: { left: -1e9, right: -1e9 }, p2: { left: -1e9, right: -1e9 } };
    this.mouse = { x: 0, y: 0, clicked: false };
    this.globalEdges = new Set();             // Enter, KeyR, Escape, KeyM, Digit2

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash'].includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.edges.add(e.code);
        this.globalEdges.add(e.code);
        this.noteTap('p1', P1_KEYS, e.code);
        this.noteTap('p2', P2_KEYS, e.code);
      }
      this.held.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.held.delete(e.code));
    window.addEventListener('blur', () => this.held.clear());

    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
      this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
      this.mouse.clicked = true;
    });
  }

  // A second press of the same direction inside the dash window = dash.
  noteTap(who, map, code) {
    const now = performance.now();
    for (const dir of ['left', 'right']) {
      if (map[dir] === code) {
        if (now - this.lastTap[who][dir] <= 250) {
          this.dashEvents[who] = dir === 'left' ? -1 : 1;
          this.lastTap[who][dir] = -1e9;
        } else {
          this.lastTap[who][dir] = now;
        }
      }
    }
  }

  intentFor(who) {
    const map = who === 'p1' ? P1_KEYS : P2_KEYS;
    const it = {
      left: this.held.has(map.left),
      right: this.held.has(map.right),
      up: this.held.has(map.up),
      down: this.held.has(map.down),
      jumpEdge: this.edges.has(map.up),
      light: this.edges.has(map.light),
      heavy: this.edges.has(map.heavy),
      special: this.edges.has(map.special),
      dash: this.dashEvents[who],
    };
    this.dashEvents[who] = 0;
    return it;
  }

  takeGlobal(code) {
    const had = this.globalEdges.has(code);
    this.globalEdges.delete(code);
    return had;
  }

  endFrame() {
    this.edges.clear();
    this.globalEdges.clear();
    this.mouse.clicked = false;
  }
}
