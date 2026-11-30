// Keyboard + mouse input. Tracks held keys and edge-triggered presses
// (a press is consumed once per frame by the game loop).

const held = new Set();
const pressed = new Set();
let mouse = { x: 0, y: 0, clicked: false, down: false };

export function initInput(canvas) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
    if (!held.has(e.code)) pressed.add(e.code);
    held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => { held.clear(); pressed.clear(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
    mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
    mouse.down = true;
    mouse.clicked = true;
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });
}

export function isHeld(code) { return held.has(code); }
export function wasPressed(code) { return pressed.has(code); }
export function consumePress(code) { return pressed.delete(code); }
export function endFrame() { pressed.clear(); mouse.clicked = false; }

export function mouseState() { return mouse; }
export function mouseClicked() { return mouse.clicked; }

// Per-player control snapshot: movement intent + attack edges.
export function readPlayerControls(cfg, facing, isCpu, aiOut) {
  if (isCpu && aiOut) return aiOut;
  const left = isHeld(cfg.left);
  const right = isHeld(cfg.right);
  // Facing: holding AWAY from the opponent blocks.
  const backHeld = facing === 1 ? left : right;
  const fwdHeld = facing === 1 ? right : left;
  return {
    move: (fwdHeld ? 1 : 0) - (backHeld ? 1 : 0),
    forward: fwdHeld,
    back: backHeld,
    jump: wasPressed(cfg.up),
    crouch: isHeld(cfg.down),
    blocking: backHeld && !fwdHeld,
    light: wasPressed(cfg.light),
    heavy: wasPressed(cfg.heavy),
    special: wasPressed(cfg.special),
  };
}
