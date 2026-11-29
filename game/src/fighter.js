// fighter.js — fighter state, physics and animation states.
// One job: one fighter's body in the world (position, velocity, state, timers).

import { FIGHTERS, GROUND_Y, MOVES } from './config.js';

export function createFighter(id, x, facing) {
  const def = FIGHTERS[id];
  return {
    id, def,
    x, y: GROUND_Y, vx: 0, vy: 0, facing,
    hp: def.hp, meter: 0,
    state: 'idle', // idle | walk | crouch | jump | attack | hitstun | blockstun | ko | win
    stateT: 0,
    move: null, moveT: 0, moveHasHit: false,
    buffer: null, // {kind, frames} — attack pressed during recovery, retried briefly
    roundsWon: 0,
    blocking: false,
    onGround: true,
    animT: 0,
    flash: 0, // white hit-flash frames
    dashVx: 0,
  };
}

export function fighterHeight(f) {
  return f.state === 'crouch' ? f.def.crouchHeight : f.def.height;
}

export function hurtbox(f) {
  const h = fighterHeight(f);
  return { x: f.x - f.def.width / 2, y: f.y - h, w: f.def.width, h };
}

// Start an attack. Returns false when the fighter cannot act.
export function startAttack(f, kind) {
  if (f.state === 'hitstun' || f.state === 'blockstun' || f.state === 'ko') return false;
  if (f.state === 'attack') return false;
  const table = MOVES[f.id];
  let move = table[kind];
  if (!move) return false;
  if (kind === 'special' && f.meter < 100) return false;
  if (!f.onGround) move = table.air;
  if (kind === 'special') f.meter = 0;
  f.move = move;
  f.moveT = 0;
  f.moveHasHit = false;
  f.state = 'attack';
  f.stateT = 0;
  if (kind === 'special' && move.dash) f.dashVx = move.dash * f.facing;
  if (kind === 'special' && move.leap) { f.vy = move.leap; f.onGround = false; f.dashVx = 7 * f.facing; }
  return true;
}

export function attackPhase(f) {
  if (f.state !== 'attack' || !f.move) return null;
  const m = f.move;
  if (f.moveT < m.startup) return 'startup';
  if (f.moveT < m.startup + m.active) return 'active';
  if (f.moveT < m.startup + m.active + m.recovery) return 'recovery';
  return 'done';
}

export function isAttacking(f) { return f.state === 'attack'; }
export function canAct(f) {
  return f.state !== 'hitstun' && f.state !== 'blockstun' && f.state !== 'attack' && f.state !== 'ko';
}

export function takeHit(f, dmg, knockback, hitstop, isBlock) {
  if (isBlock) {
    const chip = Math.max(1, Math.round(dmg * 0.2));
    f.hp = Math.max(0, f.hp - chip);
    f.state = 'blockstun';
    f.stateT = 0;
    f.blockstun = 10;
    f.vx = knockback * 0.4 * f.facing * -1;
    f.meter = Math.min(100, f.meter + dmg * 0.5);
  } else {
    f.hp = Math.max(0, f.hp - dmg);
    f.state = 'hitstun';
    f.stateT = 0;
    f.hitstun = Math.round(dmg * 1.1) + 6;
    f.vx = knockback * f.facing * -1;
    f.flash = 6;
    f.meter = Math.min(100, f.meter + dmg * 0.5);
    if (f.hp <= 0) { f.state = 'ko'; f.stateT = 0; }
  }
}

export function stepFighter(f, dt) {
  f.animT += dt;
  if (f.flash > 0) f.flash -= 1;
  // Attack timer advances the move through startup / active / recovery.
  if (f.state === 'attack') {
    f.moveT += 1;
    if (attackPhase(f) === 'done') {
      f.state = 'idle'; f.stateT = 0; f.move = null; f.dashVx = 0;
    }
  }
  if (f.state === 'hitstun') {
    f.stateT += 1;
    if (f.stateT >= (f.hitstun || 10)) { f.state = 'idle'; f.stateT = 0; }
  }
  if (f.state === 'blockstun') {
    f.stateT += 1;
    if (f.stateT >= (f.blockstun || 10)) { f.state = 'idle'; f.stateT = 0; }
  }
  // Special dash momentum.
  if (f.dashVx !== 0) {
    f.x += f.dashVx;
    f.dashVx *= 0.86;
    if (Math.abs(f.dashVx) < 0.5) f.dashVx = 0;
  }
  // Gravity + ground.
  if (!f.onGround) {
    f.vy += 0.85;
    f.y += f.vy;
    if (f.y >= GROUND_Y) { f.y = GROUND_Y; f.vy = 0; f.onGround = true; if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; } }
  }
  f.x += f.vx;
  f.vx *= 0.8;
  if (Math.abs(f.vx) < 0.1) f.vx = 0;
  // Stage bounds.
  f.x = Math.max(70, Math.min(1210, f.x));
}
