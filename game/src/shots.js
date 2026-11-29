// shots.js — deterministic screenshot scene poses (?shot=title|clash|special|ko).
// One job: pose real game state for real renders, so each screenshot shows the
// game at its best (shake, sparks, meter, ghost health bar) with nothing faked.

import { MOVES } from './config.js';
import { startAttack } from './fighter.js';
import { spawnSparks } from './combat.js';
import { showBanner } from './hud.js';

function poseAttack(f, kind, phase) {
  startAttack(f, kind);
  const m = MOVES[f.id][kind];
  // Jump the move timer into the requested phase.
  f.moveT = phase === 'active' ? m.startup + 1 : m.startup - 2;
}

export function setupShot(shot, G) {
  const { p1, p2, combat, hud } = G;
  // Reset both fighters to a clean facing-off stance.
  for (const f of [p1, p2]) {
    f.state = 'idle'; f.stateT = 0; f.move = null; f.moveT = 0;
    f.vx = 0; f.vy = 0; f.onGround = true; f.y = 648; f.flash = 0; f.dashVx = 0;
  }
  p1.x = 470; p1.facing = 1;
  p2.x = 810; p2.facing = -1;
  combat.sparks = []; combat.floaters = []; combat.hitstop = 0; combat.shake = 0;
  hud.banner = null; hud.bannerT = 0;
  hud.ghost1 = 100; hud.ghost2 = 100;
  hud.freeze = true; // screenshot poses never drain the ghost bar or fade the banner

  if (shot === 'title') {
    G.phase = 'title';
    p1.x = 190; p2.x = 1090; // flanking the mode buttons, fully visible on the cover
    p1.hp = 100; p2.hp = 100; p1.meter = 55; p2.meter = 40;
    G.timeLeft = 99;
    return;
  }
  if (shot === 'clash') {
    G.phase = 'fight';
    p1.x = 560; p2.x = 660; // in range: Crane Hook connects
    p1.hp = 100; p2.hp = 62; p1.meter = 78; p2.meter = 30;
    hud.ghost1 = 100; hud.ghost2 = 79; // white ghost bar still draining — delayed damage
    poseAttack(p1, 'heavy', 'active');
    p2.state = 'hitstun'; p2.hitstun = 20; p2.stateT = 2; p2.flash = 0; // no white-out: SABLE must stay violet in the shot
    spawnSparks(combat, 645, 465, '#ffb02e', 30, 11, 1.7);
    spawnSparks(combat, 645, 465, '#ffffff', 10, 7, 1.3);
    combat.shake = 7; combat.shakeT = 8;
    G.timeLeft = 54;
    return;
  }
  if (shot === 'special') {
    G.phase = 'fight';
    p1.x = 480; p2.x = 700;
    p1.hp = 84; p2.hp = 91; p1.meter = 12; p2.meter = 100; // SABLE's meter full: SPECIAL READY
    hud.ghost1 = 92; hud.ghost2 = 100;
    p1.meter = 100; // BRINE just spent... show BRINE dashing with meter drained instead
    poseAttack(p1, 'special', 'active');
    p1.meter = 0;
    p2.blocking = true; p2.state = 'blockstun'; p2.blockstun = 10; p2.stateT = 2;
    spawnSparks(combat, 690, 480, '#57b6ff', 20, 8); // blue block spark
    spawnSparks(combat, 560, 500, '#ffb02e', 12, 7); // dash trail
    G.timeLeft = 37;
    return;
  }
  if (shot === 'ko') {
    G.phase = 'roundEnd';
    p1.x = 520; p2.x = 760;
    p1.hp = 58; p2.hp = 0; p1.meter = 64; p2.meter = 22;
    hud.ghost1 = 58; hud.ghost2 = 24; // ghost bar still visible over the empty red bar
    p2.state = 'ko'; p2.stateT = 0;
    p1.state = 'win'; p1.stateT = 0;
    p1.roundsWon = 1;
    spawnSparks(combat, 760, 520, '#ffb02e', 18, 8);
    showBanner(hud, 'K.O.', 'BRINE takes the round', '#ff5d73');
    hud.bannerT = 40; // banner fully visible, not fading in
    G.timeLeft = 12;
    return;
  }
  // Unknown ?shot= value: fall back to a live fight.
  G.phase = 'fight';
}
