// input.js — keyboard + mouse input for both players.
// One job: turn raw DOM events into a clean per-frame input snapshot.

import { CONTROLS } from './config.js';

const held = new Set();
const pressed = new Set(); // keys pressed since last frame (edge-triggered)
const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };

export function initInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Slash', 'Comma', 'Period'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.clickX = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.clickY = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.clicked = true;
  });
}

function down(code) { return held.has(code); }
function hit(code) { return pressed.has(code); }

// Snapshot for one fighter: movement is relative to which way they face.
export function fighterInput(player, facing) {
  const c = CONTROLS[player];
  const forward = facing === 1 ? c.right : c.left;
  const back = facing === 1 ? c.left : c.right;
  return {
    forward: down(forward),
    back: down(back),
    jump: hit(c.jump),
    crouch: down(c.crouch),
    light: hit(c.light),
    heavy: hit(c.heavy),
    special: hit(c.special),
    blocking: down(back) || (down(c.crouch) && down(back)),
  };
}

export function confirmPressed() { return hit(CONTROLS.confirm) || mouse.clicked; }
export function rematchPressed() { return hit(CONTROLS.rematch); }
export function titlePressed() { return hit(CONTROLS.title); }
export function mouseClick() {
  if (!mouse.clicked) return null;
  mouse.clicked = false;
  return { x: mouse.clickX, y: mouse.clickY };
}
export function mousePos() { return { x: mouse.x, y: mouse.y }; }
export function endFrame() { pressed.clear(); }
