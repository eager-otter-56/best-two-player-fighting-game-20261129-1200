// render.js — stage, cel-outlined fighter figures with state poses, projectiles and battle effects.

import { VIEW_W, VIEW_H, FLOOR_Y } from './config.js';

const OUTLINE = '#14101f';

function path(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
}

function limb(ctx, pts, w, color, ghost) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (!ghost) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = w + 5;
    path(ctx, pts);
    ctx.stroke();
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  path(ctx, pts);
  ctx.stroke();
}

function blob(ctx, pts, fill, ghost) {
  path(ctx, pts);
  ctx.closePath();
  if (!ghost) {
    ctx.fillStyle = OUTLINE;
    ctx.save();
    ctx.translate(0, 3);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = fill;
  ctx.fill();
  if (!ghost) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function circle(ctx, x, y, r, fill, ghost) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (!ghost) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }

// Attack extension 0..1 (windup negative) from the fighter's move timing.
function attackExt(f) {
  if (f.state !== 'attack' || !f.move) return 0;
  const m = f.move;
  const phase = f.movePhase();
  if (phase === 'startup') return -0.35 * (1 - f.stateT / Math.max(1, m.startup));
  if (phase === 'active') return 1;
  const recStart = m.startup + m.active;
  return Math.max(0, 1 - (f.stateT - recStart) / Math.max(1, m.recovery));
}

function poseMode(f) {
  if (f.state === 'ko') return 'ko';
  if (f.state === 'win') return 'win';
  if (f.state === 'hit') return 'hit';
  if (f.state === 'blockstun') return 'block';
  if (f.state === 'attack') return 'attack-' + f.moveKind;
  if (f.state === 'dash') return 'dash';
  if (!f.grounded) return 'jump';
  if (f.blocking) return 'block';
  if (f.state === 'crouch') return 'crouch';
  if (f.state === 'walk') return 'walk';
  return 'idle';
}

// ---------------------------------------------------------------- BRINE
function drawBrine(ctx, f, time, ghost) {
  const C = ghost ? null : f.def.colors;
  const col = (k) => (ghost ? ghost : C[k]);
  const mode = poseMode(f);
  const ext = attackExt(f);
  const bob = mode === 'idle' ? Math.sin(time * 0.11 + f.idlePhase) * 3.5 : 0;
  const crouchDrop = mode === 'crouch' || mode === 'block' ? 34 : 0;
  const hipY = -148 + crouchDrop + bob;
  const shY = -268 + crouchDrop + bob * 1.4;
  const swing = mode === 'walk' ? Math.sin(f.walkPhase) * 24 : 0;
  const air = !f.grounded;

  // Back leg + front leg (heavy dock boots).
  const backFoot = air ? [-6, -52] : [-28 - swing, 0];
  const frontFoot = air ? [30, -34] : [34 + swing, 0];
  const backKnee = [backFoot[0] + 6, hipY + (air ? 44 : 74)];
  const frontKnee = [frontFoot[0] - 4, hipY + (air ? 38 : 74)];
  limb(ctx, [[-14, hipY], backKnee, backFoot], 20, col('pants'), ghost);
  limb(ctx, [[14, hipY], frontKnee, frontFoot], 20, col('pants'), ghost);
  if (!ghost) {
    for (const ft of [backFoot, frontFoot]) {
      ctx.fillStyle = C.dark;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(ft[0] - 13, ft[1] - 11, 32, 12, 5);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Back arm (behind torso).
  const backHand = mode === 'block' ? [64, -196 + crouchDrop] : [-46, -168 + crouchDrop];
  limb(ctx, [[-32, shY + 14], [-58, shY + 58], backHand], 14, col('shade'), ghost);
  circle(ctx, backHand[0], backHand[1], 9, col('skin'), ghost);

  // Torso: broad vest with orange safety band and belt.
  blob(ctx, [[-56, shY - 4], [56, shY - 4], [47, hipY + 4], [-47, hipY + 4]], col('main'), ghost);
  if (!ghost) {
    ctx.fillStyle = C.shade;
    ctx.beginPath();
    ctx.moveTo(18, shY - 2);
    ctx.lineTo(56, shY - 4);
    ctx.lineTo(47, hipY + 4);
    ctx.lineTo(16, hipY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.accent;
    ctx.fillRect(-52, shY + 66, 106, 24);
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.strokeRect(-52, shY + 66, 106, 24);
    ctx.fillStyle = C.dark;
    ctx.fillRect(-47, hipY - 12, 96, 15);
    ctx.fillStyle = C.glow;
    ctx.fillRect(-8, hipY - 10, 17, 11);
  }

  // Head: face, moustache, hard hat with lamp.
  const hx = 3, hy = shY - 44 + bob * 0.5;
  circle(ctx, hx, hy, 33, col('skin'), ghost);
  if (!ghost) {
    ctx.fillStyle = '#5b3a24';
    ctx.beginPath();
    ctx.ellipse(hx + 3, hy + 13, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(hx + 13, hy - 4, 3.4, 0, Math.PI * 2);
    ctx.fill();
    // Hard hat dome + brim.
    ctx.fillStyle = C.accent;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(hx, hy - 8, 36, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(hx - 44, hy - 12, 90, 10, 5);
    ctx.fill();
    ctx.stroke();
    // Headlamp.
    ctx.save();
    ctx.shadowColor = C.glow;
    ctx.shadowBlur = 14;
    ctx.fillStyle = C.glow;
    ctx.beginPath();
    ctx.arc(hx + 17, hy - 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Front arm + crane-hook gauntlet.
  let elbow, hand, hookR = 19;
  const idleHand = [58, -172 + crouchDrop];
  if (mode === 'attack-light') { const e = Math.max(0, ext); elbow = [70, shY + 30]; hand = [lerp(58, 132, e), lerp(-196, -228, e) + crouchDrop]; }
  else if (mode === 'attack-heavy') { const e = Math.max(0, ext); elbow = [64, shY + 22]; hand = [lerp(-16, 178, e), lerp(-292, -224, e) + crouchDrop]; hookR = 19 + 13 * e; }
  else if (mode === 'attack-air') { elbow = [66, shY + 36]; hand = [118, -150]; }
  else if (mode === 'attack-special') { elbow = [58, shY + 6]; hand = [88, shY - 42]; }
  else if (mode === 'block') { elbow = [62, shY + 40]; hand = [76, -216 + crouchDrop]; }
  else if (mode === 'win') { elbow = [52, shY + 2]; hand = [66, shY - 66]; }
  else if (mode === 'hit') { elbow = [30, shY + 48]; hand = [-6, -176]; }
  else { elbow = [64, shY + 52]; hand = idleHand; }
  limb(ctx, [[34, shY + 16], elbow, hand], 16, col('main'), ghost);
  circle(ctx, hand[0], hand[1], 10, col('skin'), ghost);
  // The hook: a bold steel crescent hanging from the gauntlet.
  ctx.lineCap = 'round';
  if (!ghost) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.arc(hand[0] + 8, hand[1] + hookR * 0.8, hookR, -0.5, Math.PI * 1.25);
    ctx.stroke();
  }
  ctx.strokeStyle = col('weapon');
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(hand[0] + 8, hand[1] + hookR * 0.8, hookR, -0.5, Math.PI * 1.25);
  ctx.stroke();
  if (!ghost) {
    ctx.fillStyle = C.accent;
    ctx.beginPath();
    ctx.roundRect(hand[0] - 12, hand[1] - 12, 22, 15, 5);
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- SABLE
function drawSable(ctx, f, time, ghost) {
  const C = ghost ? null : f.def.colors;
  const col = (k) => (ghost ? ghost : C[k]);
  const mode = poseMode(f);
  const ext = attackExt(f);
  const bob = mode === 'idle' ? Math.sin(time * 0.13 + f.idlePhase) * 3 : 0;
  const crouchDrop = mode === 'crouch' || mode === 'block' ? 40 : 0;
  const hipY = -168 + crouchDrop + bob;
  const shY = -302 + crouchDrop + bob * 1.4;
  const swing = mode === 'walk' ? Math.sin(f.walkPhase) * 22 : 0;
  const air = !f.grounded;
  const sway = Math.sin(time * 0.09 + f.idlePhase) * 9;

  // Tail: long, swaying, behind everything.
  ctx.lineCap = 'round';
  if (!ghost) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-18, hipY + 6);
    ctx.quadraticCurveTo(-72, hipY + 44 + sway, -98, hipY + 92 + sway * 1.5);
    ctx.stroke();
  }
  ctx.strokeStyle = col('shade');
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-18, hipY + 6);
  ctx.quadraticCurveTo(-72, hipY + 44 + sway, -98, hipY + 92 + sway * 1.5);
  ctx.stroke();
  circle(ctx, -98, hipY + 92 + sway * 1.5, 6, col('accent'), ghost);

  // Legs: slim, quick.
  const backFoot = air ? [-2, -56] : [-24 - swing, 0];
  const frontFoot = air ? [28, -38] : [30 + swing, 0];
  limb(ctx, [[-10, hipY], [(backFoot[0] - 4), hipY + 82], backFoot], 10, col('pants'), ghost);
  limb(ctx, [[10, hipY], [(frontFoot[0] + 6), hipY + 82], frontFoot], 10, col('pants'), ghost);
  if (!ghost) {
    ctx.fillStyle = C.accent;
    for (const ft of [backFoot, frontFoot]) {
      ctx.beginPath();
      ctx.ellipse(ft[0] + 3, ft[1] - 3, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Back arm.
  const backHand = mode === 'block' ? [52, -218 + crouchDrop] : [-32, -212 + crouchDrop];
  limb(ctx, [[-22, shY + 12], [-44, shY + 54], backHand], 8, col('shade'), ghost);
  circle(ctx, backHand[0], backHand[1], 6.5, col('main'), ghost);

  // Torso: slim violet tunic, neon belt.
  blob(ctx, [[-31, shY - 3], [31, shY - 3], [23, hipY + 4], [-23, hipY + 4]], col('main'), ghost);
  if (!ghost) {
    ctx.fillStyle = C.shade;
    ctx.beginPath();
    ctx.moveTo(10, shY - 2);
    ctx.lineTo(31, shY - 3);
    ctx.lineTo(23, hipY + 4);
    ctx.lineTo(8, hipY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.accent;
    ctx.fillRect(-25, hipY - 8, 52, 9);
    // Scarf ribbon flowing behind the neck.
    ctx.fillStyle = C.accent;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(-4, shY + 4);
    ctx.quadraticCurveTo(-36, shY + 8 + sway * 0.5, -56, shY + 24 + sway * 0.8);
    ctx.quadraticCurveTo(-34, shY + 22 + sway * 0.4, -6, shY + 15);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Head: dark cat-ninja, ears, whiskers, neon eye.
  const hx = 2, hy = shY - 48 + bob * 0.5;
  if (!ghost) {
    ctx.fillStyle = C.main;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx + s * 20 - 9, hy - 18);
      ctx.lineTo(hx + s * 26, hy - 46);
      ctx.lineTo(hx + s * 20 + 10, hy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = ghost;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx + s * 20 - 9, hy - 18);
      ctx.lineTo(hx + s * 26, hy - 46);
      ctx.lineTo(hx + s * 20 + 10, hy - 16);
      ctx.closePath();
      ctx.fill();
    }
  }
  circle(ctx, hx, hy, 26, col('skin'), ghost);
  if (!ghost) {
    ctx.save();
    ctx.shadowColor = C.glow;
    ctx.shadowBlur = 9;
    ctx.strokeStyle = C.glow;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(hx + 6, hy - 3);
    ctx.lineTo(hx + 19, hy - 3);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.8;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(hx + 20, hy + 6 + i * 2);
      ctx.lineTo(hx + 46, hy + 2 + i * 7);
      ctx.stroke();
    }
  }

  // Front arm + glowing energy foil.
  let elbow, hand, tip;
  if (mode === 'attack-light') { const e = Math.max(0, ext); elbow = [52, shY + 34]; hand = [lerp(64, 108, e), lerp(-238, -262, e) + crouchDrop]; tip = [hand[0] + 148, hand[1] + 4]; }
  else if (mode === 'attack-heavy') { const e = Math.max(0, ext); elbow = [56, shY + 26]; hand = [lerp(40, 132, e), lerp(-226, -256, e) + crouchDrop]; tip = [hand[0] + 168, hand[1] + 2]; }
  else if (mode === 'attack-air') { elbow = [50, shY + 40]; hand = [96, -206]; tip = [hand[0] + 128, hand[1] + 30]; }
  else if (mode === 'attack-special') { elbow = [44, shY + 4]; hand = [76, shY - 34]; tip = [hand[0] + 60, hand[1] - 52]; }
  else if (mode === 'block') { elbow = [46, shY + 44]; hand = [60, -262 + crouchDrop]; tip = [hand[0] + 4, hand[1] - 108]; }
  else if (mode === 'win') { elbow = [40, shY]; hand = [58, shY - 58]; tip = [hand[0] + 26, hand[1] - 96]; }
  else if (mode === 'hit') { elbow = [22, shY + 46]; hand = [-14, -206]; tip = [hand[0] + 84, hand[1] - 44]; }
  else { elbow = [46, shY + 44]; hand = [64, -238 + crouchDrop]; tip = [hand[0] + 88, hand[1] - 34]; }
  limb(ctx, [[24, shY + 14], elbow, hand], 9, col('main'), ghost);
  circle(ctx, hand[0], hand[1], 6.5, col('skin'), ghost);
  // Foil guard + blade.
  circle(ctx, hand[0] + 6, hand[1], 8, ghost ? ghost : '#e8c84a', ghost);
  ctx.lineCap = 'round';
  if (!ghost) {
    ctx.save();
    ctx.shadowColor = C.glow;
    ctx.shadowBlur = 13;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(hand[0] + 8, hand[1]);
    ctx.lineTo(tip[0], tip[1]);
    ctx.stroke();
    ctx.strokeStyle = C.glow;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(hand[0] + 8, hand[1]);
    ctx.lineTo(tip[0], tip[1]);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.strokeStyle = ghost;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(hand[0] + 8, hand[1]);
    ctx.lineTo(tip[0], tip[1]);
    ctx.stroke();
  }
}

export function drawFighter(ctx, f, time, ghost = null) {
  ctx.save();
  const mode = poseMode(f);
  if (mode === 'ko') {
    ctx.translate(f.x, FLOOR_Y - 16);
    ctx.scale(f.facing, 1);
    ctx.rotate(-1.42);
    ctx.translate(0, 0);
  } else {
    let lean = 0;
    if (mode === 'dash') lean = 0.16;
    if (mode === 'hit') lean = -0.13;
    if (mode === 'attack-heavy') lean = 0.1 * Math.max(0, attackExt(f));
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    ctx.rotate(lean);
    if (f.flashT > 0 && !ghost) {
      // hit-flash: draw a white silhouette pass first
      ctx.save();
      ctx.globalAlpha = 0.85;
      if (f.def.id === 'brine') drawBrine(ctx, f, time, '#ffffff');
      else drawSable(ctx, f, time, '#ffffff');
      ctx.restore();
    }
  }
  if (f.def.id === 'brine') drawBrine(ctx, f, time, ghost);
  else drawSable(ctx, f, time, ghost);
  ctx.restore();
}

// ---------------------------------------------------------------- stage
function drawStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, '#221a4a');
  sky.addColorStop(0.45, '#4b2c60');
  sky.addColorStop(0.78, '#8a4460');
  sky.addColorStop(1, '#c96a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);

  // Low sun glow + disc.
  const glow = ctx.createRadialGradient(950, 330, 20, 950, 330, 330);
  glow.addColorStop(0, 'rgba(255,190,110,0.55)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(560, 0, 720, FLOOR_Y);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(950, 330, 44, 0, Math.PI * 2);
  ctx.fill();

  // Soft light rays.
  ctx.fillStyle = 'rgba(255,220,170,0.06)';
  for (let i = 0; i < 3; i++) {
    const x0 = 700 + i * 190;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 70, 0);
    ctx.lineTo(x0 - 130, FLOOR_Y);
    ctx.lineTo(x0 - 260, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }

  // Far silhouettes: port cranes + container stacks.
  ctx.fillStyle = 'rgba(26,18,48,0.85)';
  for (const cx of [120, 430]) {
    ctx.fillRect(cx, 210, 16, 330);
    ctx.fillRect(cx, 210, 240, 14);
    ctx.fillRect(cx + 210, 224, 8, 90);
  }
  ctx.fillRect(30, 452, 210, 88);
  ctx.fillRect(52, 412, 150, 40);
  ctx.fillRect(1060, 442, 200, 98);
  ctx.fillRect(1090, 402, 140, 40);
  // Near silhouette layer.
  ctx.fillStyle = 'rgba(16,10,34,0.95)';
  ctx.fillRect(1152, 150, 20, 392);
  ctx.fillRect(1010, 150, 290, 16);
  ctx.fillRect(1240, 166, 8, 110);
  ctx.fillRect(0, 486, 150, 54);
  ctx.fillRect(1130, 492, 150, 48);

  // Lantern strings (two catenaries with warm bulbs).
  for (const [y0, sag, n] of [[128, 54, 13], [196, 44, 11]]) {
    ctx.strokeStyle = 'rgba(10,6,24,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, y0);
    ctx.quadraticCurveTo(VIEW_W / 2, y0 + sag * 2, VIEW_W + 10, y0);
    ctx.stroke();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const x = lerp(-10, VIEW_W + 10, t);
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      const flicker = 0.75 + 0.25 * Math.sin(time * 0.07 + i * 1.7);
      ctx.save();
      ctx.shadowColor = '#ffb347';
      ctx.shadowBlur = 16 * flicker;
      ctx.fillStyle = i % 3 === 0 ? '#ff9d5c' : '#ffd98a';
      ctx.beginPath();
      ctx.arc(x, y + 8, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Water shimmer band behind the dock.
  ctx.fillStyle = '#57284a';
  ctx.fillRect(0, FLOOR_Y - 46, VIEW_W, 46);
  ctx.strokeStyle = 'rgba(255,170,120,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const y = FLOOR_Y - 40 + (i % 5) * 9;
    const x = (i * 173 + Math.sin(time * 0.03 + i) * 8) % VIEW_W;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 34 + (i % 3) * 14, y);
    ctx.stroke();
  }

  // Wet dock floor with plank lines and fighter reflections.
  const fl = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_H);
  fl.addColorStop(0, '#4a3040');
  fl.addColorStop(0.25, '#382633');
  fl.addColorStop(1, '#1d1420');
  ctx.fillStyle = fl;
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = i * 160 + 40;
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 22, VIEW_H);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,190,130,0.20)';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y + 3);
  ctx.lineTo(VIEW_W, FLOOR_Y + 3);
  ctx.stroke();
}

// ---------------------------------------------------------------- effects
function drawEffects(ctx, game) {
  const fx = game.fx;
  // Expanding rings.
  for (const r of fx.rings) {
    const p = r.t / r.life;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.8;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 4 * (1 - p) + 1;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 8 + p * 64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  // Impact starbursts.
  for (const b of fx.bursts) {
    const p = b.t / b.life;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot + p * 0.5);
    ctx.globalAlpha = 1 - p;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? b.size * (1 - p * 0.4) : b.size * 0.36;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(0, 0, b.size * 0.34 * (1 - p * 0.5), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Sparks.
  for (const s of fx.sparks) {
    const p = s.t / s.life;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 2.4, s.y - s.vy * 2.4);
    ctx.stroke();
    ctx.restore();
  }
  // Slash arcs.
  for (const a of fx.arcs) {
    const p = a.t / a.life;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.scale(a.facing, 1);
    ctx.rotate(a.rot);
    ctx.globalAlpha = (1 - p) * 0.95;
    const R = a.r * (0.75 + 0.35 * p);
    const grad = ctx.createRadialGradient(0, 0, R * 0.45, 0, 0, R);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.72, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.88, a.color);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, R, -0.95, 0.95);
    ctx.arc(0, 0, R * 0.52, 0.95, -0.95, true);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Damage numbers.
  ctx.textAlign = 'center';
  for (const d of fx.dmgNums) {
    const p = d.t / d.life;
    ctx.save();
    ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    ctx.font = `italic 900 ${d.big ? 44 : 31}px 'Arial Black', Arial, sans-serif`;
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#14101f';
    const y = d.y - p * 52;
    ctx.strokeText(String(d.val), d.x, y);
    ctx.fillStyle = d.big ? '#ffd54a' : '#ffffff';
    ctx.fillText(String(d.val), d.x, y);
    ctx.restore();
  }
}

function drawProjectiles(ctx, game) {
  for (const pr of game.projectiles) {
    const owner = game.fighters[pr.ownerIdx];
    const color = owner.def.colors.accent;
    for (const tr of pr.trail) {
      const p = tr.t / 12;
      ctx.save();
      ctx.globalAlpha = (1 - p) * 0.4;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 13 * (1 - p) + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 26;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 19, 0, Math.PI * 2);
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.restore();
  }
}

export function drawScene(ctx, game) {
  ctx.save();
  if (game.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  drawStage(ctx, game.frame);
  // Soft shadows + reflections under fighters.
  for (const f of game.fighters) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, FLOOR_Y + 10, 74, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const ai of game.afterimages) {
    ctx.save();
    ctx.globalAlpha = ai.alpha;
    drawFighter(ctx, ai.snapshot, game.frame, ai.snapshot.def.colors.accent);
    ctx.restore();
  }
  drawFighter(ctx, game.fighters[1], game.frame);
  drawFighter(ctx, game.fighters[0], game.frame);
  drawProjectiles(ctx, game);
  drawEffects(ctx, game);
  ctx.restore();
}
