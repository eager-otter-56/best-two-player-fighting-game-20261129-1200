// shots.js — deterministic ?shot= scene poses of real game state for the maker's screenshots.
// Scenes: title | clash | special | ko. The main loop renders these frozen, exactly as posed.

export function setupShot(game, name) {
  const [p1, p2] = game.fighters;
  game.mode = 'versus';
  game.round = 1;
  game.timer = 99;

  if (name === 'title') {
    game.screen = 'title';
    p1.reset(360, 1);
    p2.reset(920, -1);
    return;
  }

  if (name === 'clash') {
    game.screen = 'fight';
    game.timer = 57;
    p1.reset(505, 1);
    p2.reset(688, -1);
    p1.hp = 88; p1.hpGhost = 96; p1.meter = 46;
    p2.hp = 62; p2.hpGhost = 79;
    p1.combo = 3; p1.comboDamage = 27; p1.comboT = 90;
    // BRINE's Crane Hook mid-active, SABLE recoiling with hit-flash.
    p1.move = p1.def.moves.heavy;
    p1.moveKind = 'heavy';
    p1.moveHitDone = true;
    p1.state = 'attack';
    p1.stateT = p1.move.startup + 1;
    p2.state = 'hit';
    p2.stateT = 3;
    p2.stunDur = 17;
    p2.flashT = 4;
    game.spawnSlashArc(p1, 'heavy');
    game.fx.arcs[0].t = 3;
    game.spawnHitFX(648, 498, p1.def.colors.accent, true);
    for (const b of game.fx.bursts) b.t = 2;
    game.spawnDamageNumber(668, 452, 13, false);
    game.fx.dmgNums[0].t = 5;
    return;
  }

  if (name === 'special') {
    game.screen = 'fight';
    game.timer = 73;
    p1.reset(428, 1);
    p2.reset(884, -1);
    p1.hp = 96; p1.hpGhost = 100; p1.meter = 64;
    p2.hp = 84; p2.hpGhost = 90; p2.meter = 0;
    // SABLE just fired her Lantern Bolt; it is about to slam into BRINE's guard.
    p2.move = p2.def.moves.special;
    p2.moveKind = 'special';
    p2.moveHitDone = true;
    p2.state = 'attack';
    p2.stateT = p2.move.startup + 2;
    p1.blocking = true;
    const y = p2.y - 185;
    const trail = [];
    for (let i = 1; i <= 8; i++) trail.push({ x: 560 + i * 12, y, t: i });
    game.projectiles.push({ x: 548, y, vx: -11, ownerIdx: 1, trail });
    game.spawnBlockSpark(505, y + 6);
    for (const b of game.fx.bursts) b.t = 2;
    return;
  }

  if (name === 'ko') {
    game.screen = 'roundEnd';
    game.screenT = 46;
    game.round = 2;
    game.timer = 41;
    p1.reset(520, 1);
    p2.reset(782, -1);
    p1.hp = 37; p1.hpGhost = 54; p1.meter = 72;
    p1.wins = 2;
    p1.state = 'win';
    p2.hp = 0; p2.hpGhost = 0;
    p2.state = 'ko';
    return;
  }

  game.screen = 'title';
}
