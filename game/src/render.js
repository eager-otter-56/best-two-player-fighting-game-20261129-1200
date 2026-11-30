// All canvas drawing of the world: the dusk harbour stage, the two
// fighters with their attack poses, dash afterimages and motion lines,
// projectiles and hit sparks. HUD and screens live in hud.js.

import { VIEW, STAGE } from './config.js';

export function drawStage(ctx, frame) {
  const { w, h, floorY } = VIEW;
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, STAGE.skyTop);
  sky.addColorStop(0.55, STAGE.skyMid);
  sky.addColorStop(1, STAGE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, floorY);

  // Moon and its halo.
  const moonX = 1052, moonY = 118;
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 120);
  halo.addColorStop(0, 'rgba(240,225,180,0.5)');
  halo.addColorStop(1, 'rgba(240,225,180,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 130, moonY - 130, 260, 260);
  ctx.fillStyle = '#e9dcb4';
  ctx.beginPath(); ctx.arc(moonX, moonY, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,160,110,0.5)';
  ctx.beginPath(); ctx.arc(moonX - 11, moonY + 7, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(moonX + 13, moonY - 9, 5, 0, Math.PI * 2); ctx.fill();

  drawCrane(ctx, 120, floorY, 300, '#141b38');
  drawCrane(ctx, 900, floorY, 380, '#10142c');
  drawSkyline(ctx, floorY);

  // Water band with moon glitter.
  ctx.fillStyle = STAGE.water;
  ctx.fillRect(0, floorY - 66, w, 66);
  ctx.fillStyle = 'rgba(233,220,180,0.20)';
  for (let i = 0; i < 26; i++) {
    const gx = moonX - 120 + ((i * 53) % 240);
    const gy = floorY - 58 + ((i * 29) % 48);
    ctx.fillRect(gx, gy, 16 + (i % 4) * 7, 2);
  }
  ctx.fillStyle = 'rgba(120,160,255,0.12)';
  for (let i = 0; i < 30; i++) {
    ctx.fillRect((i * 97) % w, floorY - 60 + ((i * 41) % 50), 24, 2);
  }

  drawLanterns(ctx, frame);

  // Wet dock floor.
  ctx.fillStyle = STAGE.floor;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.strokeStyle = STAGE.floorLine;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(w, floorY); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,140,0.35)';
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 128, floorY + 4);
    ctx.lineTo(i * 128 - 26, h);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(140,120,220,0.10)';
  ctx.beginPath(); ctx.ellipse(330, floorY + 66, 210, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(950, floorY + 92, 260, 20, 0, 0, Math.PI * 2); ctx.fill();
}

function drawCrane(ctx, x, baseY, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, baseY - height, 16, height);
  ctx.fillRect(x - 60, baseY - height, 300, 14);
  ctx.fillRect(x + 210, baseY - height + 14, 5, 74);
  ctx.fillRect(x + 196, baseY - height + 84, 22, 18);
}

function drawSkyline(ctx, floorY) {
  ctx.fillStyle = '#0d1230';
  const blocks = [[30, 120, 90], [150, 84, 130], [252, 104, 70], [1080, 96, 110], [1190, 70, 84]];
  for (const [x, bw, bh] of blocks) ctx.fillRect(x, floorY - 66 - bh, bw, bh);
  ctx.fillStyle = 'rgba(255,196,86,0.55)';
  for (let i = 0; i < 14; i++) {
    const bx = [30, 150, 252, 1080, 1190][i % 5];
    ctx.fillRect(bx + 12 + (i * 23) % 60, floorY - 90 - (i * 31) % 70, 5, 7);
  }
}

function drawLanterns(ctx, frame) {
  const rows = [
    { y: 66, sag: 40, colors: ['#ff9d3c', '#ff5d5d', '#ffd23e', '#7be0ff'] },
    { y: 128, sag: 52, colors: ['#ffd23e', '#7be0ff', '#ff9d3c', '#ff5d5d'] },
  ];
  for (const row of rows) {
    ctx.strokeStyle = 'rgba(10,8,24,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, row.y);
    ctx.quadraticCurveTo(640, row.y + row.sag * 2, 1290, row.y);
    ctx.stroke();
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const lx = -10 + t * 1300;
      const ly = row.y + Math.sin(t * Math.PI) * row.sag + 10;
      const flicker = 0.85 + 0.15 * Math.sin(frame * 0.11 + i * 1.7);
      const col = row.colors[i % row.colors.length];
      const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 17 * flicker);
      glow.addColorStop(0, col);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.5 * flicker;
      ctx.fillStyle = glow;
      ctx.fillRect(lx - 18, ly - 18, 36, 36);
      ctx.globalAlpha = 1;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(lx, ly, 6, 8, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawEffectsBack(ctx, fx) {
  // Dash afterimages: flat silhouettes trailing the dash.
  for (const f of fx.fighters) {
    for (const img of f.afterimages) {
      ctx.save();
      ctx.globalAlpha = img.ttl / 26;
      drawFighterBody(ctx, f, img.x, img.y, img.facing, true);
      ctx.restore();
    }
  }
}

export function drawProjectiles(ctx, fx) {
  for (const pr of fx.projectiles) {
    ctx.save();
    if (pr.owner.def.id === 'brine') {
      // Harbour Chain: a glowing chain of links ending in a hook.
      for (let i = 0; i < 5; i++) {
        const lx = pr.x - Math.sign(pr.vx) * i * 15;
        ctx.strokeStyle = '#ffb347';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(lx, pr.y + Math.sin(i * 1.4) * 3, 6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.strokeStyle = '#ff7d1c';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, 13, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
    } else {
      // Lantern Bolt: a crackling violet-yellow bolt.
      const glow = ctx.createRadialGradient(pr.x, pr.y, 2, pr.x, pr.y, 42);
      glow.addColorStop(0, 'rgba(232,255,71,0.75)');
      glow.addColorStop(1, 'rgba(123,77,255,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(pr.x - 44, pr.y - 44, 88, 88);
      ctx.strokeStyle = '#e8ff47';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pr.x - 22, pr.y + 8);
      ctx.lineTo(pr.x - 4, pr.y - 12);
      ctx.lineTo(pr.x + 4, pr.y + 2);
      ctx.lineTo(pr.x + 22, pr.y - 14);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawParticles(ctx, fx) {
  for (const p of fx.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawFighter(ctx, f) {
  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(f.x, VIEW.floorY + 12, f.def.width * 0.72, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dash motion lines streaming behind the body.
  if (f.state === 'dash') {
    ctx.strokeStyle = 'rgba(190,220,255,0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const ly = f.y - 60 - i * 62;
      ctx.beginPath();
      ctx.moveTo(f.x - f.dashDir * (f.def.width / 2 + 6), ly);
      ctx.lineTo(f.x - f.dashDir * (f.def.width / 2 + 74), ly);
      ctx.stroke();
    }
  }
  drawFighterBody(ctx, f, f.x, f.y, f.facing, false);
  if (f.flashT > 0) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    drawFighterBody(ctx, f, f.x, f.y, f.facing, true, '#ffffff');
    ctx.restore();
  }
  // Block shield shimmer.
  if (f.blocking || f.state === 'block') {
    ctx.strokeStyle = 'rgba(87,182,255,0.85)';
    ctx.lineWidth = 5;
    const bx = f.x + f.facing * (f.def.width / 2 + 14);
    ctx.beginPath();
    ctx.arc(bx, f.y - f.def.height * 0.55, f.def.height * 0.34, -1.1 * f.facing + (f.facing < 0 ? Math.PI : 0), 1.1 * f.facing + (f.facing < 0 ? Math.PI : 0), f.facing < 0);
    ctx.stroke();
  }
}

// Pose maths shared by both bodies: which attack, how far through it.
function poseOf(f) {
  if (f.state !== 'attack' || !f.attack) return { key: null, phase: 0 };
  const mv = f.attack.move;
  const total = mv.startup + mv.active + mv.recovery;
  return { key: f.attack.key, phase: f.attack.t / total, extending: f.attack.t >= mv.startup * 0.5 };
}

function drawFighterBody(ctx, f, x, y, facing, ghost, ghostColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  if (f.state === 'ko') {
    // Fallen: the whole body tips back onto the dock.
    ctx.translate(0, -14);
    ctx.rotate(-1.35);
    ctx.translate(0, -f.def.height * 0.28);
  }
  const c = f.def.colors;
  const body = ghost ? (ghostColor || c.main) : c.main;
  const dark = ghost ? (ghostColor || c.dark) : c.dark;
  const accent = ghost ? (ghostColor || c.accent) : c.accent;
  const skin = ghost ? (ghostColor || c.skin) : c.skin;
  const trim = ghost ? (ghostColor || c.trim) : c.trim;
  if (f.def.id === 'brine') drawBrine(ctx, f, { body, dark, accent, skin, trim });
  else drawSable(ctx, f, { body, dark, accent, skin, trim });
  ctx.restore();
}

function limb(ctx, x0, y0, x1, y1, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
}

function drawBrine(ctx, f, c) {
  const H = f.def.height;              // 348
  const crouch = f.crouching ? H * 0.16 : 0;
  const hipY = -H * 0.46 + crouch;
  const shoulderY = -H * 0.80 + crouch;
  const headY = -H * 0.90 + crouch;
  const pose = poseOf(f);
  const bob = (f.state === 'idle' && f.grounded) ? Math.sin(f.stateT * 0.09) * 3 : 0;

  // Legs and boots.
  limb(ctx, -26, hipY, -34, -56, 34, c.dark);
  limb(ctx, 28, hipY, 40, -56, 34, c.dark);
  ctx.fillStyle = '#2a1c12';
  ctx.fillRect(-56, -58, 46, 16);
  ctx.fillRect(20, -58, 48, 16);
  // Torso: the big square jacket.
  ctx.fillStyle = c.body;
  roundRect(ctx, -74, shoulderY + bob, 148, hipY - shoulderY + 26, 18);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(-74, shoulderY + 52 + bob, 148, 20);       // hi-vis stripe
  ctx.fillStyle = c.dark;
  ctx.fillRect(-74, hipY + 2, 148, 18);                    // belt
  ctx.fillStyle = c.trim;
  ctx.fillRect(-12, hipY + 4, 24, 14);                     // buckle

  // Back arm hangs heavy.
  limb(ctx, -58, shoulderY + 22 + bob, -84, shoulderY + 118 + bob, 30, c.dark);
  // Front arm carries the crane hook — poses per move.
  const sy = shoulderY + 22 + bob;
  if (pose.key === 'light') {
    const ext = pose.extending ? 96 : 30;
    limb(ctx, 56, sy, 56 + ext, sy + 8, 30, c.body);
    drawHook(ctx, 62 + ext, sy + 10, 26, c.accent);
  } else if (pose.key === 'heavy') {
    const up = f.attack && f.attack.t < f.attack.move.startup;
    if (up) { limb(ctx, 56, sy, 96, sy - 108, 32, c.body); drawHook(ctx, 100, sy - 116, 30, c.accent); }
    else { limb(ctx, 56, sy, 138, sy + 40, 32, c.body); drawHook(ctx, 146, sy + 46, 32, c.accent); }
  } else if (pose.key === 'air') {
    limb(ctx, 56, sy, 104, sy + 108, 30, c.body);
    drawHook(ctx, 108, sy + 118, 28, c.accent);
  } else if (pose.key === 'special') {
    limb(ctx, 56, sy, 128, sy - 6, 30, c.body);
    drawHook(ctx, 136, sy - 6, 26, c.accent);
  } else if (f.state === 'win') {
    limb(ctx, 56, sy, 92, sy - 118, 30, c.body);
    drawHook(ctx, 96, sy - 126, 28, c.accent);
  } else {
    limb(ctx, 56, sy, 88, sy + 92, 30, c.body);
    drawHook(ctx, 92, sy + 100, 24, c.accent);
  }

  // Head: skin, moustache, hard hat, headlamp.
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(6, headY + bob, 37, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-8, headY + 12 + bob, 42, 11);              // moustache
  ctx.fillStyle = c.accent;
  ctx.beginPath(); ctx.arc(6, headY - 8 + bob, 40, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-38, headY - 10 + bob, 88, 9);              // hat brim
  ctx.fillStyle = '#fff6c9';
  ctx.beginPath(); ctx.arc(22, headY - 22 + bob, 8, 0, Math.PI * 2); ctx.fill(); // lamp
  ctx.fillStyle = '#221a30';
  ctx.fillRect(16, headY - 2 + bob, 7, 7);                 // eye
}

function drawHook(ctx, x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.15, Math.PI * 1.45); ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y - r, 6, 0, Math.PI * 2); ctx.fill();
}

function drawSable(ctx, f, c) {
  const H = f.def.height;              // 398
  const crouch = f.crouching ? H * 0.16 : 0;
  const hipY = -H * 0.52 + crouch;
  const shoulderY = -H * 0.82 + crouch;
  const headY = -H * 0.93 + crouch;
  const pose = poseOf(f);
  const sway = (f.state === 'idle' && f.grounded) ? Math.sin(f.stateT * 0.07) * 4 : 0;

  // Tail curls behind, always moving a little.
  ctx.strokeStyle = c.dark;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, hipY + 6);
  ctx.quadraticCurveTo(-86, hipY - 30 + sway * 2, -70, hipY - 128 + sway * 3);
  ctx.stroke();
  ctx.fillStyle = c.accent;
  ctx.beginPath(); ctx.arc(-70, hipY - 128 + sway * 3, 8, 0, Math.PI * 2); ctx.fill();

  // Long slim legs.
  limb(ctx, -8, hipY, -22, -58, 17, c.dark);
  limb(ctx, 12, hipY, 30, -58, 17, c.dark);
  ctx.fillStyle = '#17102a';
  ctx.fillRect(-36, -60, 30, 11);
  ctx.fillRect(18, -60, 32, 11);
  // Slim torso.
  ctx.fillStyle = c.body;
  roundRect(ctx, -30, shoulderY + sway * 0.4, 62, hipY - shoulderY + 20, 16);
  ctx.fill();
  ctx.fillStyle = c.accent;
  ctx.fillRect(-30, hipY - 6, 62, 9);                      // sash

  // Back arm, slim and low.
  limb(ctx, -22, shoulderY + 18, -52, shoulderY + 104, 15, c.dark);
  // Foil arm — thrusts and slashes.
  const sy = shoulderY + 16 + sway * 0.4;
  ctx.strokeStyle = '#dfe6ff';
  if (pose.key === 'light') {
    const ext = pose.extending ? 148 : 66;
    limb(ctx, 24, sy, 52, sy + 4, 15, c.body);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(52, sy + 4); ctx.lineTo(52 + ext, sy + 2); ctx.stroke();
    ctx.fillStyle = c.accent; ctx.fillRect(46, sy - 3, 7, 15);
  } else if (pose.key === 'heavy') {
    limb(ctx, 24, sy, 58, sy - 10, 15, c.body);
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(58, sy + 6, 128, -0.9, 0.75); ctx.stroke();
    ctx.fillStyle = c.accent; ctx.fillRect(52, sy - 8, 7, 15);
  } else if (pose.key === 'air') {
    limb(ctx, 24, sy, 56, sy + 30, 15, c.body);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(56, sy + 30); ctx.lineTo(150, sy + 66); ctx.stroke();
  } else if (pose.key === 'special') {
    limb(ctx, 24, sy, 74, sy - 44, 15, c.body);
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(82, sy - 52, 11, 0, Math.PI * 2); ctx.fill();
  } else if (f.state === 'win') {
    limb(ctx, 24, sy, 60, sy - 92, 15, c.body);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(60, sy - 92); ctx.lineTo(66, sy - 190); ctx.stroke();
  } else {
    limb(ctx, 24, sy, 54, sy + 52, 15, c.body);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(54, sy + 52); ctx.lineTo(112, sy + 66); ctx.stroke();
    ctx.fillStyle = c.accent; ctx.fillRect(48, sy + 45, 7, 14);
  }

  // Head: cat ears, whiskers, neon eyes.
  ctx.fillStyle = c.body;
  ctx.beginPath();
  ctx.moveTo(-24, headY - 12);
  ctx.lineTo(-30, headY - 52);
  ctx.lineTo(-4, headY - 28);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(24, headY - 12);
  ctx.lineTo(32, headY - 52);
  ctx.lineTo(6, headY - 28);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.skin;
  ctx.beginPath(); ctx.arc(2, headY, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(230,235,255,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(20, headY + 4 + i * 6); ctx.lineTo(52, headY + i * 7); ctx.stroke();
  }
  ctx.fillStyle = c.accent;
  ctx.fillRect(10, headY - 8, 6, 12);                      // eye slit
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
