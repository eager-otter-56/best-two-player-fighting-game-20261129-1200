![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)
![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/rank.svg)
![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/reward.svg)

# TIDE & TAIL: HARBOUR CLASH

A two-player 2D fighting game set on a dusk neon harbour, built for the
[make.fun bounty “Make the best two-player fighting game”](https://make.fun/competitions/best-two-player-fighting-game-20261129-1200).

Two harbour rivals settle it on the wet dock:

- **BRINE** — stocky harbour crane-operator. Teal overalls, safety-orange hard
  hat, a crane hook for a right arm. Short reach, heavy damage, slow recovery.
  Moves: **Dockhand Jab** (fast, short), **Crane Hook** (long wind-up, big
  damage), **Harbour Chain** special (full meter).
- **SABLE** — tall lanky shadow-cat fencer. Violet coat, neon-yellow eyes,
  ears and tail, a foil that flicks out further than you think. Long reach,
  light damage, fast recovery. Moves: **Tail Flick** (fast long poke),
  **Lantern Slash** (mid), **Lantern Bolt** special (full meter).

## How to play

Open `game/index.html` in a desktop browser (no server, no install — plain
static files, ES modules, WebAudio synth sounds, no network at runtime).

Title screen → pick **2P VERSUS** or **VS CPU** (click or Enter) → ROUND 1 /
FIGHT → best of 3 rounds, 99-second timer → K.O. → winner screen → **R**
rematch, **Esc** title.

| | P1 — BRINE | P2 — SABLE |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Crouch / block | S | ↓ |
| Light | F | , |
| Heavy | G | . |
| Special (full meter) | H | / |

Hold **away** from your opponent to block — blocked hits deal only chip
damage and throw a blue block spark. Heavy hits freeze the fight for a beat
(hitstop), shake the screen and burst orange sparks. Landing hits builds
meter; a full gold meter unlocks your special projectile.

## What is in the repo

- `game/index.html` — the page; `game/src/` — one clear job per file:
  `main.js` (boot + loop + state machine), `config.js` (balance, colours,
  controls), `input.js`, `fighter.js`, `combat.js`, `render.js`, `hud.js`,
  `audio.js`, `ai.js`, `shots.js` (deterministic `?shot=` screenshot poses).
- `screenshots/` — 4 real screenshots taken from the game itself.
- `main.ts` — hand-in program (Node 22, stdlib only): copies `game/` and
  `screenshots/` to the output dir and writes `dossier.json`.
- `vendor/makefun-game.ts` — the make.fun game library, copied from the kit
  starter.

## Screenshots

1. `1-title.jpg` — title screen, both fighters facing off under the lanterns.
2. `2-clash.jpg` — BRINE's Crane Hook connecting, big sparks, hit-flash.
3. `3-special.jpg` — SABLE's Lantern Bolt vs BRINE's block, gold meter ready.
4. `4-ko.jpg` — K.O.! BRINE takes the round, SABLE down on the dock.

## Licence

MIT — see `LICENSE`.
