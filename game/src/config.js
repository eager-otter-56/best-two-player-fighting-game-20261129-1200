// Tide & Tail: Harbour Clash — tuning tables and shared constants.
// Every number that decides how the game feels lives in this one file:
// stage geometry, round rules, per-fighter bodies and per-move frame data.

export const VIEW = { w: 1280, h: 800, floorY: 646 };

export const ROUND = {
  timeSeconds: 99,
  winsNeeded: 2,          // best of 3 rounds
  introRoundFrames: 34,   // "ROUND n" card — kept short for tempo
  introFightFrames: 16,   // "FIGHT!" card
  koBannerFrames: 132,    // how long the K.O. moment breathes
};

export const TEMPO = {
  dashWindowMs: 250,      // second tap must land inside this window
  dashFrames: 11,         // ~180 ms of dash at 60 fps
  dashSpeedMult: 3,       // dash speed = walk speed * this
};

// Move fields: range (px of reach past the body's front edge), damage,
// startup / active / recovery in 60 fps frames, hitstop (freeze frames on
// connect), push (knockback px), meter gained by the attacker on connect,
// chip (damage through a block), lunge (forward px/frame while attacking).
export const FIGHTERS = {
  brine: {
    id: 'brine',
    name: 'BRINE',
    epithet: 'the harbour crane-operator',
    height: 348,
    width: 148,
    hp: 100,
    walk: 4.4,
    jumpVel: -14.6,
    gravity: 0.78,
    colors: {
      main: '#12b5a5', dark: '#0a6e66', accent: '#ff7d1c',
      skin: '#e8b08a', trim: '#ffd23e', flash: '#ffffff',
    },
    moves: {
      light:   { name: 'Dockhand Jab',   range: 108, damage: 5,  startup: 5,  active: 4, recovery: 11, hitstop: 4, push: 7,  meter: 8,  chip: 1, lunge: 2.2 },
      heavy:   { name: 'Crane Hook',     range: 148, damage: 13, startup: 16, active: 5, recovery: 27, hitstop: 8, push: 17, meter: 13, chip: 2, lunge: 4.4 },
      air:     { name: 'Drop Anchor',    range: 120, damage: 9,  startup: 6,  active: 6, recovery: 14, hitstop: 6, push: 11, meter: 10, chip: 1, lunge: 1.6 },
      special: { name: 'Harbour Chain',  range: 0,   damage: 16, startup: 14, active: 8, recovery: 30, hitstop: 9, push: 22, meter: 0,  chip: 3, lunge: 0, projectileSpeed: 9 },
    },
  },
  sable: {
    id: 'sable',
    name: 'SABLE',
    epithet: 'the shadow-cat fencer',
    height: 398,
    width: 84,
    hp: 100,
    walk: 6.2,
    jumpVel: -15.8,
    gravity: 0.78,
    colors: {
      main: '#7b4dff', dark: '#3d2470', accent: '#e8ff47',
      skin: '#241b38', trim: '#e8ff47', flash: '#ffffff',
    },
    moves: {
      light:   { name: 'Tail Flick',    range: 132, damage: 4,  startup: 4,  active: 4, recovery: 8,  hitstop: 4, push: 6,  meter: 8,  chip: 1, lunge: 3.4 },
      heavy:   { name: 'Lantern Slash', range: 168, damage: 10, startup: 12, active: 5, recovery: 20, hitstop: 7, push: 14, meter: 12, chip: 2, lunge: 3.0 },
      air:     { name: 'Moon Swipe',    range: 140, damage: 8,  startup: 5,  active: 6, recovery: 12, hitstop: 5, push: 10, meter: 10, chip: 1, lunge: 2.0 },
      special: { name: 'Lantern Bolt',  range: 0,   damage: 15, startup: 12, active: 8, recovery: 26, hitstop: 9, push: 20, meter: 0,  chip: 3, lunge: 0, projectileSpeed: 11 },
    },
  },
};

export const STAGE = {
  skyTop: '#0b1030',
  skyMid: '#1a1440',
  skyLow: '#2c1a4d',
  water: '#101c3f',
  floor: '#241a33',
  floorLine: '#3a2a55',
};
