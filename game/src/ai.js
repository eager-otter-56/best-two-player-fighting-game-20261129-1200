// Simple, readable CPU opponent: approaches, pokes, blocks sometimes,
// mixes light and heavy, jumps in occasionally, uses its special at full meter.

export function makeAi() {
  return { think: 0, plan: 'approach', planT: 0, seed: Math.random() * 1000 };
}

export function aiControls(ai, self, foe, dt) {
  ai.think -= dt;
  ai.planT -= dt;
  const dist = Math.abs(foe.x - self.x);
  const dirTo = foe.x > self.x ? 1 : -1; // world direction toward foe
  const facing = self.facing; // +1 faces right
  const towardKey = dirTo === facing ? 'forward' : 'back';

  if (ai.planT <= 0) {
    const r = Math.random();
    if (dist > 260) ai.plan = r < 0.75 ? 'approach' : 'jumpin';
    else if (dist > 150) ai.plan = r < 0.5 ? 'approach' : 'poke';
    else ai.plan = r < 0.4 ? 'poke' : r < 0.65 ? 'heavy' : r < 0.85 ? 'block' : 'retreat';
    ai.planT = 18 + Math.random() * 30;
  }

  const out = {
    move: 0, forward: false, back: false, jump: false, crouch: false,
    blocking: false, light: false, heavy: false, special: false,
  };

  if (ai.plan === 'approach') { out.move = 1; out.forward = true; }
  if (ai.plan === 'retreat') { out.move = -1; out.back = true; }
  if (ai.plan === 'jumpin') {
    out.move = 1; out.forward = true;
    if (ai.think <= 0 && dist < 320) { out.jump = true; ai.think = 50; }
    if (self.airborne && dist < 170 && ai.think <= 0) { out.heavy = true; ai.think = 40; }
  }
  if (ai.plan === 'poke') {
    if (dist > 150) { out.move = 1; out.forward = true; }
    else if (ai.think <= 0) { out.light = true; ai.think = 26 + Math.random() * 20; }
  }
  if (ai.plan === 'heavy') {
    if (dist > 150) { out.move = 1; out.forward = true; }
    else if (ai.think <= 0) { out.heavy = true; ai.think = 45 + Math.random() * 25; }
  }
  if (ai.plan === 'block') {
    out.back = true; out.blocking = true; out.move = -1;
    if (ai.think <= 0 && Math.random() < 0.3) { out.light = true; ai.think = 30; }
  }
  // Special the moment the meter is full and the foe is in front.
  if (self.meter >= 100 && dist < 700 && ai.think <= 0) {
    out.special = true; ai.think = 60;
  }
  // Occasional crouch poke.
  if (ai.plan === 'poke' && Math.random() < 0.02) out.crouch = true;
  return out;
}
