// hud.js — health bars, timer, round pips, banners.
// One job: everything overlaid on the fight (bars, ghost damage, meter, text).

import { CANVAS_W, COLOURS } from './config.js';

export function createHudState() {
  return {
    ghost1: 100, ghost2: 100, // delayed white bars that drain after the red bar
    banner: null, bannerT: 0, // {text, sub, color}
    freeze: false, // screenshot poses set this: ghost bar + banner stay put
  };
}

export function showBanner(hud, text, sub, color) {
  hud.banner = { text, sub: sub || '', color: color || COLOURS.text };
  hud.bannerT = 0;
}

function drawHealthBar(ctx, x, y, w, hp, ghost, flip, name, meter, meterFull) {
  // Name.
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = flip ? 'right' : 'left';
  ctx.fillStyle = COLOURS.text;
  ctx.fillText(name, flip ? x + w : x, y - 34);
  // Bar frame.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, w + 6, 26);
  // Ghost (white) bar drains slowly toward the red bar.
  const gw = (ghost / 100) * w;
  ctx.fillStyle = COLOURS.hudGhost;
  if (flip) ctx.fillRect(x + w - gw, y, gw, 20);
  else ctx.fillRect(x, y, gw, 20);
  // Red health.
  const hw = Math.max(0, (hp / 100)) * w;
  ctx.fillStyle = hp > 25 ? COLOURS.hudRed : '#ff9d2e';
  if (flip) ctx.fillRect(x + w - hw, y, hw, 20);
  else ctx.fillRect(x, y, hw, 20);
  // Meter bar under health.
  const mw = (meter / 100) * w;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y + 27, w + 6, 10);
  ctx.fillStyle = meterFull ? COLOURS.hudMeterFull : COLOURS.hudMeter;
  if (flip) ctx.fillRect(x + w - mw, y + 30, mw, 4);
  else ctx.fillRect(x, y + 30, mw, 4);
  if (meterFull) {
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'center';
    // Dark backing so the label stays readable over the moon glow.
    const tw = ctx.measureText('SPECIAL READY').width;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(x + w / 2 - tw / 2 - 5, y + 41, tw + 10, 15);
    ctx.fillStyle = COLOURS.hudMeterFull;
    ctx.fillText('SPECIAL READY', x + w / 2, y + 52);
  }
}

export function drawHud(ctx, hud, p1, p2, timeLeft, round, mode) {
  // Ghost bars chase the real HP — unless frozen for a screenshot pose.
  if (!hud.freeze) {
    hud.ghost1 = Math.max(p1.hp, hud.ghost1 - 0.25);
    hud.ghost2 = Math.max(p2.hp, hud.ghost2 - 0.25);
  }
  const barW = 480;
  drawHealthBar(ctx, 40, 58, barW, p1.hp, hud.ghost1, false, 'BRINE · P1', p1.meter, p1.meter >= 100);
  drawHealthBar(ctx, CANVAS_W - 40 - barW, 58, barW, p2.hp, hud.ghost2, true, 'SABLE · ' + (mode === 'cpu' ? 'CPU' : 'P2'), p2.meter, p2.meter >= 100);
  // Timer.
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(CANVAS_W / 2 - 52, 46, 104, 52);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, Math.ceil(timeLeft))), CANVAS_W / 2, 86);
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < p1.roundsWon ? COLOURS.brineTrim : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(60 + i * 26, 120, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? COLOURS.sableTrim : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(CANVAS_W - 60 - i * 26, 120, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = COLOURS.textDim;
  ctx.textAlign = 'left';
  ctx.fillText('ROUND ' + round, 40, 152);
  // Banner.
  if (hud.banner) {
    if (!hud.freeze) hud.bannerT += 1;
    const a = hud.bannerT < 8 ? hud.bannerT / 8 : hud.bannerT > 110 ? Math.max(0, 1 - (hud.bannerT - 110) / 20) : 1;
    ctx.globalAlpha = a;
    ctx.fillStyle = hud.banner.color;
    ctx.font = 'bold 84px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(hud.banner.text, CANVAS_W / 2, 330);
    if (hud.banner.sub) {
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.fillStyle = COLOURS.text;
      ctx.fillText(hud.banner.sub, CANVAS_W / 2, 380);
    }
    ctx.globalAlpha = 1;
  }
}

export function drawTitle(ctx, t, mouse) {
  ctx.fillStyle = 'rgba(10,8,28,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.hudMeterFull;
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText('TWO-PLAYER FIGHTING · DUSK HARBOUR', CANVAS_W / 2, 150);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 96px Arial, sans-serif';
  ctx.fillText('TIDE & TAIL', CANVAS_W / 2, 250);
  ctx.fillStyle = COLOURS.brineTrim;
  ctx.font = 'bold 44px Arial, sans-serif';
  ctx.fillText('— HARBOUR CLASH —', CANVAS_W / 2, 310);
  ctx.fillStyle = COLOURS.textDim;
  ctx.font = '20px Arial, sans-serif';
  ctx.fillText('BRINE, the crane-operator · heavy hits, short reach', CANVAS_W / 2, 360);
  ctx.fillText('SABLE, the shadow-cat fencer · long reach, fast recovery', CANVAS_W / 2, 390);
  // Mode buttons.
  const buttons = [
    { id: 'versus', label: '2P VERSUS', sub: 'two players, one keyboard', x: CANVAS_W / 2 - 320, y: 440, w: 280, h: 84 },
    { id: 'cpu', label: 'VS CPU', sub: 'fight SABLE alone', x: CANVAS_W / 2 + 40, y: 440, w: 280, h: 84 },
  ];
  for (const b of buttons) {
    const hover = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    ctx.fillStyle = hover ? '#3a2f6e' : 'rgba(30,22,60,0.9)';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = hover ? COLOURS.hudMeterFull : COLOURS.textDim;
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = COLOURS.text;
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 38);
    ctx.fillStyle = COLOURS.textDim;
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText(b.sub, b.x + b.w / 2, b.y + 64);
  }
  ctx.fillStyle = COLOURS.textDim;
  ctx.font = '18px Arial, sans-serif';
  ctx.fillText('P1  A/D move · W jump · S crouch/block · F light · G heavy · H special', CANVAS_W / 2, 580);
  ctx.fillText('P2  ←/→ move · ↑ jump · ↓ crouch/block · , light · . heavy · / special', CANVAS_W / 2, 610);
  ctx.fillText('Enter / click to confirm · R rematch · Esc back to title', CANVAS_W / 2, 640);
  ctx.fillStyle = COLOURS.hudMeter;
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText('Block by holding AWAY from your opponent — blocked hits chip you for 20%', CANVAS_W / 2, 690);
  return buttons;
}

export function drawMatchEnd(ctx, winner, loserName) {
  ctx.fillStyle = 'rgba(10,8,28,0.6)';
  ctx.fillRect(0, 0, CANVAS_W, 800);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOURS.hudMeterFull;
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('WINNER', CANVAS_W / 2, 220);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 110px Arial, sans-serif';
  ctx.fillText(winner.def.name, CANVAS_W / 2, 350);
  ctx.fillStyle = COLOURS.textDim;
  ctx.font = '26px Arial, sans-serif';
  ctx.fillText(winner.def.title + ' takes the harbour · ' + loserName + ' goes down with the tide', CANVAS_W / 2, 400);
  ctx.fillStyle = COLOURS.text;
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText('Press R or click for a REMATCH · Esc for the TITLE screen', CANVAS_W / 2, 480);
}
