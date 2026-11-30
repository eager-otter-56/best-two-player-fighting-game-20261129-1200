// Deterministic screenshot scenes (?shot=title|clash|special|ko).
// Each scene poses the fighters, HUD state and effects so the 4
// screenshots are stable, readable compositions — no gameplay needed.

import { VIEW } from './config.js';
import { spawnSpark } from './combat.js';

export function applyShot(g, name) {
  g.shotMode = name;
  const p1 = g.p1, p2 = g.p2;
  p1.reset(430, 1);
  p2.reset(850, -1);
  g.round = 1;
  g.phase = 'fight';
  g.timeLeft = 99;
  g.phaseT = 0;

  if (name === 'title') {
    g.phase = 'title';
    p1.x = 210; p2.x = 1070;
    p1.state = 'idle'; p2.state = 'idle';
    return;
  }
  if (name === 'clash') {
    // BRINE's Crane Hook connecting on SABLE: big spark, hit-flash,
    // SABLE reeling, both bars already damaged.
    p1.x = 560; p2.x = 700;
    p1.attack = { kind: 'heavy', move: p1.moves.heavy, t: p1.moves.heavy.startup + 1, hasHit: true };
    p1.state = 'attack'; p1.stateT = 0;
    p2.state = 'hit'; p2.stateT = 2; p2.hitFlash = 6;
    p1.hp = 78; p1.displayHp = 86;
    p2.hp = 52; p2.displayHp = 66;
    p1.meter = 64; p2.meter = 41;
    g.timeLeft = 71;
    spawnSpark(g.combat, 700, 668 - 220, true, false);
    spawnSpark(g.combat, 660, 668 - 260, false, false);
    g.combat.shake = 8; g.combat.shakeT = 8;
    g.banner = { text: '', sub: '' };
    return;
  }
  if (name === 'special') {
    // SABLE's Lantern Bolt flying while BRINE blocks: blue block spark,
    // gold SPECIAL READY meter visible on BRINE's bar.
    p1.x = 520; p2.x = 760;
    p2.attack = { kind: 'special', move: p2.moves.special, t: p2.moves.special.startup + 2, hasHit: true };
    p2.state = 'attack'; p2.stateT = 0;
    p1.state = 'idle'; p1.blocking = true;
    p1.hp = 64; p1.displayHp = 70;
    p2.hp = 71; p2.displayHp = 71;
    p1.meter = 100; p2.meter = 18;
    g.timeLeft = 54;
    g.combat.projectiles.push({
      x: 676, y: 668 - 230, vx: 11, owner: p2, t: 0, big: true,
    });
    spawnSpark(g.combat, 588, 668 - 230, false, true);
    spawnSpark(g.combat, 600, 668 - 200, true, true);
    return;
  }
  if (name === 'ko') {
    // BRINE wins the round: SABLE down, K.O. banner, round pips.
    // Winner stands left of the banner text so his raised-hook pose reads.
    p1.x = 380; p2.x = 880;
    p1.state = 'win'; p1.stateT = 0;
    p2.state = 'ko'; p2.koPose = 2.4;
    p1.hp = 58; p1.displayHp = 58;
    p2.hp = 0; p2.displayHp = 0;
    p1.roundsWon = 1; p2.roundsWon = 0;
    p1.meter = 22; p2.meter = 55;
    g.timeLeft = 33;
    g.phase = 'roundEnd';
    g.banner = { text: 'K.O.!', sub: 'BRINE takes Round 1', color: '#ff5a4d' };
    return;
  }
}
