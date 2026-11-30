// TIDE & TAIL: HARBOUR CLASH — balance table, colours, controls.
// All numbers tuned so BRINE (short reach, heavy, slow) and SABLE
// (long reach, light, fast) feel genuinely different in play.

export const VIEW = { W: 1280, H: 800, GROUND_Y: 668 };

export const COLOURS = {
  skyTop: '#141232',
  skyMid: '#1d1a4a',
  skyLow: '#2c2358',
  sea: '#0e1a33',
  dock: '#241f3a',
  dockEdge: '#3a3160',
  crane: '#191536',
  craneLight: '#2c2560',
  lantern: '#ffb347',
  lanternGlow: 'rgba(255,179,71,0.55)',
  containerA: '#7a2e3d',
  containerB: '#2e5d6b',
  containerC: '#6b5a2e',
  brineTeal: '#17b8a6',
  brineDark: '#0e7d72',
  brineOrange: '#ff7a1a',
  brineSkin: '#f2c79b',
  sableViolet: '#8a5cff',
  sableDark: '#5a34c9',
  sableYellow: '#ffe14d',
  sableSkin: '#e8d5ff',
  spark: '#ff9a1f',
  sparkCore: '#fff3c4',
  blockBlue: '#4db8ff',
  hitFlash: '#ffffff',
  hudBg: 'rgba(8,8,24,0.72)',
  hudBar: '#2a2350',
  brineBar: '#17d8c2',
  sableBar: '#a678ff',
  ghostBar: '#ffffff',
  chipBar: '#ffd23e',
  text: '#f4f1ff',
  muted: '#b9b3e6',
};

// Frames are 60fps ticks. Damage in HP (100 HP per round).
export const MOVES = {
  brine: {
    light:  { name: 'Dockhand Jab',  range: 108, damage: 5,  startup: 5,  active: 4, recovery: 11, hitstop: 3,  push: 6,  meter: 7 },
    heavy:  { name: 'Crane Hook',    range: 148, damage: 13, startup: 16, active: 5, recovery: 27, hitstop: 6,  push: 16, meter: 12 },
    air:    { name: 'Drop Anchor',   range: 120, damage: 9,  startup: 6,  active: 6, recovery: 14, hitstop: 5,  push: 10, meter: 9 },
    special:{ name: 'Harbour Chain', range: 999, damage: 16, startup: 14, active: 8, recovery: 30, hitstop: 7,  push: 22, meter: -100, projectile: true, projSpeed: 9 },
  },
  sable: {
    light:  { name: 'Tail Flick',    range: 132, damage: 4,  startup: 4,  active: 4, recovery: 8,  hitstop: 3,  push: 5,  meter: 7 },
    heavy:  { name: 'Lantern Slash', range: 168, damage: 10, startup: 12, active: 5, recovery: 20, hitstop: 5,  push: 13, meter: 11 },
    air:    { name: 'Moon Swipe',    range: 140, damage: 8,  startup: 5,  active: 6, recovery: 12, hitstop: 4,  push: 9,  meter: 9 },
    special:{ name: 'Lantern Bolt',  range: 999, damage: 15, startup: 12, active: 8, recovery: 26, hitstop: 7,  push: 20, meter: -100, projectile: true, projSpeed: 11 },
  },
};

export const FIGHTERS = {
  brine: {
    id: 'brine', name: 'BRINE', title: 'Harbour Crane-Operator',
    height: 348, width: 118, crouchHeight: 240,
    walkSpeed: 3.1, jumpVel: -13.5, gravity: 0.72,
    hp: 100,
  },
  sable: {
    id: 'sable', name: 'SABLE', title: 'Shadow-Cat Fencer',
    height: 398, width: 84, crouchHeight: 250,
    walkSpeed: 4.6, jumpVel: -15.0, gravity: 0.72,
    hp: 100,
  },
};

export const CONTROLS = {
  p1: {
    left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
    labels: { left: 'A', right: 'D', up: 'W', down: 'S', light: 'F', heavy: 'G', special: 'H' },
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
    light: 'Comma', heavy: 'Period', special: 'Slash',
    labels: { left: '←', right: '→', up: '↑', down: '↓', light: ',', heavy: '.', special: '/' },
  },
};

export const ROUND_TIME = 99;
export const ROUNDS_TO_WIN = 2;
export const HITSTOP_HEAVY_MS = 90;
export const CHIP = { light: 1, heavy: 2, special: 3 };
