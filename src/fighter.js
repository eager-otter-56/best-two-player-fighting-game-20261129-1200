// fighter.js — fighter state, physics, movement, dash, attacks. Combat resolution lives in combat.js.

import { FLOOR_Y, STAGE_MIN_X, STAGE_MAX_X, GRAVITY, DASH_FRAMES, METER_MAX } from './config.js';

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.homeX = x;
    this.facing = facing;
    this.reset(x, facing);
    this.wins = 0;
  }

  reset(x, facing) {
    this.x = x;
    this.y = FLOOR_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.hpGhost = 100;
    this.ghostDelay = 0;
    this.meter = 0;
    this.state = 'idle'; // idle | walk | crouch | jump | dash | attack | blockstun | hit | ko | win
    this.stateT = 0;
    this.move = null;
    this.moveKind = null;
    this.moveHitDone = false;
    this.airAttackUsed = false;
    this.dashT = 0;
    this.dashDir = 0;
    this.flashT = 0;
    this.blocking = false;
    this.crouching = false;
    this.combo = 0;
    this.comboDamage = 0;
    this.comboT = 0;
    this.walkPhase = 0;
    this.idlePhase = Math.random() * 60;
  }

  get grounded() { return this.y >= FLOOR_Y - 0.01; }
  get busy() { return ['attack', 'hit', 'blockstun', 'ko', 'win'].includes(this.state); }

  movePhase() {
    if (this.state !== 'attack' || !this.move) return null;
    const m = this.move;
    if (this.stateT < m.startup) return 'startup';
    if (this.stateT < m.startup + m.active) return 'active';
    return 'recovery';
  }

  startMove(kind, sfx) {
    const m = this.def.moves[kind];
    this.move = m;
    this.moveKind = kind;
    this.moveHitDone = false;
    this.state = 'attack';
    this.stateT = 0;
    if (kind === 'special') sfx.special(); else sfx.swing(kind === 'heavy');
  }

  update(intent, foe, game) {
    const sfx = game.sfx;
    this.stateT++;
    if (this.flashT > 0) this.flashT--;
    if (this.comboT > 0) { this.comboT--; if (this.comboT === 0) { this.combo = 0; this.comboDamage = 0; } }
    if (this.ghostDelay > 0) this.ghostDelay--;
    else if (this.hpGhost > this.hp) this.hpGhost = Math.max(this.hp, this.hpGhost - 0.38);

    if (this.state === 'ko' || this.state === 'win') return;

    // Knockback slide.
    if (Math.abs(this.vx) > 0.05) {
      this.x += this.vx;
      this.vx *= this.grounded ? 0.72 : 0.94;
    } else this.vx = 0;

    // Gravity / air.
    if (!this.grounded || this.vy < 0) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= FLOOR_Y) {
        this.y = FLOOR_Y;
        this.vy = 0;
        this.airAttackUsed = false;
        if (this.state === 'jump') this.state = 'idle';
      }
    }

    if (this.state === 'hit' || this.state === 'blockstun') {
      const dur = this.state === 'hit' ? this.stunDur : 9;
      if (this.stateT >= (dur || 12)) { this.state = 'idle'; this.stateT = 0; }
      this.clampStage();
      return;
    }

    if (this.state === 'attack') {
      const m = this.move;
      const phase = this.movePhase();
      if (phase === 'startup' || phase === 'active') this.x += this.facing * (m.lunge || 0);
      if (this.moveKind === 'special' && phase === 'active' && !this.moveHitDone) {
        game.spawnProjectile(this);
        this.moveHitDone = true;
      }
      if (this.stateT >= m.startup + m.active + m.recovery) {
        this.state = this.grounded ? 'idle' : 'jump';
        this.stateT = 0;
        this.move = null;
        this.moveKind = null;
      }
      this.faceOpponent(foe);
      this.clampStage();
      return;
    }

    if (this.state === 'dash') {
      this.dashT--;
      this.x += this.dashDir * this.def.walkSpeed * 3;
      if (game.frame % 2 === 0) game.addAfterimage(this);
      if (intent.light) { this.startMove('light', sfx); this.clampStage(); return; }
      if (intent.heavy) { this.startMove('heavy', sfx); this.clampStage(); return; }
      if (this.dashT <= 0) { this.state = 'idle'; this.stateT = 0; }
      this.clampStage();
      return;
    }

    // Free states: idle / walk / crouch / jump.
    this.faceOpponent(foe);
    this.crouching = this.grounded && intent.down;
    // Block by crouching (block key) or by holding away from the opponent.
    this.blocking = this.grounded && (intent.down || intent.move === -this.facing);

    if (intent.dash !== 0 && this.grounded) {
      this.state = 'dash';
      this.stateT = 0;
      this.dashT = DASH_FRAMES;
      this.dashDir = intent.dash;
      sfx.dash();
      this.clampStage();
      return;
    }
    if (intent.special && this.meter >= METER_MAX && this.grounded) {
      this.meter = 0;
      this.startMove('special', sfx);
      this.clampStage();
      return;
    }
    if (intent.light || intent.heavy) {
      if (this.grounded) this.startMove(intent.light ? 'light' : 'heavy', sfx);
      else if (!this.airAttackUsed) { this.airAttackUsed = true; this.startMove('air', sfx); }
      this.clampStage();
      return;
    }
    if (intent.jump && this.grounded && !this.crouching) {
      this.vy = this.def.jumpVel;
      this.y += this.vy;
      this.state = 'jump';
      this.stateT = 0;
      sfx.jump();
    }
    if (this.grounded) {
      if (this.crouching) this.state = 'crouch';
      else if (intent.move !== 0) {
        this.state = 'walk';
        this.x += intent.move * this.def.walkSpeed;
        this.walkPhase += 0.32;
      } else this.state = 'idle';
    }
    this.clampStage();
  }

  faceOpponent(foe) {
    if (this.grounded && this.state !== 'attack') this.facing = foe.x >= this.x ? 1 : -1;
  }

  clampStage() {
    this.x = Math.max(STAGE_MIN_X, Math.min(STAGE_MAX_X, this.x));
  }
}
