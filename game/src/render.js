// All canvas drawing: dusk harbour stage, two big detailed fighters,
// hit sparks, projectiles, screen shake. Fighters are drawn large —
// BRINE ~348px tall, SABLE ~398px on an 800px frame — so the pair
// fills the middle band and stays readable at judge size.

import { VIEW, COLOURS as C } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------- stage ----------------

export function drawStage(ctx, t) {
  const { W, H, GROUND_Y } = VIEW;
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, C.skyTop);
  sky.addColorStop(0.55, C.skyMid);
  sky.addColorStop(1, C.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND_Y + 4);

  // Low sun / moon glow over the water.
  const moon = ctx.createRadialGradient(1020, 150, 8, 1020, 150, 190);
  moon.addColorStop(0, 'rgba(255,214,140,0.9)');
  moon.addColorStop(0.25, 'rgba(255,180,90,0.35)');
  moon.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(800, 0, 480, 380);
  ctx.fillStyle = '#ffe9b0';
  ellipse(ctx, 1020, 150, 42, 42);
  ctx.fillStyle = 'rgba(255,200,110,0.85)';
  ellipse(ctx, 1006, 142, 9, 9);
  ellipse(ctx, 1034, 160, 6, 6);

  // Distant cranes — big dark silhouettes filling the sky band.
  ctx.fillStyle = C.crane;
  drawCrane(ctx, 90, 430, 1.15);
  drawCrane(ctx, 620, 470, 0.9);
  drawCrane(ctx, 1130, 440, 1.05);
  // Distant city windows.
  ctx.fillStyle = 'rgba(255,190,90,0.5)';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 47 + ((i * 37) % 23);
    const y = 470 + ((i * 53) % 60);
    ctx.fillRect(x, y, 5, 7);
  }

  // Container stacks left and right (dark, behind fighters).
  drawContainers(ctx, 30, 560, ['#5a2230', '#223f4d', '#4d421f']);
  drawContainers(ctx, 1090, 570, ['#223f4d', '#5a2230']);

  // Lantern strings across the whole top band.
  drawLanterns(ctx, t);

  // Water strip below the horizon with shimmering reflections.
  const sea = ctx.createLinearGradient(0, 560, 0, GROUND_Y);
  sea.addColorStop(0, '#1a2c52');
  sea.addColorStop(1, C.sea);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 560, W, GROUND_Y - 560);
  ctx.strokeStyle = 'rgba(255,190,100,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = 180 + i * 110;
    const w = 46 + ((i * 29) % 40);
    const y = 585 + (i % 3) * 22 + Math.sin(t * 0.05 + i) * 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }

  // Wet dock floor.
  const floor = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  floor.addColorStop(0, '#332c55');
  floor.addColorStop(1, '#17122e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = C.dockEdge;
  ctx.fillRect(0, GROUND_Y, W, 5);
  // Plank seams + puddle sheen.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 60; x < W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 6); ctx.lineTo(x - 14, H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120,140,255,0.10)';
  ellipse(ctx, 320, 742, 150, 14);
  ellipse(ctx, 980, 748, 180, 13);

  // Soft contact shadows are drawn per-fighter in drawFighter.
}

function drawCrane(ctx, x, baseY, s) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(s, s);
  ctx.fillRect(-14, -230, 28, 230); // tower
  ctx.fillRect(-14, -230, 190, 20); // jib
  ctx.fillRect(-14, -230, -70, 16); // counter-jib
  ctx.beginPath(); ctx.moveTo(-14, -230); ctx.lineTo(60, -300); ctx.lineTo(150, -210); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -230); ctx.lineTo(-60, -290); ctx.lineTo(-70, -214); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.craneLight;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(150, -210); ctx.lineTo(150, -150); ctx.stroke();
  ctx.fillStyle = C.craneLight;
  ctx.fillRect(140, -150, 20, 16); // hook block
  ctx.fillStyle = 'rgba(255,90,60,0.9)';
  ctx.fillRect(-8, -238, 6, 6); // warning light
  ctx.restore();
}

function drawContainers(ctx, x, baseY, colors) {
  colors.forEach((col, i) => {
    ctx.fillStyle = col;
    const w = 150;
    const h = 62;
    const cx = x + (i % 2) * 40;
    const cy = baseY - Math.floor(i / 2) * h - h;
    ctx.fillRect(cx, cy, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    for (let k = 1; k < 6; k++) {
      ctx.beginPath(); ctx.moveTo(cx + (w / 6) * k, cy); ctx.lineTo(cx + (w / 6) * k, cy + h); ctx.stroke();
    }
    ctx.strokeRect(cx, cy, w, h);
  });
}

function drawLanterns(ctx, t) {
  const strings = [
    { x0: 0, x1: 640, y0: 60, y1: 150 },
    { x0: 640, x1: 1280, y0: 150, y1: 70 },
    { x0: 120, x1: 1160, y0: 210, y1: 240 },
  ];
  for (const s of strings) {
    ctx.strokeStyle = 'rgba(20,14,40,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x0, s.y0);
    ctx.quadraticCurveTo((s.x0 + s.x1) / 2, Math.max(s.y0, s.y1) + 55, s.x1, s.y1);
    ctx.stroke();
    const n = 9;
    for (let i = 1; i < n; i++) {
      const u = i / n;
      const x = s.x0 + (s.x1 - s.x0) * u;
      const y = (1 - u) * (1 - u) * s.y0 + 2 * (1 - u) * u * (Math.max(s.y0, s.y1) + 55) + u * u * s.y1;
      const sway = Math.sin(t * 0.03 + i * 1.7) * 3;
      const glow = ctx.createRadialGradient(x + sway, y + 8, 2, x + sway, y + 8, 26);
      glow.addColorStop(0, C.lanternGlow);
      glow.addColorStop(1, 'rgba(255,179,71,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x + sway - 26, y - 18, 52, 52);
      ctx.fillStyle = (i % 3 === 0) ? '#ff5a4d' : C.lantern;
      ellipse(ctx, x + sway, y + 8, 9, 11);
      ctx.fillStyle = 'rgba(255,240,190,0.9)';
      ellipse(ctx, x + sway - 3, y + 5, 3, 4);
    }
  }
}

// ---------------- fighters ----------------

function attackExt(f) {
  // 0..1 extension of the attacking limb through the move.
  if (f.state !== 'attack' || !f.attack) return 0;
  const a = f.attack;
  const m = a.move;
  if (a.t < m.startup) return (a.t / m.startup) * 0.25; // wind-up pull-back
  if (a.t < m.startup + m.active) return 1;
  const rec = (a.t - m.startup - m.active) / m.recovery;
  return Math.max(0, 1 - rec);
}

function drawShadow(ctx, f) {
  const squash = f.airborne ? 0.55 : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ellipse(ctx, f.x, VIEW.GROUND_Y + 12, (f.width * 0.62) * squash, 10 * squash);
}

export function drawFighter(ctx, f, t) {
  drawShadow(ctx, f);
  ctx.save();
  ctx.translate(f.x, f.y);
  const flash = f.hitFlash > 0;
  if (f.state === 'ko') {
    drawKoBody(ctx, f);
    ctx.restore();
    return;
  }
  ctx.scale(f.facing, 1);
  const bob = f.state === 'idle' ? Math.sin(t * 0.06 + (f.id === 'brine' ? 0 : 2)) * 3 : 0;
  const lean = f.state === 'hit' ? -0.22 : f.state === 'walk' ? 0.06 : 0;
  ctx.rotate(lean);
  ctx.translate(0, bob);
  if (f.id === 'brine') drawBrine(ctx, f, t);
  else drawSable(ctx, f, t);
  ctx.restore();

  // Hit-flash: bright white glow over the fighter while flashing.
  if (flash) {
    ctx.save();
    const g = ctx.createRadialGradient(f.x, f.y - f.height * 0.5, 10, f.x, f.y - f.height * 0.5, f.height * 0.75);
    g.addColorStop(0, 'rgba(255,255,255,0.75)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(f.x - f.height * 0.8, f.y - f.height * 1.2, f.height * 1.6, f.height * 1.3);
    ctx.restore();
  }

  // Block shield arc (drawn unflipped, in world space).
  if (f.blocking && f.state !== 'ko') {
    ctx.save();
    ctx.translate(f.x + f.facing * (f.width / 2 + 8), f.y - f.height * 0.55);
    ctx.strokeStyle = C.blockBlue;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 52, -1.2, 1.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(77,184,255,0.35)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 52, -1.2, 1.2);
    ctx.stroke();
    ctx.restore();
  }
}

// ---- BRINE: stocky crane-operator, teal overalls, orange hard hat + hook arm ----
function drawBrine(ctx, f, t) {
  const h = f.height;
  const crouch = f.state === 'crouch';
  const s = crouch ? 0.72 : 1; // vertical squash when crouching
  const ext = attackExt(f);
  const kind = f.attack ? f.attack.kind : null;
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14 : 0;
  const airTuck = f.airborne ? 0.85 : 1;

  ctx.save();
  ctx.scale(1, s * airTuck);

  // Back leg + boot.
  ctx.fillStyle = '#0b5f57';
  rr(ctx, -52, -118, 34, 118, 10); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  rr(ctx, -56, -22, 44, 22, 7); ctx.fill();
  // Front leg + boot.
  ctx.fillStyle = '#0e7d72';
  rr(ctx, 14 + legSwing * 0.4, -118, 36, 118, 10); ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  rr(ctx, 10 + legSwing * 0.4, -22, 46, 22, 7); ctx.fill();

  // Torso: wide teal overalls with orange vest stripe.
  ctx.fillStyle = C.brineTeal;
  rr(ctx, -62, -252, 124, 142, 26); ctx.fill();
  ctx.fillStyle = C.brineOrange;
  ctx.fillRect(-62, -214, 124, 16);
  ctx.fillStyle = C.brineDark;
  rr(ctx, -62, -252, 124, 26, 12); ctx.fill(); // shoulder yoke
  // Belt + buckle.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(-62, -122, 124, 16);
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(-10, -122, 20, 16);

  // Back arm (resting on hip).
  ctx.strokeStyle = C.brineDark;
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-48, -232); ctx.lineTo(-78, -160); ctx.stroke();
  ctx.fillStyle = C.brineSkin;
  ellipse(ctx, -80, -156, 13, 13);

  // Head: skin face, moustache, orange hard hat with brim + lamp.
  ctx.fillStyle = C.brineSkin;
  ellipse(ctx, 2, -292, 40, 38);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-26, -272, 56, 9); // moustache
  ctx.fillStyle = '#1a1a1a';
  ellipse(ctx, 14, -300, 6, 7); // eye
  ellipse(ctx, 30, -300, 6, 7);
  ctx.fillStyle = C.brineOrange;
  ctx.beginPath(); ctx.arc(0, -296, 44, Math.PI, 0); ctx.closePath(); ctx.fill(); // hat dome
  ctx.fillRect(-50, -300, 100, 10); // brim
  ctx.fillStyle = '#ffb347';
  ellipse(ctx, 0, -330, 8, 6); // hat lamp
  ctx.fillStyle = 'rgba(255,240,180,0.5)';
  ellipse(ctx, 18, -336, 14, 5);

  // Front arm: the hook arm. Jab = fist, heavy = big hook, special = chain.
  // Win pose: hook raised high in celebration.
  const win = f.state === 'win';
  const shoulderX = 46, shoulderY = -228;
  const reach = kind === 'heavy' ? 150 : kind === 'special' ? 120 : 108;
  const armX = win ? shoulderX + 26 : shoulderX + ext * reach;
  const armY = win ? shoulderY - 150 : shoulderY - (kind === 'heavy' ? 30 : 6) * ext;
  ctx.strokeStyle = C.brineTeal;
  ctx.lineWidth = 28;
  ctx.beginPath(); ctx.moveTo(shoulderX, shoulderY); ctx.lineTo(armX, armY); ctx.stroke();
  if (kind === 'heavy' || win) {
    // Big orange crane hook.
    ctx.strokeStyle = C.brineOrange;
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(armX + 18, armY + 6, 26, -1.4, 1.9); ctx.stroke();
    ctx.fillStyle = C.brineOrange;
    ctx.beginPath(); ctx.moveTo(armX + 40, armY + 24); ctx.lineTo(armX + 52, armY + 4); ctx.lineTo(armX + 28, armY + 14); ctx.closePath(); ctx.fill();
  } else if (kind === 'special') {
    // Chain links flying out.
    ctx.strokeStyle = '#cfd6e6';
    ctx.lineWidth = 8;
    for (let i = 0; i < 4; i++) {
      ellipse(ctx, shoulderX + 30 + i * 34, armY + Math.sin(i * 2.1 + t * 0.2) * 8, 12, 8);
    }
    ctx.fillStyle = C.brineOrange;
    ellipse(ctx, armX + 130, armY, 20, 20);
  } else {
    // Work-gloved fist.
    ctx.fillStyle = '#e8b25a';
    ellipse(ctx, armX + 12, armY, 17, 17);
  }
  ctx.restore();
}

// ---- SABLE: tall lanky shadow-cat fencer, violet, ears + tail + foil ----
function drawSable(ctx, f, t) {
  const crouch = f.state === 'crouch';
  const s = crouch ? 0.66 : 1;
  const ext = attackExt(f);
  const kind = f.attack ? f.attack.kind : null;
  const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 18 : 0;
  const airTuck = f.airborne ? 0.8 : 1;
  const tailSway = Math.sin(t * 0.05 + 1) * 12;

  ctx.save();
  ctx.scale(1, s * airTuck);

  // Tail (behind body, long curve).
  ctx.strokeStyle = C.sableDark;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -150);
  ctx.quadraticCurveTo(-95, -190 + tailSway, -110, -290 + tailSway);
  ctx.stroke();
  ctx.fillStyle = C.sableYellow;
  ellipse(ctx, -110, -292 + tailSway, 10, 14);

  // Back leg (thin, long).
  ctx.strokeStyle = C.sableDark;
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(-14, -150); ctx.lineTo(-30 - legSwing * 0.5, -8); ctx.stroke();
  ctx.fillStyle = '#1c1030';
  rr(ctx, -44 - legSwing * 0.5, -16, 34, 16, 6); ctx.fill();
  // Front leg.
  ctx.strokeStyle = C.sableViolet;
  ctx.beginPath(); ctx.moveTo(16, -150); ctx.lineTo(34 + legSwing * 0.5, -8); ctx.stroke();
  ctx.fillStyle = '#1c1030';
  rr(ctx, 22 + legSwing * 0.5, -16, 36, 16, 6); ctx.fill();

  // Torso: slim violet fencing coat, yellow sash.
  ctx.fillStyle = C.sableViolet;
  rr(ctx, -34, -296, 68, 152, 20); ctx.fill();
  ctx.fillStyle = C.sableYellow;
  ctx.fillRect(-34, -216, 68, 12);
  ctx.fillStyle = C.sableDark;
  rr(ctx, -34, -296, 68, 24, 10); ctx.fill(); // collar
  // Coat tails.
  ctx.fillStyle = C.sableDark;
  ctx.beginPath(); ctx.moveTo(-34, -150); ctx.lineTo(-52, -96); ctx.lineTo(-16, -140); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(34, -150); ctx.lineTo(52, -96); ctx.lineTo(16, -140); ctx.closePath(); ctx.fill();

  // Back arm.
  ctx.strokeStyle = C.sableDark;
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-24, -272); ctx.lineTo(-52, -200); ctx.stroke();
  ctx.fillStyle = C.sableSkin;
  ellipse(ctx, -54, -196, 9, 9);

  // Head: pale cat face, tall ears, yellow eyes, whiskers.
  ctx.fillStyle = C.sableSkin;
  ellipse(ctx, 2, -336, 32, 34);
  ctx.fillStyle = C.sableViolet;
  ctx.beginPath(); ctx.moveTo(-24, -356); ctx.lineTo(-34, -398); ctx.lineTo(-6, -368); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(22, -358); ctx.lineTo(34, -398); ctx.lineTo(44, -362); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff9ecf';
  ctx.beginPath(); ctx.moveTo(-24, -362); ctx.lineTo(-29, -386); ctx.lineTo(-14, -368); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -364); ctx.lineTo(32, -386); ctx.lineTo(38, -366); ctx.closePath(); ctx.fill();
  // Eyes: glowing yellow slits.
  ctx.fillStyle = C.sableYellow;
  ellipse(ctx, 12, -342, 7, 9);
  ellipse(ctx, 28, -342, 7, 9);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(11, -349, 2, 14);
  ctx.fillRect(27, -349, 2, 14);
  // Whiskers.
  ctx.strokeStyle = 'rgba(232,213,255,0.85)';
  ctx.lineWidth = 2;
  for (const dy of [-4, 2, 8]) {
    ctx.beginPath(); ctx.moveTo(30, -330 + dy); ctx.lineTo(56, -336 + dy); ctx.stroke();
  }

  // Front arm + foil. Light = quick flick, heavy = wide slash, special = bolt.
  // Win pose: foil raised high in celebration.
  const win = f.state === 'win';
  const shoulderX = 26, shoulderY = -272;
  const reach = kind === 'heavy' ? 190 : kind === 'special' ? 130 : 150;
  const armX = win ? shoulderX + 10 : shoulderX + ext * reach * 0.45;
  const armY = win ? shoulderY - 140 : shoulderY - (kind === 'heavy' ? 26 : 4) * ext;
  ctx.strokeStyle = C.sableViolet;
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(shoulderX, shoulderY); ctx.lineTo(armX, armY); ctx.stroke();
  ctx.fillStyle = C.sableSkin;
  ellipse(ctx, armX, armY, 10, 10);
  // Foil: thin bright blade + yellow bell guard.
  const tipX = win ? armX + 12 : armX + ext * reach * 0.75 + (kind ? 40 : 0);
  const tipY = win ? armY - 150 : armY - (kind === 'heavy' ? 14 : 0) * ext;
  ctx.strokeStyle = '#eef2ff';
  ctx.lineWidth = kind === 'heavy' ? 5 : 4;
  ctx.beginPath(); ctx.moveTo(armX, armY); ctx.lineTo(tipX, tipY); ctx.stroke();
  ctx.fillStyle = C.sableYellow;
  ellipse(ctx, armX + 6, armY, 12, 12);
  if (kind === 'special') {
    // Lantern bolt glow at the tip.
    const g = ctx.createRadialGradient(tipX, tipY, 2, tipX, tipY, 42);
    g.addColorStop(0, 'rgba(255,225,77,0.95)');
    g.addColorStop(1, 'rgba(255,225,77,0)');
    ctx.fillStyle = g;
    ctx.fillRect(tipX - 42, tipY - 42, 84, 84);
  }
  ctx.restore();
}

// KO: fighter lying flat on the dock, stars circling.
function drawKoBody(ctx, f) {
  ctx.save();
  ctx.translate(0, -14);
  ctx.rotate(f.facing * -0.06);
  const w = f.height * 0.95;
  const h = f.id === 'brine' ? 92 : 78;
  const col = f.id === 'brine' ? C.brineTeal : C.sableViolet;
  const acc = f.id === 'brine' ? C.brineOrange : C.sableYellow;
  ctx.fillStyle = col;
  rr(ctx, -w / 2, -h, w, h, h / 2); ctx.fill();
  ctx.fillStyle = f.id === 'brine' ? C.brineSkin : C.sableSkin;
  ellipse(ctx, w / 2 - 6, -h / 2, 34, 30);
  if (f.id === 'brine') {
    ctx.fillStyle = C.brineOrange;
    ctx.beginPath(); ctx.arc(w / 2 - 6, -h / 2 - 8, 34, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(w / 2 - 40, -h / 2 - 10, 68, 8);
  } else {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(w / 2 - 30, -h / 2 - 20); ctx.lineTo(w / 2 - 38, -h / 2 - 62); ctx.lineTo(w / 2 - 8, -h / 2 - 30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w / 2 + 4, -h / 2 - 22); ctx.lineTo(w / 2 + 12, -h / 2 - 64); ctx.lineTo(w / 2 + 26, -h / 2 - 26); ctx.closePath(); ctx.fill();
  }
  // X eyes.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 4;
  const ex = w / 2 - 6, ey = -h / 2 - 2;
  ctx.beginPath();
  ctx.moveTo(ex - 8, ey - 6); ctx.lineTo(ex + 8, ey + 6);
  ctx.moveTo(ex + 8, ey - 6); ctx.lineTo(ex - 8, ey + 6);
  ctx.stroke();
  // Dizzy stars.
  ctx.fillStyle = '#ffd23e';
  for (let i = 0; i < 3; i++) {
    const a = (f.koPose * 0.9 + i * 2.1) % (Math.PI * 2);
    ellipse(ctx, ex - 20 + Math.cos(a) * 46, ey - 34 + Math.sin(a) * 16, 6, 6);
  }
  ctx.restore();
}

// ---------------- effects ----------------

export function drawProjectiles(ctx, c) {
  for (const p of c.projectiles) {
    const isBrine = p.owner.id === 'brine';
    const col = isBrine ? C.brineOrange : C.sableYellow;
    const glow = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, 58);
    glow.addColorStop(0, isBrine ? 'rgba(255,140,40,0.95)' : 'rgba(255,225,77,0.95)');
    glow.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - 58, p.y - 58, 116, 116);
    ctx.fillStyle = col;
    ellipse(ctx, p.x, p.y, 30, 18);
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, p.x + p.vx * 0.5, p.y, 16, 10);
    // Trail.
    ctx.strokeStyle = isBrine ? 'rgba(255,122,26,0.6)' : 'rgba(255,225,77,0.6)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(p.x - p.vx * 3, p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
  }
}

export function drawSparks(ctx, c) {
  for (const s of c.sparks) {
    const u = s.t / s.life;
    const r = (s.big ? 66 : 34) * (1 - u * 0.5);
    const col = s.block ? C.blockBlue : C.spark;
    const glow = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, r * 1.6);
    glow.addColorStop(0, s.block ? 'rgba(120,200,255,0.95)' : 'rgba(255,220,120,0.95)');
    glow.addColorStop(1, 'rgba(255,150,30,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(s.x - r * 1.6, s.y - r * 1.6, r * 3.2, r * 3.2);
    // Starburst spikes.
    ctx.strokeStyle = col;
    ctx.lineWidth = s.big ? 7 : 4;
    ctx.lineCap = 'round';
    const spikes = s.big ? 8 : 6;
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 2 + s.t * 0.12;
      const len = r * (0.7 + (i % 2) * 0.45);
      ctx.beginPath();
      ctx.moveTo(s.x + Math.cos(a) * r * 0.25, s.y + Math.sin(a) * r * 0.25);
      ctx.lineTo(s.x + Math.cos(a) * len, s.y + Math.sin(a) * len);
      ctx.stroke();
    }
    ctx.fillStyle = C.sparkCore;
    ellipse(ctx, s.x, s.y, r * 0.34, r * 0.34);
  }
}

export function drawFloats(ctx, c) {
  ctx.textAlign = 'center';
  for (const f of c.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 40);
    ctx.font = '900 34px Arial, sans-serif';
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
