// config.js — balance table, colours, controls for Tide & Tail: Harbour Clash.
// One job: every tunable number lives here, so balance changes never touch logic.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const GROUND_Y = 648;
export const ROUND_TIME = 99;
export const ROUNDS_TO_WIN = 2;

export const COLOURS = {
  skyTop: '#141a3d',
  skyMid: '#232a5e',
  skyLow: '#3a2f5e',
  sea: '#1b2347',
  dock: '#2a2140',
  floor: '#241d33',
  floorLine: '#4a3f6b',
  crane: '#1c1430',
  craneLight: '#ff9d2e',
  lantern: ['#ff5d73', '#ffb02e', '#7df9ff', '#c77dff'],
  brineBody: '#0f8a8a',
  brineTrim: '#ff7a1a',
  brineSkin: '#e8b48a',
  sableBody: '#6d28d9',
  sableTrim: '#e8ff2e',
  sableSkin: '#d9c7f5',
  sparkHit: '#ffb02e',
  sparkBlock: '#57b6ff',
  hudRed: '#e5484d',
  hudGhost: '#f5f5f5',
  hudMeter: '#ffb02e',
  hudMeterFull: '#ffe14d',
  text: '#f5f0ff',
  textDim: '#b9b3d6',
};

export const CONTROLS = {
  p1: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', crouch: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH',
    label: 'P1 — A/D move · W jump · S crouch/block · F light · G heavy · H special',
  },
  p2: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', crouch: 'ArrowDown',
    light: 'Comma', heavy: 'Period', special: 'Slash',
    label: 'P2 — ←/→ move · ↑ jump · ↓ crouch/block · , light · . heavy · / special',
  },
  confirm: 'Enter', rematch: 'KeyR', title: 'Escape',
};

// Per-move balance. range = px from fighter centre, startup/active/recovery in frames (60fps).
export const MOVES = {
  brine: {
    light:  { name: 'Dockhand Jab',  damage: 6,  range: 78,  startup: 6,  active: 4, recovery: 10, knockback: 4,  hitstop: 50,  meter: 9 },
    heavy:  { name: 'Crane Hook',    damage: 14, range: 102, startup: 16, active: 5, recovery: 22, knockback: 12, hitstop: 90,  meter: 16 },
    special:{ name: 'Harbour Dash',  damage: 12, range: 240, startup: 10, active: 14, recovery: 18, knockback: 14, hitstop: 85,  meter: -100, dash: 16 },
    air:    { name: 'Drop Anchor',   damage: 8,  range: 80,  startup: 7,  active: 6, recovery: 12, knockback: 7,  hitstop: 60,  meter: 10 },
  },
  sable: {
    light:  { name: 'Tail Flick',    damage: 4,  range: 118, startup: 5,  active: 4, recovery: 7,  knockback: 3,  hitstop: 40,  meter: 8 },
    heavy:  { name: 'Lantern Slash', damage: 9,  range: 138, startup: 12, active: 5, recovery: 16, knockback: 8,  hitstop: 70,  meter: 13 },
    special:{ name: 'Moon Pounce',   damage: 11, range: 260, startup: 12, active: 12, recovery: 16, knockback: 12, hitstop: 80,  meter: -100, leap: -13 },
    air:    { name: 'Cat Dive',      damage: 6,  range: 96,  startup: 6,  active: 6, recovery: 10, knockback: 6,  hitstop: 55,  meter: 9 },
  },
};

export const FIGHTERS = {
  brine: {
    id: 'brine', name: 'BRINE', title: 'the Crane-Operator',
    width: 92, height: 168, crouchHeight: 108, walkSpeed: 3.1, jumpVel: -15.5,
    hp: 100, body: COLOURS.brineBody, trim: COLOURS.brineTrim, skin: COLOURS.brineSkin,
  },
  sable: {
    id: 'sable', name: 'SABLE', title: 'the Shadow-Cat Fencer',
    width: 56, height: 208, crouchHeight: 128, walkSpeed: 4.6, jumpVel: -16.5,
    hp: 100, body: COLOURS.sableBody, trim: COLOURS.sableTrim, skin: COLOURS.sableSkin,
  },
};

export const CHIP_RATE = 0.2;   // blocked hits still deal 20% as chip damage
export const BLOCKSTUN = 10;    // frames of blockstun
export const HITSTUN_PER_DMG = 1.1;
export const METER_ON_TAKE = 0.5; // meter gained per point of damage taken
