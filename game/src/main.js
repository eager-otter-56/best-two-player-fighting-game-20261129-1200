// TIDE & TAIL: HARBOUR CLASH — boot, game loop, state machine.
// Phases: title → intro (ROUND 1 / FIGHT) → fight → roundEnd → matchEnd.
// ?shot=title|clash|special|ko freezes a posed scene for screenshots.

import { VIEW, CONTROLS, ROUND_TIME, ROUNDS_TO_WIN, HITSTOP_HEAVY_MS } from './config.js';
import { Fighter } from './fighter.js';
import { makeCombat, resolveMelee, spawnProjectile, updateProjectiles, updateEffects, shakeOffset } from './combat.js';
import { drawStage, drawFighter, drawProjectiles, drawSparks, drawFloats } from './render.js';
import { drawHud, drawBanner, drawTitle, drawWinner } from './hud.js';
import { initInput, readPlayerControls, wasPressed, mouseState, mouseClicked, endFrame } from './input.js';
import { sfx, unlockAudio, toggleMute } from './audio.js';
import { makeAi, aiControls } from './ai.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.W;
canvas.height = VIEW.H;
initInput(canvas);

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const g = {
  p1: new Fighter('brine', 430, 1),
  p2: new Fighter('sable', 850, -1),
  combat: makeCombat(),
  phase: 'title',
  phaseT: 0,
  round: 1,
  timeLeft: ROUND_TIME,
  timerAcc: 0,
  mode: 'versus', // versus | cpu
  ai: makeAi(),
  winner: null,
  banner: null,
  hoverMode: null,
  modeButtons: [],
  shotMode: null,
  t: 0,
};

function startMatch(mode) {
  g.mode = mode;
  g.round = 1;
  g.p1.roundsWon = 0;
  g.p2.roundsWon = 0;
  g.winner = null;
  startRound();
}

function startRound() {
  g.p1.reset(430, 1);
  g.p2.reset(850, -1);
  g.combat = makeCombat();
  g.timeLeft = ROUND_TIME;
  g.timerAcc = 0;
  g.banner = { text: `ROUND ${g.round}`, sub: 'Get ready…', color: '#ffd23e' };
  g.phase = 'intro';
  g.phaseT = 0;
  sfx.round();
}

function endRound(winner) {
  winner.roundsWon += 1;
  winner.state = 'win';
  const loser = winner === g.p1 ? g.p2 : g.p1;
  if (loser.state !== 'ko') { loser.state = 'ko'; loser.koPose = 1; }
  g.banner = { text: 'K.O.!', sub: `${winner.def.name} takes Round ${g.round}`, color: '#ff5a4d' };
  g.phase = 'roundEnd';
  g.phaseT = 0;
  sfx.ko();
}

function endMatch(winner) {
  g.winner = winner;
  g.phase = 'matchEnd';
  g.phaseT = 0;
}

function clampFighters() {
  for (const f of [g.p1, g.p2]) {
    f.x = Math.max(50, Math.min(VIEW.W - 50, f.x));
  }
  // Keep the pair from overlapping: push apart.
  const minGap = (g.p1.width + g.p2.width) / 2 + 8;
  const gap = g.p2.x - g.p1.x;
  if (Math.abs(gap) < minGap && !g.p1.airborne && !g.p2.airborne) {
    const push = (minGap - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    g.p1.x -= push * dir;
    g.p2.x += push * dir;
    clampFighters();
  }
}

function update(dt) {
  g.t += dt;
  g.phaseT += dt;

  if (g.phase === 'title') {
    // Title face-off: fighters flank the text block at the frame edges.
    g.p1.x = 210; g.p1.facing = 1; g.p1.state = 'idle';
    g.p2.x = 1070; g.p2.facing = -1; g.p2.state = 'idle';
    const m = mouseState();
    g.hoverMode = null;
    for (const b of g.modeButtons) {
      if (m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) g.hoverMode = b.id;
    }
    if (mouseClicked() && g.hoverMode) {
      unlockAudio(); sfx.select();
      startMatch(g.hoverMode);
    }
    if (wasPressed('Enter')) {
      unlockAudio(); sfx.select();
      startMatch('versus');
    }
    if (wasPressed('Digit2')) startMatch('cpu');
    if (wasPressed('KeyM')) toggleMute();
    return;
  }

  if (g.phase === 'intro') {
    if (g.phaseT > 50) {
      g.banner = { text: 'FIGHT!', sub: '', color: '#ff7a1a' };
    }
    if (g.phaseT > 95) {
      g.banner = null;
      g.phase = 'fight';
      g.phaseT = 0;
    }
    return;
  }

  if (g.phase === 'fight') {
    // Hitstop freezes both fighters (not the timer).
    if (g.combat.hitstop > 0) {
      updateEffects(g.combat, dt);
      return;
    }
    // Timer.
    g.timerAcc += dt;
    if (g.timerAcc >= 60) {
      g.timerAcc -= 60;
      g.timeLeft -= 1;
      if (g.timeLeft <= 0) {
        g.timeLeft = 0;
        const w = g.p1.hp === g.p2.hp ? (g.p1.x < g.p2.x ? g.p1 : g.p2) : (g.p1.hp > g.p2.hp ? g.p1 : g.p2);
        const loser = w === g.p1 ? g.p2 : g.p1;
        loser.hp = 0; loser.displayHp = 0;
        endRound(w);
        return;
      }
    }

    const c1 = readPlayerControls(CONTROLS.p1, g.p1.facing, false, null);
    const aiOut = g.mode === 'cpu' ? aiControls(g.ai, g.p2, g.p1, dt) : null;
    const c2 = readPlayerControls(CONTROLS.p2, g.p2.facing, g.mode === 'cpu', aiOut);

    g.p1.update(c1, g.p2, dt);
    g.p2.update(c2, g.p1, dt);

    // Specials fire a projectile at the active window's start.
    for (const [f, c] of [[g.p1, c1], [g.p2, c2]]) {
      if (f.state === 'attack' && f.attack && f.attack.kind === 'special' && !f.attack.fired) {
        if (f.attack.t >= f.attack.move.startup) {
          f.attack.fired = true;
          spawnProjectile(g.combat, f);
        }
      }
    }

    resolveMelee(g.combat, g.p1, g.p2);
    resolveMelee(g.combat, g.p2, g.p1);
    updateProjectiles(g.combat, g.p1, g.p2, dt);
    updateEffects(g.combat, dt);
    clampFighters();

    if (g.p1.hp <= 0) endRound(g.p2);
    else if (g.p2.hp <= 0) endRound(g.p1);

    if (wasPressed('KeyM')) toggleMute();
    if (wasPressed('Escape')) { g.phase = 'title'; g.phaseT = 0; }
    return;
  }

  if (g.phase === 'roundEnd') {
    updateEffects(g.combat, dt);
    g.p1.koPose += dt * 0.02;
    g.p2.koPose += dt * 0.02;
    if (g.phaseT > 170) {
      const w = g.p1.roundsWon >= ROUNDS_TO_WIN ? g.p1 : g.p2.roundsWon >= ROUNDS_TO_WIN ? g.p2 : null;
      if (w) endMatch(w);
      else { g.round += 1; startRound(); }
    }
    return;
  }

  if (g.phase === 'matchEnd') {
    if (wasPressed('KeyR') || mouseClicked()) {
      unlockAudio(); sfx.select();
      startMatch(g.mode);
    }
    if (wasPressed('Escape')) { g.phase = 'title'; g.phaseT = 0; }
    return;
  }
}

function render() {
  ctx.clearRect(0, 0, VIEW.W, VIEW.H);
  const sh = shakeOffset(g.combat);
  ctx.save();
  ctx.translate(sh.x, sh.y);
  drawStage(ctx, g.t);

  if (g.phase === 'title') {
    drawFighter(ctx, g.p1, g.t);
    drawFighter(ctx, g.p2, g.t);
  } else {
    // Draw the farther fighter first so overlaps look right.
    const order = g.p1.y <= g.p2.y ? [g.p1, g.p2] : [g.p2, g.p1];
    for (const f of order) drawFighter(ctx, f, g.t);
    drawProjectiles(ctx, g.combat);
    drawSparks(ctx, g.combat);
    drawFloats(ctx, g.combat);
  }
  ctx.restore();

  if (g.phase === 'title') {
    drawTitle(ctx, g, g.t);
    return;
  }
  drawHud(ctx, g);
  if (g.banner && g.banner.text) drawBanner(ctx, g.banner.text, g.banner.sub, g.banner.color);
  if (g.phase === 'matchEnd' && g.winner) drawWinner(ctx, g);
}

// Shot mode: pose once, render once, stop the loop (deterministic).
if (shotName) {
  applyShot(g, shotName);
  g.t = 12;
  render();
  document.title = `TIDE & TAIL — shot ${shotName}`;
} else {
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(3, Math.max(0.5, (now - last) / 16.667));
    last = now;
    update(dt);
    render();
    endFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

// Expose a tiny debug handle for play-testing.
window.__game = g;
