// Heads-up display and screens: health bars with the delayed ghost bar,
// special meters, timer, round pips, ROUND / FIGHT / K.O. banners, the
// title screen with clickable mode buttons, and the match winner screen.

import { VIEW, ROUND } from './config.js';

export const BTN_VERSUS = { x: 340, y: 402, w: 280, h: 74, label: '2P VERSUS', sub: 'two players, one keyboard' };
export const BTN_CPU = { x: 660, y: 402, w: 280, h: 74, label: 'VS CPU', sub: 'fight SABLE, the AI fencer' };
export const BTN_REMATCH = { x: 400, y: 520, w: 220, h: 64, label: 'REMATCH' };
export const BTN_TITLE = { x: 660, y: 520, w: 220, h: 64, label: 'TITLE' };

export function pointIn(btn, x, y) {
  return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
}

function bar(ctx, x, y, w, h, frac, ghostFrac, color, flip) {
  ctx.fillStyle = '#3d0f16';
  ctx.fillRect(x, y, w, h);
  const gw = w * Math.max(0, Math.min(1, ghostFrac));
  const hw = w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = '#f4f1e6';
  ctx.fillRect(flip ? x + w - gw : x, y, gw, h);
  ctx.fillStyle = color;
  ctx.fillRect(flip ? x + w - hw : x, y, hw, h);
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}

export function drawHud(ctx, game) {
  const { p1, p2 } = game;
  ctx.textBaseline = 'alphabetic';
  // Names
  ctx.fillStyle = '#f4f1e6';
  ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1 · BRINE', 42, 24 + 0);
  ctx.textAlign = 'right';
  ctx.fillText('P2 · SABLE', 1238, 24);
  // Health bars (names sit above via the labels drawn at y=24 baseline trick:
  // bars start at y=32)
  bar(ctx, 40, 34, 500, 30, p1.hp / p1.def.hp, p1.ghostHp / p1.def.hp, '#12e0c8', false);
  bar(ctx, 740, 34, 500, 30, p2.hp / p2.def.hp, p2.ghostHp / p2.def.hp, '#a678ff', true);
  // Meters
  meter(ctx, 40, 72, 500, p1, false, game.frame);
  meter(ctx, 740, 72, 500, p2, true, game.frame);
  // Timer
  ctx.fillStyle = 'rgba(8,8,20,0.82)';
  ctx.fillRect(588, 22, 104, 66);
  ctx.strokeStyle = '#e8e4da';
  ctx.lineWidth = 3;
  ctx.strokeRect(588, 22, 104, 66);
  ctx.fillStyle = game.timerSeconds <= 10 ? '#ff5d5d' : '#f4f1e6';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timerSeconds))), 640, 72);
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#b9b3d9';
  ctx.fillText('ROUND ' + game.round, 640, 108);
  // Round pips beside the timer
  pips(ctx, 566, 46, p1.roundsWon, '#12e0c8');
  pips(ctx, 714, 46, p2.roundsWon, '#a678ff');
}

function meter(ctx, x, y, w, f, flip, frame) {
  ctx.fillStyle = 'rgba(8,8,20,0.7)';
  ctx.fillRect(x, y, w, 13);
  const full = f.meter >= 100;
  const mw = w * (f.meter / 100);
  ctx.fillStyle = full ? (Math.sin(frame * 0.3) > 0 ? '#ffd23e' : '#ffef9e') : '#c9a227';
  ctx.fillRect(flip ? x + w - mw : x, y, mw, 13);
  ctx.strokeStyle = 'rgba(232,228,218,0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, 13);
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillStyle = full ? '#ffd23e' : '#8f89b3';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(full ? 'SPECIAL READY — ' + (flip ? '/' : 'H') : 'METER', flip ? x + w : x, y + 28);
}

function pips(ctx, cx, cy, won, color) {
  for (let i = 0; i < ROUND.winsNeeded; i++) {
    ctx.beginPath();
    ctx.arc(cx, cy + i * 22, 8, 0, Math.PI * 2);
    if (i < won) { ctx.fillStyle = color; ctx.fill(); }
    ctx.strokeStyle = '#e8e4da';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawBanner(ctx, game) {
  ctx.textAlign = 'center';
  if (game.phase === 'intro') {
    if (game.phaseT < ROUND.introRoundFrames) {
      bigText(ctx, 'ROUND ' + game.round, 118, '#f4f1e6', 300);
      smallText(ctx, 'Get ready...', 356);
    } else {
      bigText(ctx, 'FIGHT!', 118, '#ffd23e', 300);
    }
  } else if (game.phase === 'ko') {
    const grow = 1 + Math.min(0.25, game.phaseT * 0.006);
    bigText(ctx, 'K.O.!', 150 * grow, '#ff7d1c', 290);
    if (game.koByTimeout) smallText(ctx, 'TIME UP — decision', 380);
  } else if (game.phase === 'roundEnd') {
    bigText(ctx, game.roundWinner.def.name + ' TAKES THE ROUND', 54, '#f4f1e6', 320);
  }
}

function bigText(ctx, text, size, color, y) {
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.lineWidth = size / 9;
  ctx.strokeStyle = 'rgba(5,5,16,0.9)';
  ctx.strokeText(text, VIEW.w / 2, y);
  ctx.fillStyle = color;
  ctx.fillText(text, VIEW.w / 2, y);
}

function smallText(ctx, text, y) {
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillStyle = '#d8d2f0';
  ctx.fillText(text, VIEW.w / 2, y);
}

function drawButton(ctx, btn, mouse, accent) {
  const hover = pointIn(btn, mouse.x, mouse.y);
  ctx.fillStyle = hover ? accent : 'rgba(10,12,30,0.88)';
  ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = hover ? '#0b1030' : '#f4f1e6';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + (btn.sub ? 36 : 42));
  if (btn.sub) {
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = hover ? '#233' : '#b9b3d9';
    ctx.fillText(btn.sub, btn.x + btn.w / 2, btn.y + 60);
  }
}

export function drawTitle(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, 'rgba(5,6,20,0.55)');
  grad.addColorStop(0.6, 'rgba(5,6,20,0.25)');
  grad.addColorStop(1, 'rgba(5,6,20,0.78)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  ctx.textAlign = 'center';
  ctx.font = '900 104px system-ui, sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = 'rgba(5,5,16,0.9)';
  ctx.strokeText('TIDE & TAIL', 640, 168);
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('TIDE & TAIL', 640, 168);
  ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillStyle = '#f4f1e6';
  ctx.fillText('— HARBOUR CLASH —', 640, 232);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#b9b3d9';
  ctx.fillText('A two-player harbour brawl · Best of 3 rounds · 99 seconds', 640, 272);

  drawButton(ctx, BTN_VERSUS, game.mouse, '#12e0c8');
  drawButton(ctx, BTN_CPU, game.mouse, '#a678ff');

  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillStyle = '#f4f1e6';
  ctx.fillText('P1 BRINE — A/D move · W jump · S crouch/block · F light · G heavy · H special', 640, 540);
  ctx.fillText('P2 SABLE — ←/→ move · ↑ jump · ↓ crouch/block · , light · . heavy · / special', 640, 574);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#b9b3d9';
  ctx.fillText('Double-tap a direction to DASH · Hold AWAY to block · Full gold meter unlocks your special', 640, 612);
  ctx.fillText('Enter: 2P Versus · 2: VS CPU · R: rematch · Esc: title · M: mute', 640, 756);
}

export function drawWinner(ctx, game) {
  ctx.fillStyle = 'rgba(5,6,20,0.66)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = game.matchWinner;
  ctx.textAlign = 'center';
  bigText(ctx, w.def.name + ' WINS', 96, w.def.id === 'brine' ? '#12e0c8' : '#a678ff', 300);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#d8d2f0';
  ctx.fillText(w.def.epithet + ' rules the harbour tonight', 640, 356);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#b9b3d9';
  ctx.fillText(`Final rounds — BRINE ${game.p1.roundsWon} : ${game.p2.roundsWon} SABLE`, 640, 398);
  drawButton(ctx, BTN_REMATCH, game.mouse, '#ffd23e');
  drawButton(ctx, BTN_TITLE, game.mouse, '#f4f1e6');
}
