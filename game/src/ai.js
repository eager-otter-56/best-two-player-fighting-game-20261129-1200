// A simple, readable CPU opponent. It thinks in short plans: approach,
// strike when in range, sometimes block an incoming swing, back off after
// a knockdown — and it double-tap dashes to close distance, like a player.

export class CpuBrain {
  constructor() {
    this.planT = 0;
    this.plan = 'approach';
    this.reaction = 0;
    this.dashQueued = 0;
    this.dashCooldown = 90;
  }

  intent(me, foe) {
    const it = { left: false, right: false, up: false, down: false, jumpEdge: false, light: false, heavy: false, special: false, dash: 0 };
    if (me.state === 'ko' || me.state === 'win') return it;

    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    const away = toward === 'right' ? 'left' : 'right';
    const myReach = Math.max(me.def.moves.light.range, me.def.moves.heavy.range) + me.def.width / 2;

    // Spend a full meter from range: the bolt is the whole point of saving it.
    if (me.meter >= 100 && dist > myReach + 60 && me.grounded) {
      it.special = true;
      return it;
    }

    // React to an incoming attack: often block, sometimes get caught.
    if (foe.state === 'attack' && dist < myReach + 130 && this.reaction <= 0) {
      this.plan = Math.random() < 0.62 ? 'block' : 'approach';
      this.planT = 14 + Math.random() * 10;
      this.reaction = 26;
    }
    if (this.reaction > 0) this.reaction--;
    if (this.dashCooldown > 0) this.dashCooldown--;

    if (this.planT > 0) {
      this.planT--;
      if (this.plan === 'block') { it[away] = true; return it; }
      if (this.plan === 'retreat') { it[away] = true; return it; }
    } else {
      // Pick a fresh plan.
      if (foe.state === 'ko') this.plan = 'wait';
      else if (dist > myReach + 40) this.plan = Math.random() < 0.3 && this.dashCooldown <= 0 ? 'dashIn' : 'approach';
      else this.plan = ['strike', 'strike', 'strikeHeavy', 'retreat', 'hop'][Math.floor(Math.random() * 5)];
      this.planT = 10 + Math.random() * 16;
    }

    if (this.plan === 'dashIn') {
      // Two quick taps: intent.dash on the second, then keep walking in.
      if (this.dashQueued === 0) { it[toward] = true; this.dashQueued = 1; this.planT = 8; }
      else if (this.dashQueued === 1) { it.dash = toward === 'right' ? 1 : -1; this.dashQueued = 0; this.dashCooldown = 150; this.plan = 'approach'; }
      return it;
    }
    if (this.plan === 'approach') { it[toward] = true; return it; }
    if (this.plan === 'hop') { it.jumpEdge = true; it[toward] = true; this.plan = 'strike'; return it; }
    if (this.plan === 'strike' || this.plan === 'strikeHeavy') {
      if (dist <= myReach + 16) {
        if (!me.grounded) it.light = true;
        else if (this.plan === 'strikeHeavy') it.heavy = true;
        else it.light = true;
        this.plan = 'approach';
        this.planT = 12;
      } else {
        it[toward] = true;
      }
      return it;
    }
    return it;
  }
}
