// Fighter state machine: idle / walk / crouch / jump / attack / hit / blockstun / ko.
// One instance per side; the fighter knows its own move table and facing.

import { FIGHTERS, MOVES, VIEW, CHIP } from './config.js';
import { sfx } from './audio.js';

export class Fighter {
  constructor(id, x, facing) {
    const def = FIGHTERS[id];
    this.id = id;
    this.def = def;
    this.moves = MOVES[id];
    this.x = x;
    this.y = VIEW.GROUND_Y; // feet position
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // +1 faces right, -1 faces left
    this.hp = def.hp;
    this.displayHp = def.hp; // ghost/chip bar drains toward hp
    this.meter = 0;
    this.state = 'idle'; // idle|walk|crouch|jump|attack|hit|blockstun|ko|win
    this.stateT = 0;
    this.attack = null; // {kind, move, t, hasHit}
    this.blocking = false;
    this.airborne = false;
    this.hitFlash = 0;
    this.walkPhase = 0;
    this.roundsWon = 0;
    this.koPose = 0;
  }

  get width() { return this.state === 'crouch' ? this.def.width * 1.15 : this.def.width; }
  get height() { return this.state === 'crouch' ? this.def.crouchHeight : this.def.height; }
  get top() { return this.y - this.height; }
  get cx() { return this.x; }

  reset(x, facing) {
    this.x = x; this.y = VIEW.GROUND_Y; this.vx = 0; this.vy = 0;
    this.facing = facing; this.hp = this.def.hp; this.displayHp = this.def.hp;
    this.meter = 0; this.state = 'idle'; this.stateT = 0; this.attack = null;
    this.blocking = false; this.airborne = false; this.hitFlash = 0; this.koPose = 0;
  }

  startAttack(kind) {
    if (this.state === 'ko' || this.state === 'win') return false;
    if (this.state === 'attack' || this.state === 'hit' || this.state === 'blockstun') return false;
    const move = this.moves[kind];
    if (!move) return false;
    if (kind === 'special') {
      if (this.meter < 100) return false;
      this.meter = 0;
      sfx.special();
    } else {
      sfx.swing();
    }
    this.attack = { kind, move, t: 0, hasHit: false };
    this.state = 'attack';
    this.stateT = 0;
    return true;
  }

  takeHit(move, kind, attacker, blocked) {
    if (this.state === 'ko') return null;
    if (blocked) {
      const chip = CHIP[kind] ?? 1;
      this.hp = Math.max(0, this.hp - chip);
      this.state = 'blockstun';
      this.stateT = 0;
      this.attack = null;
      this.vx = 5 * attacker.facing;
      sfx.block();
      return { blocked: true, chip, damage: chip };
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.meter = Math.max(0, Math.min(100, this.meter + 6));
    // move.meter is a gain for normal moves; specials carry -100 as their
    // cost, already paid at cast time — never let it drive meter negative.
    attacker.meter = Math.min(100, attacker.meter + Math.max(0, move.meter));
    this.state = 'hit';
    this.stateT = 0;
    this.attack = null;
    this.hitFlash = 6;
    this.vx = move.push * attacker.facing;
    if (this.hp <= 0) { this.state = 'ko'; this.koPose = 1; sfx.ko(); }
    else if (move.damage >= 10) sfx.hitHeavy();
    else sfx.hitLight();
    return { blocked: false, damage: move.damage };
  }

  update(ctrl, foe, dt) {
    this.stateT += dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    // Ghost HP bar drains toward real HP.
    if (this.displayHp > this.hp) this.displayHp = Math.max(this.hp, this.displayHp - 0.25 * dt);

    // Horizontal knockback decays.
    this.x += this.vx;
    this.vx *= 0.86;
    if (Math.abs(this.vx) < 0.2) this.vx = 0;

    // Gravity / jumping.
    if (this.airborne) {
      this.vy += this.def.gravity;
      this.y += this.vy;
      if (this.y >= VIEW.GROUND_Y) {
        this.y = VIEW.GROUND_Y; this.vy = 0; this.airborne = false;
        if (this.state === 'jump') { this.state = 'idle'; this.stateT = 0; }
      }
    }

    if (this.state === 'ko' || this.state === 'win') return;
    if (this.state === 'hit') {
      if (this.stateT > (this.hp <= 0 ? 9999 : 16)) { this.state = 'idle'; this.stateT = 0; }
      return;
    }
    if (this.state === 'blockstun') {
      if (this.stateT > 10) { this.state = 'idle'; this.stateT = 0; }
      return;
    }
    if (this.state === 'attack' && this.attack) {
      this.attack.t += dt;
      const m = this.attack.move;
      const total = m.startup + m.active + m.recovery;
      if (this.attack.t >= total) {
        this.attack = null;
        this.state = this.airborne ? 'jump' : 'idle';
        this.stateT = 0;
      }
      return;
    }

    // Face the foe.
    this.facing = foe.x >= this.x ? 1 : -1;
    this.blocking = !!(ctrl && ctrl.blocking && !this.airborne);

    if (!ctrl) return;
    if (ctrl.jump && !this.airborne && this.state !== 'crouch') {
      this.airborne = true;
      this.vy = this.def.jumpVel;
      this.state = 'jump';
      this.stateT = 0;
      sfx.jump();
      return;
    }
    if (this.airborne) {
      this.state = 'jump';
      // Air attacks are allowed while jumping (light or heavy = air move).
      if (ctrl.light || ctrl.heavy) { if (this.startAttack('air')) return; }
      return;
    }

    if (ctrl.special) { if (this.startAttack('special')) return; }
    if (ctrl.heavy) { if (this.startAttack('heavy')) return; }
    if (ctrl.light) { if (this.startAttack('light')) return; }

    if (ctrl.crouch) {
      this.state = 'crouch';
      // ctrl.move is facing-relative: +1 = toward the foe.
      this.x += ctrl.move * this.facing * this.def.walkSpeed * 0.4;
    } else if (ctrl.move !== 0) {
      this.state = 'walk';
      this.walkPhase += dt * 0.32;
      // ctrl.move is facing-relative: +1 = toward the foe.
      // Blocking while walking back is slow — you cannot just stroll out
      // of a heavy's range while holding block.
      const speedMul = this.blocking ? 0.35 : 1;
      this.x += ctrl.move * this.facing * this.def.walkSpeed * speedMul;
    } else {
      this.state = 'idle';
    }
  }

  // Attack is in its active window right now.
  get activeMove() {
    if (this.state !== 'attack' || !this.attack) return null;
    const a = this.attack;
    if (a.t >= a.move.startup && a.t < a.move.startup + a.move.active) return a;
    return null;
  }
}
