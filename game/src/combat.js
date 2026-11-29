// combat.js — hitbox/hurtbox resolution, hitstop, sparks, meter.
// One job: decide when an attack lands and what it does to both fighters.

import { attackPhase, takeHit } from './fighter.js';

export function createCombat() {
  return {
    sparks: [],      // {x, y, vx, vy, life, maxLife, color, size}
    hitstop: 0,      // frames both fighters freeze
    shake: 0,        // screen shake magnitude (px)
    shakeT: 0,
    floaters: [],    // damage numbers {x, y, text, life, color}
  };
}

export function attackHitbox(f) {
  if (!f.move || attackPhase(f) !== 'active') return null;
  const m = f.move;
  const reach = m.range;
  const h = f.def.height * 0.75;
  const x0 = f.facing === 1 ? f.x : f.x - reach;
  return { x: x0, y: f.y - h, w: reach, h: h * 0.8 };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function spawnSparks(c, x, y, color, n, speed, sizeMul) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (speed || 6) * (0.4 + Math.random() * 0.8);
    // Scatter the burst at spawn, so a frozen screenshot pose still shows a
    // spread of sparks (they only drift apart while the game steps).
    const r0 = Math.random() * 26;
    c.sparks.push({
      x: x + Math.cos(a) * r0, y: y + Math.sin(a) * r0,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2,
      life: 14 + Math.random() * 10, maxLife: 24,
      color, size: (2 + Math.random() * 4) * (sizeMul || 1),
    });
  }
}

export function addFloater(c, x, y, text, color) {
  c.floaters.push({ x, y, text, life: 40, color });
}

// Resolve one attacker's active hitbox against the defender. Returns 'hit' | 'block' | null.
export function resolveHit(c, attacker, defender) {
  if (attacker.moveHasHit) return null;
  const hb = attackHitbox(attacker);
  if (!hb) return null;
  const hurt = {
    x: defender.x - defender.def.width / 2, y: defender.y - fighterH(defender),
    w: defender.def.width, h: fighterH(defender),
  };
  if (!boxesOverlap(hb, hurt)) return null;
  attacker.moveHasHit = true;
  const m = attacker.move;
  const hx = defender.x - attacker.facing * (defender.def.width / 2 + 4);
  const hy = defender.y - fighterH(defender) * 0.6;
  const blocked = defender.blocking && defender.onGround && defender.state !== 'hitstun';
  if (blocked) {
    takeHit(defender, m.damage, m.knockback, m.hitstop, true);
    spawnSparks(c, hx, hy, '#57b6ff', 14, 7);
    addFloater(c, hx, hy - 30, 'BLOCK', '#57b6ff');
    c.hitstop = Math.max(c.hitstop, 3);
    if (m.meter > 0) attacker.meter = Math.min(100, attacker.meter + m.meter * 0.5);
    return 'block';
  }
  takeHit(defender, m.damage, m.knockback, m.hitstop, false);
  spawnSparks(c, hx, hy, '#ffb02e', 22, 9);
  addFloater(c, hx, hy - 30, String(m.damage), '#ffb02e');
  c.hitstop = Math.max(c.hitstop, Math.round(m.hitstop / 16.7));
  c.shake = m.damage >= 10 ? 7 : 3;
  c.shakeT = 8;
  // Specials cost the whole meter (meter: -100 in the table), so only
  // positive meter values are ever gained on a hit — meter never goes negative.
  if (m.meter > 0) attacker.meter = Math.min(100, attacker.meter + m.meter);
  return 'hit';
}

function fighterH(f) {
  return f.state === 'crouch' ? f.def.crouchHeight : f.def.height;
}

export function stepCombat(c) {
  if (c.hitstop > 0) c.hitstop -= 1;
  if (c.shakeT > 0) { c.shakeT -= 1; if (c.shakeT === 0) c.shake = 0; }
  for (const s of c.sparks) {
    s.x += s.vx; s.y += s.vy; s.vy += 0.35; s.life -= 1;
  }
  c.sparks = c.sparks.filter((s) => s.life > 0);
  for (const fl of c.floaters) { fl.y -= 1.2; fl.life -= 1; }
  c.floaters = c.floaters.filter((fl) => fl.life > 0);
}

// Push fighters apart when their bodies overlap (no walking through each other).
export function separate(a, b) {
  const minDist = (a.def.width + b.def.width) / 2 + 4;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minDist && Math.abs(a.y - b.y) < 120) {
    const push = (minDist - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x -= push * dir;
    b.x += push * dir;
    a.x = Math.max(70, Math.min(1210, a.x));
    b.x = Math.max(70, Math.min(1210, b.x));
  }
}
