// Hit resolution and fight effects: attack boxes against body boxes,
// blocks and chip damage, projectiles, hit sparks, hitstop and screen shake.

export class Effects {
  constructor() {
    this.particles = [];
    this.projectiles = [];
    this.hitstop = 0;
    this.shake = 0;
  }

  reset() {
    this.particles = [];
    this.projectiles = [];
    this.hitstop = 0;
    this.shake = 0;
  }

  sparks(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * power;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
        life: 14 + Math.random() * 12, maxLife: 26,
        size: 3 + Math.random() * 6, color,
      });
    }
  }

  fireProjectile(owner) {
    const mv = owner.def.moves.special;
    this.projectiles.push({
      x: owner.frontX + owner.facing * 12,
      y: owner.y - owner.def.height * 0.62,
      vx: owner.facing * mv.projectileSpeed,
      owner, move: mv, life: 200,
    });
  }

  update() {
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.shake > 0) this.shake *= 0.82;
    if (this.shake < 0.15) this.shake = 0;
  }
}

function boxesOverlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
}

// Resolve one fighter's attack against the other. Returns an event string
// ('hit' | 'block' | 'specialHit' | 'specialBlock') or null.
export function resolveAttack(attacker, defender, fx) {
  if (defender.state === 'ko') return null;

  // Projectile specials travel on their own timeline.
  if (attacker.state === 'attack' && attacker.attack && attacker.attack.key === 'special') {
    const mv = attacker.attack.move;
    if (!attacker.attack.fired && attacker.attack.t === mv.startup) {
      attacker.attack.fired = true;
      fx.fireProjectile(attacker);
      return 'specialCast';
    }
  }

  const box = attacker.attackBox();
  if (!box || attacker.attack.hasHit) return null;
  if (!boxesOverlap(box, defender.bodyBox())) return null;

  attacker.attack.hasHit = true;
  const blocked = !!defender.blocking && defender.grounded;
  const hitX = defender.x - defender.facing * (defender.def.width / 2);
  const hitY = defender.y - defender.def.height * 0.62;
  finishHit(attacker, defender, box.move, blocked, fx, hitX, hitY);
  return blocked ? 'block' : 'hit';
}

// Projectiles are tested separately so they can fly past a spent attack.
export function resolveProjectiles(fx, fighters) {
  const events = [];
  for (const pr of fx.projectiles) {
    pr.x += pr.vx;
    pr.life--;
    const target = fighters.find((f) => f !== pr.owner);
    if (target && target.state !== 'ko') {
      const b = target.bodyBox();
      if (pr.x > b.x0 - 8 && pr.x < b.x1 + 8 && pr.y > b.y0 && pr.y < b.y1) {
        const blocked = !!target.blocking && target.grounded;
        finishHit(pr.owner, target, pr.move, blocked, fx, pr.x, pr.y);
        events.push(blocked ? 'specialBlock' : 'specialHit');
        pr.life = 0;
      }
    }
    // Opposing projectiles cancel in a flash.
    for (const other of fx.projectiles) {
      if (other !== pr && other.life > 0 && Math.abs(other.x - pr.x) < 16) {
        fx.sparks(pr.x, pr.y, '#ffffff', 12, 6);
        pr.life = 0; other.life = 0;
      }
    }
  }
  fx.projectiles = fx.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < 1320);
  return events;
}

function finishHit(attacker, defender, move, blocked, fx, hitX, hitY) {
  defender.takeHit(move, attacker.facing, blocked);
  attacker.meter = Math.min(100, attacker.meter + move.meter);
  defender.meter = Math.min(100, defender.meter + (blocked ? 3 : 6));
  fx.hitstop = blocked ? 3 : move.hitstop;
  fx.shake = blocked ? 3 : (move.damage >= 13 ? 11 : move.damage >= 10 ? 8 : 5);
  if (blocked) {
    fx.sparks(hitX, hitY, '#57b6ff', 12, 7);
  } else if (move.damage >= 15) {
    fx.sparks(hitX, hitY, '#ffb347', 24, 11);
    fx.sparks(hitX, hitY, '#ff7d1c', 14, 8);
  } else {
    fx.sparks(hitX, hitY, '#ffb347', 16, 8);
    fx.sparks(hitX, hitY, '#ffe9a8', 8, 6);
  }
}
