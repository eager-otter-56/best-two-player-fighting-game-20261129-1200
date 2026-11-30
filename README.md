# Tide & Tail: Harbour Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Bounty: https://make.fun/bounty/best-two-player-fighting-game-20261129-1200

An original two-player fighting game on a dusk neon harbour. **BRINE**, a stocky
crane-operator brawler with a crane-hook gauntlet, faces **SABLE**, a tall shadow-cat
fencer with a glowing energy foil. Cel-outlined fighters, sweeping slash arcs, impact
bursts, floating damage numbers, hit counters and COUNTER! callouts — best of 3 rounds,
99 seconds, in 2P Versus or against the CPU.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` statically). Click
**2P VERSUS** or **VS CPU** on the title screen, or press Enter / 2.

| Action | P1 — BRINE | P2 — SABLE |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Crouch / block | S | ↓ |
| Light attack | F | , |
| Heavy attack | G | . |
| Special (full SUPER meter) | H | / |
| Dash | double-tap A or D | double-tap ← or → |

Also: Enter start · R rematch · Esc title · M mute.

## Systems

- Every move has its own range, damage, startup and recovery; attacks step in,
  heavy attacks draw a big slash arc, and hitting an opponent during their startup
  scores a COUNTER! for bonus damage.
- Block by holding away or the block key: blocked hits deal only chip damage and
  spark blue. Health bars show a delayed white "ghost" of recent damage.
- Landing and taking hits fills the SUPER meter; at full gold, fire your projectile
  special (BRINE's Harbour Chain, SABLE's Lantern Bolt).
- Double-tap to dash with afterimages — dashes cancel straight into attacks.
- Best of 3 rounds with round-win pips, K.O. banner, winner screen and rematch.

## Layout

- `game/index.html` — page, canvas, controls footer
- `game/src/main.js` — boot, game loop, screen state machine
- `game/src/config.js` — balance table (range/damage/startup/recovery per move)
- `game/src/input.js` — keyboard, double-tap dash, mouse
- `game/src/fighter.js` — fighter state, physics, animation states
- `game/src/combat.js` — hit resolution, block/chip, projectiles, combos
- `game/src/render.js` — harbour stage, cel fighter figures, effects
- `game/src/hud.js` — portrait health bars, SUPER meter, timer, banners
- `game/src/audio.js` — WebAudio synth effects (no audio files)
- `game/src/ai.js` — CPU opponent
- `game/src/shots.js` — deterministic `?shot=` screenshot scenes
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output dir and
  writes `dossier.json` via `vendor/makefun-game.ts`

Plain JS modules, no libraries, no network resources. Sounds are synthesized live.
