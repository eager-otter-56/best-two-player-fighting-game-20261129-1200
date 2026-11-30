// hud.js — health/ghost bars with portrait chips, SUPER meter, timer badge, pips,
// combo counters, callouts, round banners, title screen and winner screen.

import { VIEW_W } from './config.js';

export const TITLE_BUTTONS = [
  { id: 'versus', x: 430, y: 452, w: 420, h: 64, label: '2P  VERSUS' },
  { id: 'cpu', x: 430, y: 530, w: 420, h: 64, label: 'VS  CPU' },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function portrait(ctx, f, x, y) {
  const C = f.def.colors;
  rr(ctx, x, y, 62, 62, 10);
  ctx.fillStyle = '#1b1430';
  ctx.fill();
  ctx.strokeStyle = C.accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.save();
  rr(ctx, x, y, 62, 62, 10);
  ctx.clip();
  if (f.def.id === 'brine') {
    ctx.fillStyle = C.skin;
    ctx.beginPath();
    ctx.arc(x + 31, y + 40, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.accent;
    ctx.beginPath();
    ctx.arc(x + 31, y + 26, 19, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + 9, y + 24, 44, 6);
    ctx.fillStyle = C.glow;
    ctx.beginPath();
    ctx.arc(x + 40, y + 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5b3a24';
    ctx.beginPath();
    ctx.ellipse(x + 32, y + 47, 8.5, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.main;
    ctx.fillRect(x + 8, y + 54, 46, 10);
  } else {
    ctx.fillStyle = C.main;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + 31 + s * 12 - 6, y + 16);
      ctx.lineTo(x + 31 + s * 16, y - 2);
      ctx.lineTo(x + 31 + s * 12 + 8, y + 15);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = C.skin;
    ctx.beginPath();
    ctx.arc(x + 31, y + 36, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.glow;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + 34, y + 33);
    ctx.lineTo(x + 44, y + 33);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 42, y + 40);
      ctx.lineTo(x + 56, y + 38 + i * 4);
      ctx.stroke();
    }
    ctx.fillStyle = C.accent;
    ctx.fillRect(x + 12, y + 55, 38, 6);
  }
  ctx.restore();
}

function healthBar(ctx, game, idx, x, y, w, flip) {
  const f = game.fighters[idx];
  // Name + class (never mirrored: drawn outside the flip transform).
  ctx.font = "900 17px 'Arial Black', Arial, sans-serif";
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#14101f';
  const label = `${idx === 0 ? 'P1' : 'P2'}  ${f.def.name}`;
  const nameW = ctx.measureText(label).width;
  ctx.font = "700 12px Arial, sans-serif";
  const classW = ctx.measureText(f.def.classLabel).width;
  ctx.font = "900 17px 'Arial Black', Arial, sans-serif";
  if (!flip) {
    ctx.textAlign = 'left';
    ctx.strokeText(label, x, y - 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x, y - 6);
    ctx.font = "700 12px Arial, sans-serif";
    ctx.fillStyle = f.def.colors.accent;
    ctx.fillText(f.def.classLabel, x + nameW + 12, y - 6);
  } else {
    ctx.textAlign = 'right';
    ctx.strokeText(label, x + w, y - 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + w, y - 6);
    ctx.font = "700 12px Arial, sans-serif";
    ctx.fillStyle = f.def.colors.accent;
    ctx.fillText(f.def.classLabel, x + w - nameW - 12, y - 6);
  }
  void classW;
  ctx.save();
  if (flip) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.translate(-x, -y); }
  // Bar frame.
  rr(ctx, x - 3, y - 3, w + 6, 32, 7);
  ctx.fillStyle = '#14101f';
  ctx.fill();
  ctx.fillStyle = '#57182b';
  ctx.fillRect(x, y, w, 26);
  const ghostW = (f.hpGhost / 100) * w;
  const hpW = (f.hp / 100) * w;
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(x, y, ghostW, 26);
  const grad = ctx.createLinearGradient(x, y, x, y + 26);
  grad.addColorStop(0, '#b6f09a');
  grad.addColorStop(0.55, '#5ec94f');
  grad.addColorStop(1, '#2f9e3f');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, hpW, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(x, y, hpW, 8);
  // Segment ticks.
  ctx.strokeStyle = 'rgba(20,16,31,0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 10) * i, y + 2);
    ctx.lineTo(x + (w / 10) * i, y + 24);
    ctx.stroke();
  }
  // SUPER meter.
  const my = y + 34;
  rr(ctx, x - 2, my - 2, w + 4, 15, 5);
  ctx.fillStyle = '#14101f';
  ctx.fill();
  ctx.fillStyle = '#241a38';
  ctx.fillRect(x, my, w, 11);
  const full = f.meter >= 100;
  const pulse = full ? 0.75 + 0.25 * Math.sin(game.frame * 0.3) : 1;
  const mg = ctx.createLinearGradient(x, my, x + w, my);
  mg.addColorStop(0, '#c98a12');
  mg.addColorStop(1, '#ffd54a');
  ctx.globalAlpha = pulse;
  ctx.fillStyle = mg;
  ctx.fillRect(x, my, (f.meter / 100) * w, 11);
  ctx.globalAlpha = 1;
  ctx.restore();
  // SUPER label (unmirrored).
  ctx.font = "700 10px Arial, sans-serif";
  ctx.fillStyle = full ? '#ffd54a' : '#9d92b8';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillText(full ? 'SUPER READY!' : 'SUPER', flip ? x + w - 2 : x + 2, my + 24);
}

function comboText(ctx, game, idx) {
  const f = game.fighters[idx];
  if (f.combo < 2 || f.comboT <= 0) return;
  const x = idx === 0 ? 40 : VIEW_W - 40;
  ctx.save();
  ctx.textAlign = idx === 0 ? 'left' : 'right';
  const pop = f.comboT > 88 ? 1 + (f.comboT - 88) * 0.04 : 1;
  ctx.translate(x, 168);
  ctx.scale(pop, pop);
  ctx.font = "italic 900 44px 'Arial Black', Arial, sans-serif";
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#14101f';
  ctx.strokeText(`${f.combo} HIT`, 0, 0);
  ctx.fillStyle = f.def.colors.accent;
  ctx.fillText(`${f.combo} HIT`, 0, 0);
  ctx.font = "italic 700 17px Arial, sans-serif";
  ctx.lineWidth = 5;
  ctx.strokeText(`${f.comboDamage} DAMAGE`, 0, 26);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${f.comboDamage} DAMAGE`, 0, 26);
  ctx.restore();
}

export function drawHUD(ctx, game) {
  portrait(ctx, game.fighters[0], 16, 18);
  portrait(ctx, game.fighters[1], VIEW_W - 78, 18);
  healthBar(ctx, game, 0, 90, 24, 516, false);
  healthBar(ctx, game, 1, VIEW_W - 90 - 516, 24, 516, true);

  // Timer badge + round label.
  rr(ctx, 592, 12, 96, 66, 12);
  ctx.fillStyle = '#171126';
  ctx.fill();
  ctx.strokeStyle = '#ffd54a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = "900 40px 'Arial Black', Arial, sans-serif";
  ctx.fillStyle = game.timer <= 10 && game.screen === 'fight' ? '#ff5c5c' : '#ffffff';
  ctx.fillText(String(Math.max(0, game.timer)), 640, 58);
  ctx.font = "700 13px Arial, sans-serif";
  ctx.fillStyle = '#cfc4ea';
  ctx.fillText(`ROUND ${game.round}`, 640, 96);

  // Round-win pips (flanking the ROUND label, clear of the bars).
  for (let idx = 0; idx < 2; idx++) {
    const f = game.fighters[idx];
    for (let i = 0; i < 2; i++) {
      const x = idx === 0 ? 548 + i * 24 : 732 - i * 24;
      ctx.beginPath();
      ctx.arc(x, 90, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < f.wins ? '#ffd54a' : 'rgba(255,255,255,0.16)';
      ctx.fill();
      ctx.strokeStyle = '#14101f';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }

  comboText(ctx, game, 0);
  comboText(ctx, game, 1);

  // Callout (COUNTER! etc.).
  if (game.callout) {
    const c = game.callout;
    const p = c.t / c.life;
    ctx.save();
    ctx.globalAlpha = p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25;
    ctx.translate(640, 226);
    const s = p < 0.18 ? 0.6 + (p / 0.18) * 0.4 : 1;
    ctx.scale(s, s);
    ctx.textAlign = 'center';
    ctx.font = "italic 900 46px 'Arial Black', Arial, sans-serif";
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#14101f';
    ctx.strokeText(c.text, 0, 0);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, 0, 0);
    ctx.restore();
  }
}

export function drawBanner(ctx, game) {
  ctx.textAlign = 'center';
  if (game.screen === 'intro') {
    if (game.introPhase === 'round') {
      ctx.font = "italic 900 88px 'Arial Black', Arial, sans-serif";
      ctx.lineWidth = 14;
      ctx.strokeStyle = '#14101f';
      ctx.strokeText(`ROUND ${game.round}`, 640, 330);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`ROUND ${game.round}`, 640, 330);
      ctx.font = "700 24px Arial, sans-serif";
      ctx.fillStyle = '#ffd54a';
      ctx.fillText('Get ready…', 640, 372);
    } else {
      ctx.font = "italic 900 104px 'Arial Black', Arial, sans-serif";
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#14101f';
      ctx.strokeText('FIGHT!', 640, 340);
      ctx.fillStyle = '#ff8c1a';
      ctx.fillText('FIGHT!', 640, 340);
    }
  } else if (game.screen === 'roundEnd') {
    const s = Math.min(1.25, 0.7 + game.screenT * 0.02);
    ctx.save();
    ctx.translate(640, 320);
    ctx.scale(s, s);
    ctx.font = "italic 900 120px 'Arial Black', Arial, sans-serif";
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#14101f';
    ctx.strokeText('K.O.!', 0, 0);
    ctx.fillStyle = '#ff4747';
    ctx.fillText('K.O.!', 0, 0);
    ctx.restore();
    if (game.timeUp) {
      ctx.font = "700 26px Arial, sans-serif";
      ctx.fillStyle = '#ffffff';
      ctx.fillText('TIME UP', 640, 386);
    }
  }
}

export function drawTitle(ctx, game) {
  const grad = ctx.createLinearGradient(0, 120, 0, 700);
  grad.addColorStop(0, 'rgba(10,6,26,0.25)');
  grad.addColorStop(0.5, 'rgba(10,6,26,0.55)');
  grad.addColorStop(1, 'rgba(10,6,26,0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 800);
  ctx.textAlign = 'center';
  ctx.font = "italic 900 96px 'Arial Black', Arial, sans-serif";
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#14101f';
  ctx.strokeText('TIDE & TAIL', 640, 218);
  const tg = ctx.createLinearGradient(0, 140, 0, 220);
  tg.addColorStop(0, '#aef2e4');
  tg.addColorStop(0.6, '#2fd3b8');
  tg.addColorStop(1, '#ff8c1a');
  ctx.fillStyle = tg;
  ctx.fillText('TIDE & TAIL', 640, 218);
  ctx.font = "900 40px 'Arial Black', Arial, sans-serif";
  ctx.lineWidth = 9;
  ctx.strokeText('HARBOUR CLASH', 640, 276);
  ctx.fillStyle = '#ffd54a';
  ctx.fillText('HARBOUR CLASH', 640, 276);
  ctx.font = "700 19px Arial, sans-serif";
  ctx.fillStyle = '#e8e2f7';
  ctx.fillText('A two-player harbour brawl · Best of 3 rounds · 99 seconds', 640, 316);

  for (const b of TITLE_BUTTONS) {
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = b.id === 'versus' ? '#0d6e64' : '#55339c';
    ctx.fill();
    ctx.strokeStyle = '#ffd54a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = "900 30px 'Arial Black', Arial, sans-serif";
    ctx.fillStyle = '#ffffff';
    ctx.fillText(b.label, 640, b.y + 42);
  }
  ctx.font = "700 16px Arial, sans-serif";
  ctx.fillStyle = '#cfc4ea';
  ctx.fillText('Click a mode, or press Enter for 2P Versus · 2 for VS CPU', 640, 640);
  ctx.font = "600 15px Arial, sans-serif";
  ctx.fillStyle = '#a99cc9';
  ctx.fillText('Double-tap a direction to DASH · Attacks step in · Fill SUPER for your special', 640, 668);
}

export function drawWinner(ctx, game) {
  ctx.fillStyle = 'rgba(8,5,20,0.62)';
  ctx.fillRect(0, 0, VIEW_W, 800);
  const w = game.matchWinner;
  ctx.textAlign = 'center';
  ctx.font = "italic 900 84px 'Arial Black', Arial, sans-serif";
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#14101f';
  const txt = `${w.def.name} WINS!`;
  ctx.strokeText(txt, 640, 300);
  ctx.fillStyle = w.def.colors.accent;
  ctx.fillText(txt, 640, 300);
  ctx.font = "700 22px Arial, sans-serif";
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`Rounds ${game.fighters[0].wins} — ${game.fighters[1].wins}`, 640, 348);
  rr(ctx, 430, 420, 420, 60, 12);
  ctx.fillStyle = '#0d6e64';
  ctx.fill();
  ctx.strokeStyle = '#ffd54a';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = "900 26px 'Arial Black', Arial, sans-serif";
  ctx.fillStyle = '#ffffff';
  ctx.fillText('REMATCH  [R]', 640, 458);
  ctx.font = "700 18px Arial, sans-serif";
  ctx.fillStyle = '#cfc4ea';
  ctx.fillText('or press Esc for the title screen', 640, 516);
}

export const WINNER_BUTTON = { x: 430, y: 420, w: 420, h: 60 };
