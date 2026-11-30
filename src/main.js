// main.js — boot, game loop, screen state machine (title / intro / fight / roundEnd / matchEnd),
// effect bookkeeping, projectile spawning, round & match flow.

import { FIGHTERS, ROUND_TIME, WINS_NEEDED, INTRO_ROUND_FRAMES, INTRO_FIGHT_FRAMES, FLOOR_Y } from './config.js';
import { Input } from './input.js';
import { Fighter } from './fighter.js';
import { updateCombat } from './combat.js';
import { drawScene } from './render.js';
import { drawHUD, drawBanner, drawTitle, drawWinner, TITLE_BUTTONS, WINNER_BUTTON } from './hud.js';
import { SoundFX } from './audio.js';
import { CpuAI } from './ai.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  frame: 0,
  screen: 'title', // title | intro | fight | roundEnd | matchEnd
  screenT: 0,
  mode: 'versus', // versus | cpu
  round: 1,
  timer: ROUND_TIME,
  timerT: 0,
  hitstop: 0,
  shake: 0,
  introPhase: 'round',
  timeUp: false,
  matchWinner: null,
  fighters: [
    new Fighter(FIGHTERS[0], 380, 1),
    new Fighter(FIGHTERS[1], 900, -1),
  ],
  projectiles: [],
  afterimages: [],
  fx: { sparks: [], rings: [], bursts: [], arcs: [], dmgNums: [] },
  callout: null,
  sfx: new SoundFX(),
  shot: null,

  spawnProjectile(f) {
    const idx = this.fighters.indexOf(f);
    this.projectiles.push({
      x: f.x + f.facing * (f.def.halfWidth + 26),
      y: f.y - 185,
      vx: f.facing * f.def.moves.special.projectileSpeed,
      ownerIdx: idx,
      trail: [],
    });
  },
  addAfterimage(f) {
    this.afterimages.push({
      snapshot: {
        def: f.def, x: f.x, y: f.y, facing: f.facing, state: 'dash',
        stateT: 0, move: null, moveKind: null, grounded: f.grounded,
        blocking: false, flashT: 0, walkPhase: f.walkPhase, idlePhase: f.idlePhase,
        movePhase: () => null,
      },
      alpha: 0.34,
    });
  },
  spawnHitFX(x, y, color, heavy) {
    this.fx.bursts.push({ x, y, t: 0, life: heavy ? 15 : 11, size: heavy ? 58 : 36, color, rot: Math.random() * 3 });
    this.fx.rings.push({ x, y, t: 0, life: 13, color });
    const n = heavy ? 13 : 8;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * (heavy ? 7 : 5);
      this.fx.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, t: 0, life: 10 + Math.random() * 7, color: i % 3 ? color : '#ffffff' });
    }
  },
  spawnBlockSpark(x, y) {
    this.fx.bursts.push({ x, y, t: 0, life: 10, size: 30, color: '#57b6ff', rot: Math.random() * 3 });
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 4;
      this.fx.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 9, color: '#57b6ff' });
    }
  },
  spawnSlashArc(atk, kind) {
    this.fx.arcs.push({
      x: atk.x + atk.facing * (atk.def.halfWidth + atk.move.range * 0.52),
      y: atk.y - 195,
      facing: atk.facing,
      rot: kind === 'heavy' ? -0.5 : 0.2,
      r: atk.move.range * 0.95,
      t: 0,
      life: 13,
      color: atk.def.colors.accent,
    });
  },
  spawnDamageNumber(x, y, val, big) {
    this.fx.dmgNums.push({ x, y, val, big, t: 0, life: 46 });
  },
  addCallout(text, color) {
    this.callout = { text, color, t: 0, life: 52 };
  },
  onKO(loser, winner) {
    if (this.screen !== 'fight') return;
    loser.state = 'ko';
    loser.stateT = 0;
    winner.wins++;
    this.sfx.ko();
    this.shake = Math.max(this.shake, 11);
    this.hitstop = Math.max(this.hitstop, 9);
    this.screen = 'roundEnd';
    this.screenT = 0;
    this.timeUp = false;
  },
};
window.__game = game;

const input = new Input(canvas);
const cpu = new CpuAI();

function resetPositions() {
  game.fighters[0].reset(380, 1);
  game.fighters[1].reset(900, -1);
  game.projectiles.length = 0;
  game.afterimages.length = 0;
  game.fx.sparks.length = 0;
  game.fx.rings.length = 0;
  game.fx.bursts.length = 0;
  game.fx.arcs.length = 0;
  game.fx.dmgNums.length = 0;
  game.callout = null;
  game.hitstop = 0;
  game.shake = 0;
}

function startMatch(mode) {
  game.mode = mode;
  game.fighters[0].wins = 0;
  game.fighters[1].wins = 0;
  game.round = 1;
  game.matchWinner = null;
  cpu.reset();
  startRound();
}

function startRound() {
  resetPositions();
  game.timer = ROUND_TIME;
  game.timerT = 0;
  game.screen = 'intro';
  game.screenT = 0;
  game.introPhase = 'round';
  game.sfx.roundBeep(false);
}

function endRoundByTime() {
  const [a, b] = game.fighters;
  const loser = a.hp === b.hp ? (Math.random() < 0.5 ? a : b) : (a.hp < b.hp ? a : b);
  const winner = loser === a ? b : a;
  loser.state = 'ko';
  loser.stateT = 0;
  winner.wins++;
  game.screen = 'roundEnd';
  game.screenT = 0;
  game.timeUp = true;
  game.sfx.ko();
}

function updateFX() {
  for (const key of ['sparks', 'rings', 'bursts', 'arcs', 'dmgNums']) {
    const list = game.fx[key];
    for (let i = list.length - 1; i >= 0; i--) {
      const o = list[i];
      o.t++;
      if (o.vx !== undefined) { o.x += o.vx; o.y += o.vy; o.vy += 0.25; }
      if (o.t >= o.life) list.splice(i, 1);
    }
  }
  for (let i = game.afterimages.length - 1; i >= 0; i--) {
    game.afterimages[i].alpha -= 0.045;
    if (game.afterimages[i].alpha <= 0) game.afterimages.splice(i, 1);
  }
  if (game.callout) {
    game.callout.t++;
    if (game.callout.t >= game.callout.life) game.callout = null;
  }
  if (game.shake > 0) game.shake *= 0.82;
}

function pointIn(p, r) { return p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

function update() {
  game.frame++;
  game.screenT++;
  const click = input.takeClick();

  if (input.wasPressed('KeyM')) game.sfx.muted = !game.sfx.muted;
  if (input.anyKey || click) game.sfx.ensure();

  if (game.screen === 'title') {
    let start = null;
    if (click) {
      for (const b of TITLE_BUTTONS) if (pointIn(click, b)) start = b.id;
    }
    if (input.wasPressed('Enter')) start = 'versus';
    if (input.wasPressed('Digit2')) start = 'cpu';
    if (start) startMatch(start);
  } else if (game.screen === 'intro') {
    const limit = game.introPhase === 'round' ? INTRO_ROUND_FRAMES : INTRO_FIGHT_FRAMES;
    if (game.screenT === 1 && game.introPhase === 'fight') game.sfx.roundBeep(true);
    if (game.screenT >= limit) {
      if (game.introPhase === 'round') { game.introPhase = 'fight'; game.screenT = 0; }
      else { game.screen = 'fight'; game.screenT = 0; }
    }
  } else if (game.screen === 'fight') {
    if (game.hitstop > 0) {
      game.hitstop--;
    } else {
      const i0 = input.intent(0);
      const i1 = game.mode === 'cpu' ? cpu.intent(game.fighters[1], game.fighters[0]) : input.intent(1);
      game.fighters[0].update(i0, game.fighters[1], game);
      game.fighters[1].update(i1, game.fighters[0], game);
      // Body push-apart so fighters never overlap.
      const [a, b] = game.fighters;
      const minGap = a.def.halfWidth + b.def.halfWidth - 8;
      if (Math.abs(b.x - a.x) < minGap && Math.abs(a.y - b.y) < 120) {
        const push = (minGap - Math.abs(b.x - a.x)) / 2 * Math.sign(b.x - a.x || 1);
        a.x -= push; b.x += push;
        a.clampStage(); b.clampStage();
      }
      updateCombat(game);
      game.timerT++;
      if (game.timerT >= 60) {
        game.timerT = 0;
        game.timer--;
        if (game.timer <= 0) { game.timer = 0; endRoundByTime(); }
      }
    }
  } else if (game.screen === 'roundEnd') {
    const winner = game.fighters.find((f) => f.state !== 'ko');
    if (winner && winner.grounded && game.screenT > 30) winner.state = 'win';
    if (game.screenT > 130) {
      if (game.fighters[0].wins >= WINS_NEEDED || game.fighters[1].wins >= WINS_NEEDED) {
        game.matchWinner = game.fighters[0].wins > game.fighters[1].wins ? game.fighters[0] : game.fighters[1];
        game.screen = 'matchEnd';
        game.screenT = 0;
      } else {
        game.round++;
        startRound();
      }
    }
  } else if (game.screen === 'matchEnd') {
    if (input.wasPressed('KeyR') || (click && pointIn(click, WINNER_BUTTON))) startMatch(game.mode);
    else if (input.wasPressed('Escape')) { game.screen = 'title'; game.screenT = 0; }
  }

  if ((game.screen === 'fight' || game.screen === 'intro') && input.wasPressed('Escape')) {
    game.screen = 'title';
    game.screenT = 0;
  }
  updateFX();
  input.endFrame();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawScene(ctx, game);
  if (game.screen === 'title') drawTitle(ctx, game);
  else {
    drawHUD(ctx, game);
    if (game.screen === 'intro' || game.screen === 'roundEnd') drawBanner(ctx, game);
    if (game.screen === 'matchEnd') drawWinner(ctx, game);
  }
}

const shotName = new URLSearchParams(location.search).get('shot');
if (shotName) {
  game.shot = shotName;
  setupShot(game, shotName);
  // Freeze the posed scene: render only, no update loop.
  (function renderShot() {
    render();
    requestAnimationFrame(renderShot);
  })();
} else {
  (function loop() {
    update();
    render();
    requestAnimationFrame(loop);
  })();
}
