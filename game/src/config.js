// config.js — balance table, stage constants, fighter definitions for Tide & Tail: Harbour Clash.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const FLOOR_Y = 692;
export const STAGE_MIN_X = 70;
export const STAGE_MAX_X = 1210;
export const ROUND_TIME = 99;
export const WINS_NEEDED = 2;
export const GRAVITY = 0.82;
export const METER_MAX = 100;

// Frame data per move: range (px), damage, startup / active / recovery frames at 60fps,
// hitstop frames, pushback px, forward lunge px per frame during startup+active.
export const FIGHTERS = [
  {
    id: 'brine',
    name: 'BRINE',
    classLabel: 'HOOK BRAWLER',
    walkSpeed: 4.4,
    jumpVel: -14.2,
    height: 356,
    halfWidth: 46,
    colors: {
      main: '#159a8c', shade: '#0d6e64', accent: '#ff8c1a', skin: '#f2c79b',
      dark: '#12333d', pants: '#274b63', weapon: '#cfd8dc', glow: '#ffd54a',
    },
    moves: {
      light:   { name: 'Dockhand Jab',   range: 108, damage: 5,  startup: 5,  active: 4, recovery: 11, hitstop: 3, push: 5,  lunge: 1.6, meterGain: 9 },
      heavy:   { name: 'Crane Hook',     range: 148, damage: 13, startup: 16, active: 5, recovery: 27, hitstop: 6, push: 15, lunge: 4.4, meterGain: 14 },
      air:     { name: 'Drop Anchor',    range: 120, damage: 9,  startup: 6,  active: 6, recovery: 14, hitstop: 4, push: 9,  lunge: 0,   meterGain: 10 },
      special: { name: 'Harbour Chain',  range: 0,   damage: 16, startup: 14, active: 8, recovery: 30, hitstop: 6, push: 20, lunge: 0,   meterGain: 0, projectileSpeed: 9 },
    },
  },
  {
    id: 'sable',
    name: 'SABLE',
    classLabel: 'FOIL FENCER',
    walkSpeed: 6.2,
    jumpVel: -15.4,
    height: 396,
    halfWidth: 34,
    colors: {
      main: '#7b4fd0', shade: '#55339c', accent: '#e8ff47', skin: '#3a3350',
      dark: '#1d1430', pants: '#2c1e4f', weapon: '#e8ff47', glow: '#e8ff47',
    },
    moves: {
      light:   { name: 'Tail Flick',    range: 132, damage: 4,  startup: 4,  active: 4, recovery: 8,  hitstop: 3, push: 4,  lunge: 3.4, meterGain: 9 },
      heavy:   { name: 'Lantern Slash', range: 168, damage: 10, startup: 12, active: 5, recovery: 20, hitstop: 5, push: 12, lunge: 3.0, meterGain: 14 },
      air:     { name: 'Moon Swipe',    range: 140, damage: 8,  startup: 5,  active: 6, recovery: 12, hitstop: 4, push: 8,  lunge: 0,   meterGain: 10 },
      special: { name: 'Lantern Bolt',  range: 0,   damage: 15, startup: 12, active: 8, recovery: 26, hitstop: 6, push: 18, lunge: 0,   meterGain: 0, projectileSpeed: 11 },
    },
  },
];

export const CHIP = { light: 1, heavy: 2, air: 1, special: 3 };
export const INTRO_ROUND_FRAMES = 34;
export const INTRO_FIGHT_FRAMES = 16;
export const DASH_FRAMES = 11;
export const DASH_WINDOW_MS = 250;
