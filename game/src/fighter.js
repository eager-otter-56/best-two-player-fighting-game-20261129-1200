// One fighter's body and state machine: standing, walking, crouching,
// jumping, dashing, attacking, stunned, blocking, fallen, victorious.
// Tempo lives here: fast walk speeds, a double-tap dash with afterimages,
// and attacks that lunge forward so they close distance as they swing.

import { VIEW, TEMPO } from './config.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.homeX = x;
    this.reset(x, facing);
  }

  reset(x, facing) {
    this.x = x;
    this.y = VIEW.floorY;          // y is the feet line
    this.vy = 0;
    this.facing = facing;          // +1 faces right, -1 faces left
    this.hp = this.def.hp;
    this.ghostHp = this.def.hp;    // delayed white bar trails behind hp
    this.ghostDelay = 0;
    this.meter = 0;
    this.state = 'idle';           // idle|dash|attack|hit|block|ko|win
    this.stateT = 0;
    this.attack = null;            // { key, move, t, hasHit }
    this.buffered = null;          // attack pressed slightly early, kept briefly
    this.bufferT = 0;
    this.dashT = 0;
    this.dashDir = 0;
    this.afterimages = [];         // { x, y, facing, ttl }
    this.flashT = 0;               // white hit-flash frames left
    this.crouching = false;
    this.roundsWon = this.roundsWon || 0;
  }

  get grounded() { return this.y >= VIEW.floorY; }
  get busy() { return this.state === 'attack' || this.state === 'hit' || this.state === 'block'; }
  get top() { return this.y - this.def.height * (this.crouching ? 0.78 : 1); }
  get frontX() { return this.x + this.facing * (this.def.width / 2); }

  bodyBox() {
    const h = this.def.height * (this.crouching ? 0.78 : 1);
    return { x0: this.x - this.def.width / 2, x1: this.x + this.def.width / 2, y0: this.y - h, y1: this.y };
  }

  // The live hitbox of the current attack, or null outside active frames.
  attackBox() {
    if (this.state !== 'attack' || !this.attack) return null;
    const mv = this.attack.move;
    if (this.attack.t < mv.startup || this.attack.t >= mv.startup + mv.active) return null;
    const reach = this.frontX + this.facing * mv.range;
    const chestY = this.y - this.def.height * 0.62;
    return {
      x0: Math.min(this.frontX, reach), x1: Math.max(this.frontX, reach),
      y0: chestY - this.def.height * 0.3, y1: chestY + this.def.height * 0.3,
      move: mv, key: this.attack.key,
    };
  }

  startAttack(key) {
    const move = this.def.moves[key];
    this.attack = { key, move, t: 0, hasHit: false, fired: false };
    this.state = 'attack';
    this.stateT = 0;
  }

  takeHit(move, fromFacing, blocked) {
    const dmg = blocked ? move.chip : move.damage;
    this.hp = Math.max(0, this.hp - dmg);
    this.ghostDelay = 26;
    this.flashT = blocked ? 3 : 6;
    this.state = blocked ? 'block' : 'hit';
    this.stateT = 0;
    this.stunFrames = blocked ? 7 : (move.damage >= 10 ? 17 : 12);
    this.x += fromFacing * move.push * (blocked ? 0.55 : 1);
    if (this.hp <= 0) { this.state = 'ko'; this.stateT = 0; }
  }

  // Remember an attack pressed while busy, so inputs come out when meant.
  noteBuffer(intent) {
    if (intent.special) { this.buffered = 'special'; this.bufferT = 9; }
    else if (intent.heavy) { this.buffered = 'heavy'; this.bufferT = 9; }
    else if (intent.light) { this.buffered = 'light'; this.bufferT = 9; }
  }

  consumeBuffer() {
    if (!this.buffered || this.bufferT <= 0) return false;
    const key = this.buffered;
    this.buffered = null;
    this.bufferT = 0;
    if (key === 'special') {
      if (this.meter < 100) return false;
      this.meter = 0;
    }
    if (key !== 'special' && !this.grounded) { this.startAttack('air'); return true; }
    this.startAttack(key);
    return true;
  }

  update(intent, opponent, fx) {
    this.stateT++;
    if (this.bufferT > 0) { this.bufferT--; if (this.bufferT === 0) this.buffered = null; }
    if (this.flashT > 0) this.flashT--;
    if (this.ghostDelay > 0) this.ghostDelay--;
    else if (this.ghostHp > this.hp) this.ghostHp = Math.max(this.hp, this.ghostHp - 0.55);
    for (const img of this.afterimages) img.ttl--;
    this.afterimages = this.afterimages.filter((i) => i.ttl > 0);

    if (this.state === 'ko' || this.state === 'win') return;

    // Face the opponent whenever free and grounded.
    if (!this.busy && this.grounded) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    // Blocking: hold away from the opponent, or hold down (the block key).
    const awayHeld = (this.facing === 1 && intent.left) || (this.facing === -1 && intent.right);
    this.blocking = this.grounded && !this.busy && (awayHeld || intent.down);
    this.crouching = this.grounded && intent.down && this.state !== 'attack';

    if (this.state === 'hit' || this.state === 'block') {
      this.noteBuffer(intent);
      if (this.stateT >= this.stunFrames) {
        this.state = 'idle';
        this.stateT = 0;
        this.consumeBuffer();
      }
      this.applyGravity();
      return;
    }

    if (this.state === 'attack') {
      const mv = this.attack.move;
      this.noteBuffer(intent);
      // Lunge: the swing itself carries the fighter forward.
      if (this.attack.t < mv.startup + mv.active) {
        this.x += this.facing * mv.lunge;
      }
      this.attack.t++;
      if (this.attack.t >= mv.startup + mv.active + mv.recovery) {
        this.attack = null;
        this.state = 'idle';
        this.stateT = 0;
        this.consumeBuffer();
      }
      this.applyGravity();
      this.clampStage(opponent);
      return;
    }

    // Dash: double-tap, ~3x walk speed, leaves afterimages behind.
    if (intent.dash !== 0 && this.grounded) {
      this.state = 'dash';
      this.stateT = 0;
      this.dashT = TEMPO.dashFrames;
      this.dashDir = intent.dash;
      fx.onDash(this);
    }
    if (this.state === 'dash') {
      this.x += this.dashDir * this.def.walk * TEMPO.dashSpeedMult;
      if (this.stateT % 2 === 0) {
        this.afterimages.push({ x: this.x, y: this.y, facing: this.facing, ttl: 13 });
      }
      this.dashT--;
      if (this.dashT <= 0) { this.state = 'idle'; this.stateT = 0; }
      // A dash can be cancelled straight into an attack.
      if (intent.light) return this.startAttack('light');
      if (intent.heavy) return this.startAttack('heavy');
      this.clampStage(opponent);
      return;
    }

    // Attacks from standing or air.
    if (intent.special && this.meter >= 100) { this.meter = 0; return this.startAttack('special'); }
    if (!this.grounded && (intent.light || intent.heavy)) return this.startAttack('air');
    if (this.grounded && intent.light) return this.startAttack('light');
    if (this.grounded && intent.heavy) return this.startAttack('heavy');

    // Movement.
    if (this.grounded) {
      if (!intent.down) {
        if (intent.left) this.x -= this.def.walk;
        if (intent.right) this.x += this.def.walk;
      }
      if (intent.jumpEdge) {
        this.vy = this.def.jumpVel;
        this.y += this.vy;
        fx.onJump(this);
      }
    } else {
      if (intent.left) this.x -= this.def.walk * 0.72;
      if (intent.right) this.x += this.def.walk * 0.72;
    }
    this.applyGravity();
    this.clampStage(opponent);
  }

  applyGravity() {
    if (!this.grounded || this.vy < 0) {
      this.vy += this.def.gravity;
      this.y += this.vy;
      if (this.y >= VIEW.floorY) { this.y = VIEW.floorY; this.vy = 0; }
    }
  }

  clampStage(opponent) {
    const half = this.def.width / 2;
    this.x = Math.max(half + 6, Math.min(VIEW.w - half - 6, this.x));
    // Bodies cannot pass through each other while both are grounded.
    if (opponent && this.grounded && opponent.grounded && opponent.state !== 'ko') {
      const minGap = (this.def.width + opponent.def.width) / 2 - 6;
      const dx = this.x - opponent.x;
      if (Math.abs(dx) < minGap) {
        this.x = opponent.x + Math.sign(dx || this.facing) * minGap;
        this.x = Math.max(half + 6, Math.min(VIEW.w - half - 6, this.x));
      }
    }
  }
}
