// main.js — boot + game loop + state machine (title / intro / fight / roundEnd / matchEnd).
// One job: run the match. All drawing lives in render.js/hud.js, all hits in combat.js.

import { CANVAS_W, CANVAS_H, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, FIGHTERS } from './config.js';
import { initInput, fighterInput, confirmPressed, rematchPressed, titlePressed, mouseClick, mousePos, endFrame } from './input.js';
import { createFighter, stepFighter, startAttack, canAct } from './fighter.js';
import { createCombat, resolveHit, stepCombat, separate } from './combat.js';
import { drawStage, drawFighter, drawAttackArc, drawSparks } from './render.js';
import { createHudState, drawHud, drawTitle, drawMatchEnd, showBanner } from './hud.js';
import { initAudio, playSwing, playHit, playBlock, playJump, playSpecial, playRound, playFight, playKO, playWin } from './audio.js';
import { createAI, aiInput, applyInput } from './ai.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const G = {
  phase: 'title', // title | intro | fight | roundEnd | matchEnd
  mode: 'versus', // versus | cpu
  round: 1,
  timeLeft: ROUND_TIME,
  timeAcc: 0,
  p1: createFighter('brine', 470, 1),
  p2: createFighter('sable', 810, -1),
  combat: createCombat(),
  hud: createHudState(),
  ai: createAI(),
  introT: 0,
  roundEndT: 0,
  winner: null,
  shot: null,
  t: 0,
};

function resetMatch(mode) {
  G.mode = mode;
  G.round = 1;
  G.p1 = createFighter('brine', 470, 1);
  G.p2 = createFighter('sable', 810, -1);
  G.combat = createCombat();
  G.hud = createHudState();
  G.ai = createAI();
  G.winner = null;
  startRound();
}

function startRound() {
  G.p1.x = 470; G.p2.x = 810;
  G.p1.y = GROUND_Y; G.p2.y = GROUND_Y;
  G.p1.hp = FIGHTERS.brine.hp; G.p2.hp = FIGHTERS.sable.hp;
  G.p1.meter = 0; G.p2.meter = 0;
  for (const f of [G.p1, G.p2]) {
    f.state = 'idle'; f.stateT = 0; f.move = null; f.vx = 0; f.vy = 0;
    f.onGround = true; f.flash = 0; f.blocking = false;
  }
  G.hud.ghost1 = 100; G.hud.ghost2 = 100;
  G.timeLeft = ROUND_TIME;
  G.timeAcc = 0;
  G.phase = 'intro';
  G.introT = 0;
  showBanner(G.hud, 'ROUND ' + G.round, '', '#f5f0ff');
  playRound();
}

function endRound(winner, reason) {
  winner.roundsWon += 1;
  G.phase = 'roundEnd';
  G.roundEndT = 0;
  const loser = winner === G.p1 ? G.p2 : G.p1;
  loser.state = 'ko'; loser.stateT = 0;
  winner.state = 'win'; winner.stateT = 0;
  if (reason === 'ko') { showBanner(G.hud, 'K.O.', winner.def.name + ' takes the round', '#ff5d73'); playKO(); }
  else { showBanner(G.hud, 'TIME UP', winner.def.name + ' takes the round', '#ffb02e'); playKO(); }
  G.winner = winner;
}

function applyHumanInput(f, foe, inp, isP1) {
  f.blocking = inp.blocking || (inp.back && f.onGround && f.state !== 'attack');
  // Buffered attack: a press made during recovery comes out the moment the
  // fighter can act again (10-frame window), so inputs never feel eaten.
  if (f.buffer) {
    f.buffer.frames -= 1;
    if (canAct(f)) {
      const kind = f.buffer.kind;
      f.buffer = null;
      if (startAttack(f, kind)) { if (kind === 'special') playSpecial(); else playSwing(); }
      return;
    }
    if (f.buffer.frames <= 0) f.buffer = null;
  }
  const want = inp.light ? 'light' : inp.heavy ? 'heavy' : inp.special ? 'special' : null;
  if (want) {
    // An attack pressed while busy is buffered (10 frames) instead of eaten.
    if (canAct(f)) {
      if (startAttack(f, want)) { if (want === 'special') playSpecial(); else playSwing(); }
    } else if (want !== 'special' || f.meter >= 100) {
      f.buffer = { kind: want, frames: 10 };
    }
    return;
  }
  if (!canAct(f)) return;
  if (inp.jump && f.onGround) {
    f.vy = f.def.jumpVel; f.onGround = false; f.state = 'jump'; f.stateT = 0;
    playJump();
    return;
  }
  if (inp.crouch) { f.state = 'crouch'; return; }
  if (inp.forward || inp.back) {
    const dir = inp.forward ? f.facing : -f.facing;
    f.x += dir * f.def.walkSpeed;
    f.state = 'walk';
    return;
  }
  if (f.state !== 'jump') f.state = 'idle';
}

function stepFight() {
  const { p1, p2, combat } = G;
  // Face each other.
  p1.facing = p2.x >= p1.x ? 1 : -1;
  p2.facing = p1.x >= p2.x ? 1 : -1;
  // Inputs (frozen during hitstop).
  if (combat.hitstop <= 0) {
    applyHumanInput(p1, p2, fighterInput('p1', p1.facing), true);
    if (G.mode === 'cpu') applyInput(p2, aiInput(G.ai, p2, p1, performance.now()), p1);
    else applyHumanInput(p2, p1, fighterInput('p2', p2.facing), false);
    stepFighter(p1, 1);
    stepFighter(p2, 1);
    separate(p1, p2);
    // Hit resolution.
    const r1 = resolveHit(combat, p1, p2);
    const r2 = resolveHit(combat, p2, p1);
    if (r1 === 'hit' || r2 === 'hit') playHit(r1 === 'hit' ? p1.move.damage >= 10 : p2.move.damage >= 10);
    if (r1 === 'block' || r2 === 'block') playBlock();
  }
  stepCombat(combat);
  // Timer.
  G.timeAcc += 1 / 60;
  if (G.timeAcc >= 1) { G.timeAcc -= 1; G.timeLeft -= 1; }
  // Round end checks.
  if (p1.hp <= 0 || p2.hp <= 0) {
    endRound(p1.hp > 0 ? p1 : p2, 'ko');
  } else if (G.timeLeft <= 0) {
    endRound(p1.hp >= p2.hp ? p1 : p2, 'time');
  }
}

function step() {
  G.t += 1;
  if (G.phase === 'title') {
    const click = mouseClick();
    if (click) {
      const buttons = drawTitleButtonsCache;
      if (buttons) {
        for (const b of buttons) {
          if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) {
            initAudio();
            resetMatch(b.id === 'cpu' ? 'cpu' : 'versus');
          }
        }
      }
    }
    if (confirmPressed()) { initAudio(); resetMatch('versus'); }
    // Idle fighters sway behind the title.
    G.p1.animT += 1; G.p2.animT += 1;
  } else if (G.phase === 'intro') {
    G.introT += 1;
    if (G.introT === 55) { showBanner(G.hud, 'FIGHT!', '', '#ffb02e'); playFight(); }
    if (G.introT >= 85) { G.phase = 'fight'; G.hud.banner = null; }
  } else if (G.phase === 'fight') {
    stepFight();
  } else if (G.phase === 'roundEnd') {
    G.roundEndT += 1;
    stepCombat(G.combat);
    G.p1.animT += 1; G.p2.animT += 1;
    if (G.roundEndT > 150) {
      if (G.winner.roundsWon >= ROUNDS_TO_WIN) {
        G.phase = 'matchEnd';
        playWin();
      } else {
        G.round += 1;
        startRound();
      }
    }
  } else if (G.phase === 'matchEnd') {
    if (rematchPressed() || mouseClick()) { initAudio(); resetMatch(G.mode); }
    if (titlePressed()) { G.phase = 'title'; G.winner = null; }
  }
  if (titlePressed() && G.phase !== 'title' && G.phase !== 'matchEnd') {
    G.phase = 'title'; G.winner = null;
  }
  endFrame();
}

let drawTitleButtonsCache = null;

function render() {
  const shakeX = G.combat.shake ? (Math.random() - 0.5) * G.combat.shake : 0;
  const shakeY = G.combat.shake ? (Math.random() - 0.5) * G.combat.shake : 0;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawStage(ctx, G.t, shakeX, shakeY);
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawFighter(ctx, G.p1, G.t);
  drawFighter(ctx, G.p2, G.t);
  drawAttackArc(ctx, G.p1);
  drawAttackArc(ctx, G.p2);
  drawSparks(ctx, G.combat);
  ctx.restore();
  if (G.phase === 'title') {
    drawTitleButtonsCache = drawTitle(ctx, G.t, mousePos());
  } else if (G.phase === 'matchEnd' && G.winner) {
    const loser = G.winner === G.p1 ? G.p2 : G.p1;
    drawMatchEnd(ctx, G.winner, loser.def.name);
  } else {
    drawHud(ctx, G.hud, G.p1, G.p2, G.timeLeft, G.round, G.mode);
  }
}

function loop() {
  if (!G.shot) step();
  render();
  requestAnimationFrame(loop);
}

function boot() {
  initInput(canvas);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    G.shot = shot;
    setupShot(shot, G);
    document.title = 'Tide & Tail — shot: ' + shot;
    window.__shotReady = true;
  }
  // Debug/testing handle (also lets automated play-tests drive the game).
  window.TT = G;
  window.TTAPI = { resetMatch, startRound, applyHumanInput, startAttack };
  canvas.addEventListener('pointerdown', initAudio, { once: true });
  requestAnimationFrame(loop);
}

boot();
