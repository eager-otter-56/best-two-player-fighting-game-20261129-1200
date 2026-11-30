// Combat resolution: range checks, blocking, projectiles, hitstop,
// screen shake, sparks. Pure logic — render.js draws the effects.

import { VIEW } from './config.js';

export function makeCombat() {
  return {
    projectiles: [],
    sparks: [],       // {x, y, t, life, big, block}
    hitstop: 0,       // frames of freeze remaining
    shake: 0,         // px of screen shake
    shakeT: 0,
    floats: [],       // damage numbers {x, y, text, t, color}
  };
}

function overlapX(a, b, range) {
  // Distance from the attacker's centre to the defender's near edge.
  const dir = a.facing;
  const front = dir === 1 ? b.x - b.width / 2 : b.x + b.width / 2;
  const dist = dir === 1 ? front - a.x : a.x - front;
  return dist <= range && dist >= -40;
}

export function resolveMelee(c, attacker, defender) {
  const act = attacker.activeMove;
  if (!act || act.hasHit) return;
  const move = act.move;
  // Specials are projectile-only: their melee window must not double-hit.
  if (move.projectile) return;
  const verticalOk = Math.abs(attacker.y - defender.y) < 260;
  if (!verticalOk) return;
  if (!overlapX(attacker, defender, move.range)) return;
  act.hasHit = true;

  const blocked = defender.blocking && !defender.airborne;
  const res = defender.takeHit(move, act.kind, attacker, blocked);
  if (!res) return;
  const hx = defender.x - defender.facing * (defender.width / 2 + 6);
  const hy = defender.y - defender.height * 0.55;
  spawnSpark(c, hx, hy, move.damage >= 10, blocked);
  if (!blocked) {
    c.floats.push({ x: hx, y: hy - 30, text: String(move.damage), t: 0, color: '#ffd23e' });
    c.hitstop = move.hitstop;
    c.shake = move.damage >= 10 ? 9 : 4;
    c.shakeT = 8;
  } else {
    c.floats.push({ x: hx, y: hy - 30, text: 'BLOCK', t: 0, color: '#4db8ff' });
    c.hitstop = 2;
    c.shake = 2; c.shakeT = 4;
  }
}

export function spawnProjectile(c, owner) {
  c.projectiles.push({
    x: owner.x + owner.facing * (owner.width / 2 + 20),
    y: owner.y - owner.height * 0.55,
    vx: owner.facing * owner.moves.special.projSpeed,
    owner, t: 0, big: true,
  });
}

export function updateProjectiles(c, p1, p2, dt) {
  for (const p of c.projectiles) {
    p.t += dt;
    p.x += p.vx;
    const foe = p.owner === p1 ? p2 : p1;
    const hit = Math.abs(p.x - foe.x) < foe.width / 2 + 26 && Math.abs(p.y - (foe.y - foe.height / 2)) < foe.height / 2 + 30;
    if (hit && foe.state !== 'ko') {
      const move = p.owner.moves.special;
      const blocked = foe.blocking && !foe.airborne;
      const res = foe.takeHit(move, 'special', p.owner, blocked);
      spawnSpark(c, p.x, p.y, true, blocked);
      c.hitstop = blocked ? 2 : move.hitstop;
      c.shake = blocked ? 3 : 10; c.shakeT = 9;
      p.dead = true;
    }
    if (p.x < -80 || p.x > VIEW.W + 80 || p.t > 240) p.dead = true;
  }
  c.projectiles = c.projectiles.filter((p) => !p.dead);
}

export function spawnSpark(c, x, y, big, block) {
  c.sparks.push({ x, y, t: 0, life: big ? 16 : 10, big, block });
}

export function updateEffects(c, dt) {
  if (c.hitstop > 0) c.hitstop -= dt;
  if (c.shakeT > 0) { c.shakeT -= dt; if (c.shakeT <= 0) c.shake = 0; }
  for (const s of c.sparks) s.t += dt;
  c.sparks = c.sparks.filter((s) => s.t < s.life);
  for (const f of c.floats) { f.t += dt; f.y -= 0.9; }
  c.floats = c.floats.filter((f) => f.t < 40);
}

export function shakeOffset(c) {
  if (c.shake <= 0) return { x: 0, y: 0 };
  return {
    x: (Math.random() - 0.5) * c.shake,
    y: (Math.random() - 0.5) * c.shake * 0.6,
  };
}
