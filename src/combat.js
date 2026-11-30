// combat.js — hit resolution, blocking/chip, projectiles, combo & counter tracking, effect spawning.

import { FLOOR_Y, CHIP } from './config.js';

function heightCompatible(atk, vic) {
  if (atk.grounded && vic.grounded) return true;
  return Math.abs(atk.y - vic.y) < 150;
}

function tryHit(game, atk, vic, kind, move, dmgScale = 1) {
  if (atk.moveHitDone) return;
  const dx = (vic.x - atk.x) * atk.facing;
  if (dx <= 0 || dx > move.range + vic.def.halfWidth + 18) return;
  if (!heightCompatible(atk, vic)) return;
  atk.moveHitDone = true;
  landHit(game, atk, vic, kind, move, dmgScale, vic.x - atk.facing * vic.def.halfWidth * 0.4, Math.min(atk.y, vic.y) - 190);
}

export function landHit(game, atk, vic, kind, move, dmgScale, contactX, contactY) {
  const sfx = game.sfx;
  const blocked = vic.blocking && vic.grounded && vic.state !== 'attack' && vic.state !== 'hit';
  const heavy = kind === 'heavy' || kind === 'special';
  game.hitstop = Math.max(game.hitstop, move.hitstop);
  game.shake = Math.max(game.shake, heavy ? 7 : 3);

  if (blocked) {
    const chip = CHIP[kind] ?? 1;
    vic.hp = Math.max(1, vic.hp - chip);
    vic.state = 'blockstun';
    vic.stateT = 0;
    vic.vx = atk.facing * move.push * 0.45;
    vic.meter = Math.min(100, vic.meter + 4);
    game.spawnBlockSpark(contactX, contactY);
    sfx.block();
    return;
  }

  const counter = vic.state === 'attack' && vic.movePhase() === 'startup';
  const dmg = Math.round(move.damage * dmgScale * (counter ? 1.25 : 1));
  vic.hp = Math.max(0, vic.hp - dmg);
  vic.ghostDelay = 26;
  vic.state = 'hit';
  vic.stateT = 0;
  vic.stunDur = heavy ? 17 : 11;
  vic.flashT = 5;
  vic.vx = atk.facing * move.push;
  vic.combo = 0;
  vic.comboDamage = 0;
  vic.comboT = 0;

  atk.meter = Math.min(100, atk.meter + move.meterGain);
  vic.meter = Math.min(100, vic.meter + dmg * 0.55);
  atk.combo += 1;
  atk.comboDamage += dmg;
  atk.comboT = 95;

  game.spawnHitFX(contactX, contactY, atk.def.colors.accent, heavy);
  game.spawnDamageNumber(contactX, contactY - 46, dmg, counter);
  if (heavy) game.spawnSlashArc(atk, kind);
  if (counter) game.addCallout('COUNTER!', '#ffd54a');
  sfx.hit(heavy);

  if (vic.hp <= 0) game.onKO(vic, atk);
}

export function updateCombat(game) {
  const [a, b] = game.fighters;
  for (const [atk, vic] of [[a, b], [b, a]]) {
    if (atk.state === 'attack' && atk.moveKind !== 'special' && atk.movePhase() === 'active') {
      tryHit(game, atk, vic, atk.moveKind, atk.move);
    }
  }
  // Projectiles.
  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    const pr = game.projectiles[i];
    pr.x += pr.vx;
    pr.trail.push({ x: pr.x, y: pr.y, t: 0 });
    if (pr.trail.length > 9) pr.trail.shift();
    for (const tr of pr.trail) tr.t++;
    const vic = game.fighters[1 - pr.ownerIdx];
    const dx = (vic.x - pr.x) * Math.sign(pr.vx);
    const dy = Math.abs((vic.y - 180) - pr.y);
    if (dx > -10 && dx < vic.def.halfWidth + 26 && dy < 210) {
      game.projectiles.splice(i, 1);
      const atk = game.fighters[pr.ownerIdx];
      landHit(game, atk, vic, 'special', atk.def.moves.special, 1, pr.x, pr.y);
      continue;
    }
    if (pr.x < -60 || pr.x > 1340) game.projectiles.splice(i, 1);
  }
  void FLOOR_Y;
}
