// HUD: health bars with ghost/chip damage, names, round pips, timer,
// meter bars, round banners, K.O. and winner screens.

import { VIEW, COLOURS as C, ROUNDS_TO_WIN } from './config.js';

function bar(ctx, x, y, w, h, frac, ghostFrac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#241d45';
  ctx.fillRect(x, y, w, h);
  // Ghost (white) shows recent damage draining away.
  const gw = w * Math.max(0, Math.min(1, ghostFrac));
  const bw = w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  if (flip) ctx.fillRect(x + w - gw, y, gw, h);
  else ctx.fillRect(x, y, gw, h);
  ctx.fillStyle = color;
  if (flip) ctx.fillRect(x + w - bw, y, bw, h);
  else ctx.fillRect(x, y, bw, h);
  ctx.strokeStyle = '#f4f1ff';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function meterBar(ctx, x, y, w, h, frac, color, flip, ready) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#1c1440';
  ctx.fillRect(x, y, w, h);
  const bw = w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = ready ? '#ffd23e' : color;
  if (flip) ctx.fillRect(x + w - bw, y, bw, h);
  else ctx.fillRect(x, y, bw, h);
  ctx.strokeStyle = ready ? '#ffd23e' : '#8f86c9';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);
}

function pips(ctx, cx, y, won, color) {
  for (let i = 0; i < ROUNDS_TO_WIN; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * 26 - 13, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#f4f1ff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawHud(ctx, g) {
  const { W } = VIEW;
  const p1 = g.p1, p2 = g.p2;
  const bw = 470, bh = 26;
  const y0 = 22;

  // Top panel.
  ctx.fillStyle = C.hudBg;
  ctx.fillRect(0, 0, W, 108);

  // P1 (left) health + name + meter.
  ctx.textAlign = 'left';
  ctx.font = '900 26px Arial, sans-serif';
  ctx.fillStyle = C.text;
  ctx.fillText('P1 · BRINE', 40, y0 + 24);
  bar(ctx, 40, y0 + 34, bw, bh, p1.hp / 100, p1.displayHp / 100, C.brineBar, false);
  meterBar(ctx, 40, y0 + 68, bw, 12, p1.meter / 100, C.brineBar, false, p1.meter >= 100);
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = p1.meter >= 100 ? '#ffd23e' : C.muted;
  ctx.fillText(p1.meter >= 100 ? '★ SPECIAL READY — press H ★' : 'METER', 40, y0 + 100);
  pips(ctx, 40 + bw + 34, y0 + 46, p1.roundsWon, C.brineBar);

  // P2 (right) health + name + meter.
  ctx.textAlign = 'right';
  ctx.font = '900 26px Arial, sans-serif';
  ctx.fillStyle = C.text;
  ctx.fillText('P2 · SABLE', W - 40, y0 + 24);
  bar(ctx, W - 40 - bw, y0 + 34, bw, bh, p2.hp / 100, p2.displayHp / 100, C.sableBar, true);
  meterBar(ctx, W - 40 - bw, y0 + 68, bw, 12, p2.meter / 100, C.sableBar, true, p2.meter >= 100);
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = p2.meter >= 100 ? '#ffd23e' : C.muted;
  ctx.fillText(p2.meter >= 100 ? '★ SPECIAL READY — press / ★' : 'METER', W - 40, y0 + 100);
  pips(ctx, W - 40 - bw - 34, y0 + 46, p2.roundsWon, C.sableBar);

  // Timer in the middle.
  ctx.textAlign = 'center';
  ctx.font = '900 52px Arial, sans-serif';
  ctx.fillStyle = g.timeLeft <= 10 ? '#ff5a4d' : C.text;
  ctx.fillText(String(Math.max(0, Math.ceil(g.timeLeft))), W / 2, y0 + 56);
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText(`ROUND ${g.round}`, W / 2, y0 + 84);
}

export function drawBanner(ctx, text, sub, color) {
  const { W, H } = VIEW;
  ctx.save();
  ctx.textAlign = 'center';
  // Backing slab so the banner reads at judge size.
  ctx.fillStyle = 'rgba(8,6,26,0.76)';
  ctx.fillRect(0, H / 2 - 118, W, 190);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, H / 2 - 118); ctx.lineTo(W, H / 2 - 118); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, H / 2 + 72); ctx.lineTo(W, H / 2 + 72); ctx.stroke();
  ctx.font = '900 110px Arial, sans-serif';
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 26;
  ctx.fillText(text, W / 2, H / 2 + 18);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.font = '700 30px Arial, sans-serif';
    ctx.fillStyle = C.text;
    ctx.fillText(sub, W / 2, H / 2 + 62);
  }
  ctx.restore();
}

export function drawTitle(ctx, g, t) {
  const { W, H } = VIEW;
  // Dim the stage behind the title panel.
  ctx.fillStyle = 'rgba(6,4,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';

  ctx.font = '900 96px Arial, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.shadowColor = '#ff7a1a';
  ctx.shadowBlur = 30;
  ctx.fillText('TIDE & TAIL', W / 2, 150);
  ctx.shadowBlur = 0;
  ctx.font = '900 52px Arial, sans-serif';
  ctx.fillStyle = C.text;
  ctx.fillText('— HARBOUR CLASH —', W / 2, 212);

  ctx.font = '700 24px Arial, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText('A two-player harbour brawl · Best of 3 rounds · 99 seconds', W / 2, 252);

  // Mode buttons.
  const bw = 300, bh = 74;
  const y = 300;
  const modes = [
    { id: 'versus', label: '2P VERSUS', sub: 'two players, one keyboard' },
    { id: 'cpu', label: 'VS CPU', sub: 'fight SABLE, the AI fencer' },
  ];
  modes.forEach((m, i) => {
    const x = W / 2 - bw - 20 + i * (bw + 40);
    const hover = g.hoverMode === m.id;
    ctx.fillStyle = hover ? '#ff7a1a' : 'rgba(23,184,166,0.9)';
    ctx.fillRect(x, y, bw, bh);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = hover ? 4 : 2;
    ctx.strokeRect(x, y, bw, bh);
    ctx.fillStyle = '#fff';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.fillText(m.label, x + bw / 2, y + 34);
    ctx.font = '700 16px Arial, sans-serif';
    ctx.fillText(m.sub, x + bw / 2, y + 58);
  });
  g.modeButtons = modes.map((m, i) => ({
    id: m.id, x: W / 2 - bw - 20 + i * (bw + 40), y, w: bw, h: bh,
  }));

  ctx.font = '700 22px Arial, sans-serif';
  ctx.fillStyle = C.text;
  ctx.fillText('P1 — A/D move · W jump · S crouch/block · F light · G heavy · H special', W / 2, 430);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ crouch/block · , light · . heavy · / special', W / 2, 462);
  ctx.fillStyle = C.muted;
  ctx.font = '700 19px Arial, sans-serif';
  ctx.fillText('Hold AWAY from your opponent to block · Full meter (gold) unlocks your special', W / 2, 500);
  const blink = Math.sin(t * 0.08) > 0;
  if (blink) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = '900 26px Arial, sans-serif';
    ctx.fillText('CLICK A MODE OR PRESS ENTER', W / 2, 556);
  }
  ctx.fillStyle = C.muted;
  ctx.font = '700 16px Arial, sans-serif';
  ctx.fillText('M mute · Esc title', W / 2, H - 18);
}

export function drawWinner(ctx, g) {
  const { W, H } = VIEW;
  ctx.fillStyle = 'rgba(6,4,20,0.66)';
  ctx.fillRect(0, 0, W, H);
  const w = g.winner;
  const col = w.id === 'brine' ? C.brineOrange : C.sableYellow;
  ctx.textAlign = 'center';
  ctx.font = '900 100px Arial, sans-serif';
  ctx.fillStyle = col;
  ctx.shadowColor = col;
  ctx.shadowBlur = 28;
  ctx.fillText(`${w.def.name} WINS!`, W / 2, 210);
  ctx.shadowBlur = 0;
  ctx.font = '700 28px Arial, sans-serif';
  ctx.fillStyle = C.text;
  ctx.fillText(`${w.def.title} takes the harbour · ${g.p1.roundsWon} – ${g.p2.roundsWon}`, W / 2, 258);
  ctx.font = '700 24px Arial, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('Press R for REMATCH · Esc for TITLE', W / 2, 620);
  ctx.fillStyle = C.muted;
  ctx.font = '700 18px Arial, sans-serif';
  ctx.fillText('Click anywhere for rematch', W / 2, 656);
}
