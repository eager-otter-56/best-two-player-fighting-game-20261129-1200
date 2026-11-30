// ai.js — simple readable CPU opponent: approach, dash in, block sometimes, mix light/heavy, use special.

export class CpuAI {
  constructor() {
    this.plan = { move: 0, down: false, act: null, dash: 0 };
    this.planT = 0;
    this.thinkEvery = 11;
    this.thinkT = 0;
  }

  reset() {
    this.plan = { move: 0, down: false, act: null, dash: 0 };
    this.planT = 0;
    this.thinkT = 0;
  }

  intent(me, foe) {
    const out = { move: 0, down: false, jump: false, light: false, heavy: false, special: false, dash: 0 };
    if (me.state === 'ko' || me.state === 'win') return out;
    this.thinkT--;
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x >= me.x ? 1 : -1;

    if (this.thinkT <= 0) {
      this.thinkT = this.thinkEvery + Math.floor(Math.random() * 6);
      const r = Math.random();
      const plan = { move: 0, down: false, act: null, dash: 0 };
      // React: foe is mid-startup close by — often block.
      if (foe.state === 'attack' && foe.movePhase() === 'startup' && dist < 240 && r < 0.55) {
        plan.move = -toward;
        plan.dur = 14;
      } else if (me.meter >= 100 && dist > 320 && r < 0.5) {
        plan.act = 'special';
        plan.dur = 6;
      } else if (dist > 430) {
        plan.move = toward;
        if (r < 0.45) plan.dash = toward;
        plan.dur = 22;
      } else if (dist > 190) {
        plan.move = toward;
        if (r < 0.2) plan.act = 'jumpin';
        plan.dur = 16;
      } else {
        if (r < 0.42) plan.act = 'light';
        else if (r < 0.68) plan.act = 'heavy';
        else if (r < 0.8) { plan.move = -toward; plan.dur = 12; }
        else if (r < 0.9) { plan.down = true; plan.dur = 14; }
        else plan.move = toward;
        plan.dur = plan.dur || 8;
      }
      this.plan = plan;
      this.planT = plan.dur || 10;
    }

    const plan = this.plan;
    out.move = plan.move || 0;
    out.down = !!plan.down;
    if (plan.dash) { out.dash = plan.dash; plan.dash = 0; }
    if (plan.act && this.planT === (plan.dur || 10)) {
      if (plan.act === 'light') out.light = true;
      else if (plan.act === 'heavy') out.heavy = true;
      else if (plan.act === 'special') out.special = true;
      else if (plan.act === 'jumpin') { out.jump = true; }
      plan.act = null;
    }
    // Jump-in follow-up: attack while airborne over the foe.
    if (!me.grounded && dist < 190 && Math.random() < 0.25) out.light = true;
    this.planT--;
    return out;
  }
}
