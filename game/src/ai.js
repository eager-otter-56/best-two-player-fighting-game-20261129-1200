// ai.js — CPU opponent for VS CPU mode.
// One job: a simple readable AI (approach, block, mix light/heavy, special when full).

import { startAttack } from './fighter.js';

export function createAI() {
  return { nextThink: 0, plan: 'approach', planUntil: 0 };
}

// Returns an input snapshot shaped like input.js fighterInput, for the CPU fighter.
export function aiInput(ai, me, foe, now) {
  const out = { forward: false, back: false, jump: false, crouch: false, light: false, heavy: false, special: false, blocking: false };
  if (me.state === 'hitstun' || me.state === 'blockstun' || me.state === 'ko' || me.state === 'attack') return out;
  const dist = Math.abs(foe.x - me.x);
  if (now >= ai.planUntil) {
    // Pick a fresh plan every 300–700ms.
    ai.planUntil = now + 300 + Math.random() * 400;
    if (foe.state === 'attack' && dist < 200 && Math.random() < 0.45) ai.plan = 'block';
    else if (me.meter >= 100 && dist < 320 && Math.random() < 0.6) ai.plan = 'special';
    else if (dist > 150) ai.plan = 'approach';
    else ai.plan = Math.random() < 0.55 ? 'light' : 'heavy';
    if (dist > 260 && Math.random() < 0.2) ai.plan = 'jump';
  }
  if (ai.plan === 'block') { out.back = true; out.blocking = true; return out; }
  if (ai.plan === 'approach') { out.forward = true; return out; }
  if (ai.plan === 'jump') { out.forward = true; out.jump = true; return out; }
  if (ai.plan === 'special') { out.special = true; return out; }
  // In range: strike, then back off to re-plan.
  if (dist < 160) {
    if (ai.plan === 'light') out.light = true;
    else out.heavy = true;
    ai.planUntil = now + 120;
  } else {
    out.forward = true;
  }
  return out;
}

// Apply a CPU input snapshot to a fighter (same effects as a human pressing keys).
export function applyInput(f, inp, foe) {
  f.blocking = inp.blocking || (inp.back && f.onGround && f.state !== 'attack');
  if (f.state === 'hitstun' || f.state === 'blockstun' || f.state === 'ko' || f.state === 'attack') return;
  if (inp.jump && f.onGround) {
    f.vy = f.def.jumpVel; f.onGround = false; f.state = 'jump'; f.stateT = 0;
    return;
  }
  if (inp.light) { startAttack(f, 'light'); return; }
  if (inp.heavy) { startAttack(f, 'heavy'); return; }
  if (inp.special) { startAttack(f, 'special'); return; }
  if (inp.crouch) { f.state = 'crouch'; return; }
  if (inp.forward || inp.back) {
    const dir = inp.forward ? f.facing : -f.facing;
    f.x += dir * f.def.walkSpeed;
    f.state = 'walk';
    return;
  }
  if (f.state !== 'jump') f.state = 'idle';
}
