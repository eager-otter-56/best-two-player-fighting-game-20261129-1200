// render.js — stage + fighter drawing.
// One job: everything the eye sees (dark harbour stage, two bright distinct silhouettes).

import { CANVAS_W, CANVAS_H, GROUND_Y, COLOURS } from './config.js';
import { attackPhase } from './fighter.js';

export function drawStage(ctx, t, shakeX, shakeY) {
  ctx.save();
  ctx.translate(shakeX, shakeY);
  // Sky gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, COLOURS.skyTop);
  sky.addColorStop(0.55, COLOURS.skyMid);
  sky.addColorStop(1, COLOURS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, CANVAS_W + 40, GROUND_Y + 20);
  // Moon + glow.
  ctx.fillStyle = '#f5e9c8';
  ctx.beginPath(); ctx.arc(1060, 120, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(245,233,200,0.12)';
  ctx.beginPath(); ctx.arc(1060, 120, 90, 0, Math.PI * 2); ctx.fill();
  // Distant cranes (parallax silhouettes).
  ctx.fillStyle = COLOURS.crane;
  drawCrane(ctx, 120, GROUND_Y - 40, 0.7);
  drawCrane(ctx, 420, GROUND_Y - 40, 0.9);
  drawCrane(ctx, 880, GROUND_Y - 40, 0.75);
  // Crane warning lights.
  ctx.fillStyle = COLOURS.craneLight;
  const blink = Math.sin(t / 30) > 0 ? 1 : 0.25;
  ctx.globalAlpha = blink;
  ctx.beginPath(); ctx.arc(120 + 78, GROUND_Y - 40 - 168, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(420 + 98, GROUND_Y - 40 - 216, 4, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // Lantern strings.
  drawLanterns(ctx, t);
  // Sea strip + wet dock floor.
  ctx.fillStyle = COLOURS.sea;
  ctx.fillRect(-20, GROUND_Y - 26, CANVAS_W + 40, 26);
  ctx.fillStyle = 'rgba(125,249,255,0.10)';
  for (let i = 0; i < 5; i++) {
    const w = 120 + ((i * 137) % 200);
    ctx.fillRect(((i * 271 + t * 0.2) % (CANVAS_W + 200)) - 100, GROUND_Y - 20 + i * 4, w, 2);
  }
  ctx.fillStyle = COLOURS.floor;
  ctx.fillRect(-20, GROUND_Y, CANVAS_W + 40, CANVAS_H - GROUND_Y);
  // Dock planks + reflection sheen.
  ctx.strokeStyle = COLOURS.floorLine;
  ctx.lineWidth = 2;
  for (let x = 40; x < CANVAS_W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x, CANVAS_H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,176,46,0.06)';
  ctx.fillRect(-20, GROUND_Y + 40, CANVAS_W + 40, 60);
  ctx.restore();
}

function drawCrane(ctx, x, baseY, s) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  ctx.fillRect(0, -240, 16, 240);           // mast
  ctx.fillRect(-14, -252, 44, 14);          // cab
  ctx.fillRect(16, -246, 130, 10);          // jib
  ctx.beginPath(); ctx.moveTo(8, -240); ctx.lineTo(146, -236); ctx.lineTo(8, -180); ctx.closePath(); ctx.fill();
  ctx.fillRect(140, -236, 3, 60);           // cable
  ctx.fillRect(132, -176, 18, 12);          // hook block
  ctx.restore();
}

function drawLanterns(ctx, t) {
  ctx.strokeStyle = 'rgba(20,14,40,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(60, 210); ctx.quadraticCurveTo(640, 300, 1220, 210); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const px = 90 + i * 96;
    const py = 210 + Math.sin((px - 640) / 640 * Math.PI) * 62;
    const sway = Math.sin(t / 40 + i) * 3;
    const col = COLOURS.lantern[i % COLOURS.lantern.length];
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.arc(px + sway, py + 14, 9, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(px + sway, py + 14, 20, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

// Draw one fighter. Pose comes from state + attack phase; flash = white hit-flash.
export function drawFighter(ctx, f, t) {
  const def = f.def;
  const h = f.state === 'crouch' ? def.crouchHeight : def.height;
  const w = def.width;
  const dir = f.facing;
  ctx.save();
  ctx.translate(f.x, f.y);
  // Wet-dock reflection.
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = def.body;
  ctx.fillRect(-w / 2, 2, w, 26);
  ctx.globalAlpha = 1;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 4, w * 0.62, 7, 0, 0, Math.PI * 2); ctx.fill();

  const bob = f.state === 'idle' ? Math.sin(t / 22 + (f.id === 'sable' ? 2 : 0)) * 2 : 0;
  const lean = f.state === 'walk' ? 0.08 * dir : 0;
  ctx.translate(0, bob);
  ctx.rotate(lean);
  if (f.state === 'ko') ctx.rotate(1.35 * dir); // fallen flat
  ctx.scale(dir, 1); // face the opponent

  const flash = f.flash > 0;
  const body = flash ? '#ffffff' : def.body;
  const trim = flash ? '#ffffff' : def.trim;
  const skin = flash ? '#ffffff' : def.skin;

  if (f.id === 'brine') drawBrine(ctx, f, body, trim, skin, h, w, t);
  else drawSable(ctx, f, body, trim, skin, h, w, t);
  ctx.restore();
}

// Attack range arc, drawn AFTER both fighters so it is never occluded by the
// opponent's body. Visible during startup/active of heavy & special moves.
export function drawAttackArc(ctx, f) {
  if (f.state !== 'attack' || !f.move) return;
  const phase = attackPhase(f);
  if ((phase === 'startup' || phase === 'active') && f.move.damage >= 9) {
    const h = f.state === 'crouch' ? f.def.crouchHeight : f.def.height;
    ctx.save();
    ctx.globalAlpha = phase === 'active' ? 0.8 : 0.4;
    ctx.strokeStyle = f.flash > 0 ? '#ffffff' : f.def.trim;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(f.x, f.y - h * 0.55, f.move.range, -0.5, 0.6);
    ctx.stroke();
    ctx.restore();
  }
}

function drawBrine(ctx, f, body, trim, skin, h, w, t) {
  // BIG square silhouette: wide torso, hard hat, crane-hook arm.
  const crouch = f.state === 'crouch';
  const top = -h;
  // Legs.
  ctx.fillStyle = '#20242e';
  const step = f.state === 'walk' ? Math.sin(t / 6) * 8 : 0;
  ctx.fillRect(-w / 2 + 6, -34 + step * 0.3, 18, 34 - step * 0.3);
  ctx.fillRect(w / 2 - 24, -34 - step * 0.3, 18, 34 + step * 0.3);
  // Torso (square, broad).
  ctx.fillStyle = body;
  ctx.fillRect(-w / 2, top + 34, w, h - 34 - 34);
  // Safety-orange vest stripes.
  ctx.fillStyle = trim;
  ctx.fillRect(-w / 2, top + 58, w, 8);
  ctx.fillRect(-w / 2, top + 82, w, 8);
  // Belt + buckle.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(-w / 2, top + h - 44, w, 10);
  ctx.fillStyle = trim;
  ctx.fillRect(-8, top + h - 45, 16, 12);
  // Head + hard hat.
  ctx.fillStyle = skin;
  ctx.fillRect(-16, top + 2, 32, 32);
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.arc(0, top + 6, 20, Math.PI, 0); ctx.fill();
  ctx.fillRect(-24, top + 2, 48, 6);
  // Eye (determined).
  ctx.fillStyle = '#101018';
  ctx.fillRect(6, top + 14, 6, 6);
  // Back arm.
  ctx.fillStyle = body;
  ctx.fillRect(-w / 2 - 6, top + 44, 14, 46);
  // Front arm: pose by attack phase.
  const phase = f.state === 'attack' ? attackPhase(f) : null;
  ctx.fillStyle = body;
  if (phase === 'startup') {
    // Wind-up: arm pulled far back.
    ctx.fillRect(-w / 2 - 26, top + 40, 40, 14);
    ctx.fillStyle = trim;
    ctx.fillRect(-w / 2 - 30, top + 38, 10, 18);
  } else if (phase === 'active') {
    // Hook extended forward with the crane hook.
    ctx.fillRect(w / 2 - 8, top + 48, 52, 14);
    ctx.strokeStyle = trim; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(w / 2 + 48, top + 66, 10, 0, Math.PI * 1.4); ctx.stroke();
  } else if (phase === 'recovery') {
    ctx.fillRect(w / 2 - 8, top + 52, 34, 14);
  } else if (f.state === 'blockstun' || f.blocking) {
    ctx.fillRect(w / 2 - 4, top + 40, 14, 52);
    ctx.fillStyle = trim;
    ctx.fillRect(w / 2 - 4, top + 40, 14, 10);
  } else {
    // Guard: fists up.
    ctx.fillRect(w / 2 - 6, top + 46, 30, 13);
    ctx.fillStyle = skin;
    ctx.fillRect(w / 2 + 20, top + 42, 12, 12);
  }
  if (crouch) { /* crouch already shortens h; pose reads via height */ }
}

function drawSable(ctx, f, body, trim, skin, h, w, t) {
  // THIN tall silhouette: long coat, cat ears, rapier.
  const top = -h;
  const crouch = f.state === 'crouch';
  // Legs (long, thin).
  ctx.fillStyle = '#1a1026';
  const step = f.state === 'walk' ? Math.sin(t / 5) * 10 : 0;
  ctx.fillRect(-8, -46 + step * 0.3, 7, 46 - step * 0.3);
  ctx.fillRect(2, -46 - step * 0.3, 7, 46 + step * 0.3);
  // Long coat.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, top + 52);
  ctx.lineTo(w / 2 - 4, top + 52);
  ctx.lineTo(w / 2 + 6, -6);
  ctx.lineTo(-w / 2 - 6, -6);
  ctx.closePath(); ctx.fill();
  // Neon sash.
  ctx.fillStyle = trim;
  ctx.fillRect(-w / 2 + 2, top + 76, w - 4, 6);
  // Chest + collar.
  ctx.fillStyle = body;
  ctx.fillRect(-w / 2 + 6, top + 30, w - 12, 26);
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 6, top + 30); ctx.lineTo(0, top + 48); ctx.lineTo(w / 2 - 6, top + 30); ctx.closePath(); ctx.fill();
  // Head + cat ears.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(0, top + 16, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-13, top + 8); ctx.lineTo(-9, top - 12); ctx.lineTo(-2, top + 2); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(13, top + 8); ctx.lineTo(9, top - 12); ctx.lineTo(2, top + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.moveTo(-11, top + 5); ctx.lineTo(-9, top - 6); ctx.lineTo(-5, top + 1); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(11, top + 5); ctx.lineTo(9, top - 6); ctx.lineTo(5, top + 1); ctx.closePath(); ctx.fill();
  // Eye (narrow, yellow).
  ctx.fillStyle = trim;
  ctx.fillRect(4, top + 12, 8, 3);
  // Tail: sways, flicks on light attack.
  const phase = f.state === 'attack' ? attackPhase(f) : null;
  const flick = phase === 'active' && f.move && f.move.damage <= 6 ? 26 : 0;
  ctx.strokeStyle = body; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2, -60);
  ctx.quadraticCurveTo(-w / 2 - 34, -90 + Math.sin(t / 18) * 6, -w / 2 - 20 - flick, -120 + flick);
  ctx.stroke();
  // Rapier arm.
  ctx.fillStyle = body;
  if (phase === 'active' && f.move && f.move.damage >= 9) {
    // Lantern Slash: blade extended.
    ctx.fillRect(w / 2 - 4, top + 56, 26, 10);
    ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w / 2 + 20, top + 60); ctx.lineTo(w / 2 + 96, top + 44); ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath(); ctx.arc(w / 2 + 98, top + 44, 7, 0, Math.PI * 2); ctx.fill();
  } else if (phase === 'active') {
    // Tail Flick: quick poke, blade low.
    ctx.fillRect(w / 2 - 4, top + 60, 30, 9);
    ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w / 2 + 24, top + 64); ctx.lineTo(w / 2 + 74, top + 64); ctx.stroke();
  } else if (phase === 'startup') {
    ctx.fillRect(w / 2 - 10, top + 56, 22, 10);
  } else if (f.state === 'blockstun' || f.blocking) {
    ctx.fillRect(w / 2 - 4, top + 44, 10, 48);
  } else {
    // En garde: blade angled up.
    ctx.fillRect(w / 2 - 4, top + 56, 20, 9);
    ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w / 2 + 14, top + 60); ctx.lineTo(w / 2 + 52, top + 22); ctx.stroke();
  }
  if (crouch) { /* crouch shortens h; pose reads via height */ }
}

export function drawSparks(ctx, c) {
  for (const s of c.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2); ctx.fill();
    // Star cross on big sparks.
    if (s.size > 4) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x - s.size * 2, s.y); ctx.lineTo(s.x + s.size * 2, s.y);
      ctx.moveTo(s.x, s.y - s.size * 2); ctx.lineTo(s.x, s.y + s.size * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  for (const fl of c.floaters) {
    ctx.globalAlpha = Math.min(1, fl.life / 20);
    ctx.fillStyle = fl.color;
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fl.text, fl.x, fl.y);
  }
  ctx.globalAlpha = 1;
}
