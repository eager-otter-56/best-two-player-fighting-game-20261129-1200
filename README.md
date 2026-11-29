# Tide & Tail: Harbour Clash

![bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)
![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/rank.svg)
![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/reward.svg)

A two-player fighting game for the [make.fun bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200): two fighters, one dusk neon harbour, best of 3 rounds.

**BRINE**, the stocky crane-operator — big square silhouette, short reach, heavy damage, slow recovery. **SABLE**, the tall shadow-cat fencer — thin tall silhouette, long reach, light damage, fast recovery. Same buttons, different matchup: learn the ranges or lose the harbour.

## How to play

Open `game/index.html` from any static server (e.g. `node serve.ts`, then http://localhost:8080). No build step, no network requests, no libraries — plain canvas + WebAudio synth sounds.

- Title screen: click **2P VERSUS** or **VS CPU** (or press Enter for 2P).
- Best of 3 rounds, 99 seconds a round. Fill your meter to unleash your special.
- Hold AWAY from your opponent to block — blocked hits still chip you for 20%.
- R rematch, Esc back to title.

## Controls

| | P1 — BRINE | P2 — SABLE |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Crouch / block | S | ↓ |
| Light | F — Dockhand Jab | , — Tail Flick |
| Heavy | G — Crane Hook | . — Lantern Slash |
| Special (meter full) | H — Harbour Dash | / — Moon Pounce |

## Feel

Hitstop on heavy hits, screen shake, orange hit sparks, blue block sparks, a delayed white "ghost" health bar that drains after the red bar, and a distinct startup / recovery for every move — so a jab and a hook read differently at a glance.

## Files

- `game/index.html` — page, canvas, HUD shell
- `game/src/main.js` — boot, game loop, state machine
- `game/src/config.js` — balance table, colours, controls
- `game/src/input.js` — keyboard + mouse input
- `game/src/fighter.js` — fighter state, physics, animation states
- `game/src/combat.js` — hitboxes, hitstop, sparks, meter
- `game/src/render.js` — harbour stage + fighter drawing
- `game/src/hud.js` — health bars, timer, pips, banners
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/ai.js` — CPU opponent
- `game/src/shots.js` — deterministic screenshot poses (`?shot=title|clash|special|ko`)
- `main.ts` — hand-in program (copies `game/` + `screenshots/` to `MAKEFUN_OUTPUT_DIR`, writes `dossier.json`)
- `serve.ts` — dev server only

MIT licensed. Original art, names, and sounds.
