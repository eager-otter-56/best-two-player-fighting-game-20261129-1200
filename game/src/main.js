// Tide & Tail: Harbour Clash — entry point and match flow.
// Owns the game state (title → intro → fight → ko → roundEnd → matchEnd),
// the fixed-step loop, hitstop, and wiring between input, AI, combat,
// rendering, HUD and sound.

import { FIGHTERS, ROUND } from './config.js';
import { Input } from './input.js';
import { Fighter } from './fighter.js';
import { Effects, resolveAttack, resolveProjectiles } from './combat.js';
import { CpuBrain } from './ai.js';
import { drawStage, drawFighter, drawProjectiles, drawParticles, drawEffectsBack } from './render.js';
import { drawHud, drawBanner, drawTitle, drawWinner, pointIn, BTN_VERSUS, BTN_CPU, BTN_REMATCH, BTN_TITLE } from './hud.js';
import { SoundBank } from './audio.js';
import { isShotMode, poseShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = {
  p1: new Fighter(FIGHTERS.brine, 330, 1),
  p2: new Fighter(FIGHTERS.sable, 950, -1),
  fx: new Effects(),
  frame: 0,
  phase: 'title',        // title|intro|fight|ko|roundEnd|matchEnd
  phaseT: 0,
  round: 1,
  timerSeconds: ROUND.timeSeconds,
  timerFrames: 0,
  mode: 'versus',        // versus|cpu
  roundWinner: null,
  matchWinner: null,
  koByTimeout: false,
  mouse: { x: 0, y: 0 },
};
game.fx.fighters = [game.p1, game.p2];

const input = new Input(canvas);
const sound = new SoundBank();
const cpu = new CpuBrain();

const fxHooks = {
  onDash: () => sound.dash(),
  onJump: () => sound.jump(),
};

function startMatch(mode) {
  game.mode = mode;
  game.p1.roundsWon = 0;
  game.p2.roundsWon = 0;
  game.round = 1;
  startRound();
}

function startRound() {
  game.p1.reset(330, 1);
  game.p2.reset(950, -1);
  game.fx.reset();
  game.timerSeconds = ROUND.timeSeconds;
  game.timerFrames = 0;
  game.roundWinner = null;
  game.koByTimeout = false;
  game.phase = 'intro';
  game.phaseT = 0;
}

function endRound(winner, byTimeout) {
  game.roundWinner = winner;
  game.koByTimeout = byTimeout;
  winner.roundsWon++;
  game.phase = 'ko';
  game.phaseT = 0;
  sound.ko();
  if (winner === game.p1) { if (game.p2.state !== 'ko') game.p2.state = 'ko'; }
  else if (game.p1.state !== 'ko') game.p1.state = 'ko';
}

function step() {
  game.frame++;
  game.phaseT++;
  game.mouse = input.mouse;
  sound.ensure();

  // Global keys.
  if (input.takeGlobal('KeyM')) sound.toggleMute();
  if (game.phase === 'title') {
    if (input.takeGlobal('Enter')) { sound.uiClick(); startMatch('versus'); }
    else if (input.takeGlobal('Digit2')) { sound.uiClick(); startMatch('cpu'); }
    else if (input.mouse.clicked) {
      if (pointIn(BTN_VERSUS, input.mouse.x, input.mouse.y)) { sound.uiClick(); startMatch('versus'); }
      else if (pointIn(BTN_CPU, input.mouse.x, input.mouse.y)) { sound.uiClick(); startMatch('cpu'); }
    }
    input.endFrame();
    return;
  }
  if (game.phase === 'matchEnd') {
    if (input.takeGlobal('KeyR')) startMatch(game.mode);
    else if (input.takeGlobal('Escape')) { game.phase = 'title'; game.phaseT = 0; }
    else if (input.mouse.clicked) {
      if (pointIn(BTN_REMATCH, input.mouse.x, input.mouse.y)) startMatch(game.mode);
      else if (pointIn(BTN_TITLE, input.mouse.x, input.mouse.y)) { game.phase = 'title'; game.phaseT = 0; }
    }
    input.endFrame();
    return;
  }
  if (input.takeGlobal('Escape')) { game.phase = 'title'; game.phaseT = 0; input.endFrame(); return; }
  if (input.takeGlobal('KeyR') && (game.phase === 'ko' || game.phase === 'roundEnd')) {
    startMatch(game.mode);
    input.endFrame();
    return;
  }

  const { p1, p2, fx } = game;

  if (game.phase === 'intro') {
    if (game.phaseT === 1) sound.bell();
    if (game.phaseT >= ROUND.introRoundFrames + ROUND.introFightFrames) {
      game.phase = 'fight';
      game.phaseT = 0;
    }
    input.endFrame();
    return;
  }

  if (game.phase === 'ko') {
    fx.update();
    p1.update(idleIntent(), p2, fxHooks);
    p2.update(idleIntent(), p1, fxHooks);
    if (game.phaseT >= ROUND.koBannerFrames) {
      const loser = game.roundWinner === p1 ? p2 : p1;
      loser.state = 'ko';
      game.roundWinner.state = 'win';
      if (game.roundWinner.roundsWon >= ROUND.winsNeeded) {
        game.matchWinner = game.roundWinner;
        game.phase = 'matchEnd';
      } else {
        game.round++;
        game.phase = 'roundEnd';
        game.phaseT = 0;
      }
    }
    input.endFrame();
    return;
  }

  if (game.phase === 'roundEnd') {
    fx.update();
    if (game.phaseT >= 40) startRound();
    input.endFrame();
    return;
  }

  // phase === 'fight'
  // Hitstop freezes the world for a few frames — the punch of every hit.
  if (fx.hitstop > 0) {
    fx.hitstop--;
    input.endFrame();
    return;
  }

  const it1 = input.intentFor('p1');
  const it2 = game.mode === 'cpu' ? cpu.intent(p2, p1) : input.intentFor('p2');

  const before1 = snapshot(p1);
  const before2 = snapshot(p2);
  p1.update(it1, p2, fxHooks);
  p2.update(it2, p1, fxHooks);
  playSwingSounds(p1, before1);
  playSwingSounds(p2, before2);

  for (const ev of [resolveAttack(p1, p2, fx), resolveAttack(p2, p1, fx)]) {
    if (ev === 'hit') sound.hitHeavy();
    else if (ev === 'block') sound.block();
    else if (ev === 'specialCast') sound.specialCast();
  }
  for (const ev of resolveProjectiles(fx, [p1, p2])) {
    if (ev === 'specialHit') sound.specialHit();
    else if (ev === 'specialBlock') sound.block();
  }
  fx.update();

  // Timer.
  game.timerFrames++;
  if (game.timerFrames >= 60) {
    game.timerFrames = 0;
    game.timerSeconds--;
    if (game.timerSeconds <= 0) {
      endRound(p1.hp === p2.hp ? (Math.random() < 0.5 ? p1 : p2) : (p1.hp > p2.hp ? p1 : p2), true);
    }
  }
  // K.O. check.
  if (game.phase === 'fight') {
    if (p1.hp <= 0 && p2.hp > 0) endRound(p2, false);
    else if (p2.hp <= 0 && p1.hp > 0) endRound(p1, false);
    else if (p1.hp <= 0 && p2.hp <= 0) endRound(Math.random() < 0.5 ? p1 : p2, false);
  }

  input.endFrame();
}

function idleIntent() {
  return { left: false, right: false, up: false, down: false, jumpEdge: false, light: false, heavy: false, special: false, dash: 0 };
}

function snapshot(f) {
  return { state: f.state, attackT: f.attack ? f.attack.t : -1, key: f.attack ? f.attack.key : null };
}

function playSwingSounds(f, before) {
  if (f.state === 'attack' && f.attack && (before.key !== f.attack.key || before.attackT > f.attack.t)) {
    if (f.attack.key !== 'special') sound.swing();
  }
}

function render() {
  ctx.save();
  if (game.fx.shake > 0.2) {
    const s = game.fx.shake;
    ctx.translate((Math.random() - 0.5) * s * 1.6, (Math.random() - 0.5) * s * 1.2);
  }
  drawStage(ctx, game.frame);
  drawEffectsBack(ctx, game.fx);
  // Far fighter first so the near one overlaps naturally.
  const order = game.p1.x < game.p2.x ? [game.p2, game.p1] : [game.p1, game.p2];
  for (const f of order) drawFighter(ctx, f);
  drawProjectiles(ctx, game.fx);
  drawParticles(ctx, game.fx);
  ctx.restore();

  if (game.phase !== 'title') drawHud(ctx, game);
  drawBanner(ctx, game);
  if (game.phase === 'title') drawTitle(ctx, game);
  if (game.phase === 'matchEnd') drawWinner(ctx, game);
}

// Fixed-step loop: the game thinks at 60 steps a second on any display.
let last = 0;
let acc = 0;
function loop(ts) {
  requestAnimationFrame(loop);
  if (!last) last = ts;
  acc += Math.min(100, ts - last);
  last = ts;
  const stepMs = 1000 / 60;
  while (acc >= stepMs) {
    step();
    acc -= stepMs;
  }
  render();
}

// Screenshot mode: pose one deterministic scene and hold it.
const shot = isShotMode();
if (shot) {
  poseShot(game, shot);
  game.mouse = { x: -10, y: -10 };
  const hold = () => { render(); requestAnimationFrame(hold); };
  requestAnimationFrame(hold);
  window.__shotReady = true;
} else {
  requestAnimationFrame(loop);
}
