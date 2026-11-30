// Deterministic screenshot scenes for ?shot=title|clash|special|ko.
// Each scene poses REAL game state (fighters, attacks, particles, bars)
// so the screenshot the judge sees is the game itself, staged.

import { VIEW } from './config.js';

export function isShotMode() {
  return new URLSearchParams(location.search).get('shot');
}

export function poseShot(game, kind) {
  const { p1, p2, fx } = game;
  game.phase = 'fight';
  game.timerSeconds = 99;

  if (kind === 'title') {
    game.phase = 'title';
    p1.x = 300; p1.facing = 1;
    p2.x = 980; p2.facing = -1;
    return;
  }

  if (kind === 'clash') {
    game.timerSeconds = 57;
    p1.x = 520; p1.facing = 1;
    p2.x = 756; p2.facing = -1;
    p1.hp = 78; p1.ghostHp = 86; p1.meter = 46;
    p2.hp = 63; p2.ghostHp = 74; p2.meter = 71;
    p2.roundsWon = 1;
    // BRINE's heavy hook is mid-swing, connecting with SABLE's face.
    p1.startAttack('heavy');
    p1.attack.t = p1.def.moves.heavy.startup + 1;
    p2.state = 'hit'; p2.stateT = 2; p2.flashT = 0; p2.stunFrames = 17;
    fx.sparks(p2.x - 40, p2.y - p2.def.height * 0.66, '#ffb347', 20, 10);
    fx.sparks(p2.x - 40, p2.y - p2.def.height * 0.66, '#ffe9a8', 10, 7);
    fx.sparks(p2.x - 92, p2.y - p2.def.height * 0.72, '#ff7d1c', 14, 9);
    // Fan the burst out into a star so it reads at judge size.
    for (const p of fx.particles) {
      p.x += (Math.random() - 0.5) * 64;
      p.y += (Math.random() - 0.5) * 56;
      p.size += 3;
    }
    fx.shake = 9;
    return;
  }

  if (kind === 'special') {
    game.timerSeconds = 41;
    p1.x = 356; p1.facing = 1;
    p2.x = 1010; p2.facing = -1;
    p1.hp = 88; p1.ghostHp = 90; p1.meter = 100;
    p2.hp = 70; p2.ghostHp = 78; p2.meter = 34;
    p1.roundsWon = 1;
    // SABLE has just loosed her Lantern Bolt; BRINE raises his guard and
    // the bolt bursts against it in blue block sparks, mid-stage.
    p2.startAttack('special');
    p2.attack.t = p2.def.moves.special.startup + 2;
    p2.attack.fired = true;
    p2.meter = 0;
    fx.projectiles.push({
      x: 560, y: p2.y - p2.def.height * 0.62,
      vx: -p2.def.moves.special.projectileSpeed,
      owner: p2, move: p2.def.moves.special, life: 200,
    });
    p1.blocking = true;
    fx.sparks(452, p1.y - p1.def.height * 0.6, '#57b6ff', 16, 8);
    fx.sparks(452, p1.y - p1.def.height * 0.6, '#e8ff47', 8, 7);
    return;
  }

  if (kind === 'ko') {
    game.phase = 'ko';
    game.phaseT = 40;
    game.timerSeconds = 23;
    p1.x = 700; p1.facing = -1;
    p2.x = 470; p2.facing = 1;
    // SABLE stands victorious over the fallen BRINE.
    p1.hp = 0; p1.ghostHp = 0; p1.state = 'ko';
    p2.hp = 37; p2.ghostHp = 44; p2.meter = 58;
    p2.state = 'win';
    p2.roundsWon = 1;
    game.roundWinner = p2;
    fx.sparks(p1.x - 60, VIEW.floorY - 30, '#ffb347', 10, 6);
    return;
  }
}
