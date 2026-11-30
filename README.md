# Tide & Tail: Harbour Clash

[![Competition](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/eager-otter-56/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for the make.fun bounty
[Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).

On a lantern-lit harbour dock at dusk, **BRINE** — a stocky crane-operator
with a crane hook for a right arm, short reach and heavy hits — faces
**SABLE** — a tall, lanky shadow-cat fencer with a slim foil, long reach
and quick feet. Built for tempo: fast walk speeds, a double-tap **dash**
with afterimages, and attacks that **lunge** forward as they swing, so a
fight is always closing, clashing and bursting — never two fighters
waving at the air from opposite ends of the dock.

## How to play

Open `game/index.html` from any static file server in desktop Chrome.
No build step, no network requests — plain ES modules and WebAudio synth
sound effects.

| Action | Player 1 — BRINE | Player 2 — SABLE |
| --- | --- | --- |
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Crouch / block | S | ↓ |
| Light attack | F | , (comma) |
| Heavy attack | G | . (period) |
| Special (full meter) | H | / (slash) |
| Dash | double-tap A or D | double-tap ← or → |

Enter starts 2P Versus, `2` starts VS CPU, R rematches, Esc returns to
the title screen, M mutes. Mode buttons on the title screen are clickable
with the mouse.

## The fight

- Best of 3 rounds, 99 seconds each, round-win pips beside the timer.
- Hold **away** from your opponent (or hold block) to block: blocked hits
  deal chip damage (light 1, heavy 2) and burst in blue sparks.
- Every move has its own reach, damage, startup and recovery — BRINE's
  Crane Hook hits for 13 but leaves him open; SABLE's Tail Flick is weak
  and fast and lunges in from further out.
- Hits freeze the action for a few frames (hitstop), shake the screen and
  throw big orange sparks; the loser of each exchange flashes white and
  their health bar drains through a delayed white **ghost bar**.
- Landing and taking hits charges the gold meter under your health bar.
  At full meter, fire your projectile special: BRINE's Harbour Chain or
  SABLE's Lantern Bolt.
- K.O. ends the round under a big banner with the loser fallen on the
  dock; win the match for the winner screen, then rematch or go back to
  the title.

## Layout

- `game/index.html` — page shell and controls footer
- `game/src/main.js` — match flow and the fixed-step loop
- `game/src/config.js` — every tuning number: bodies, moves, frame data
- `game/src/input.js` — keyboard/mouse intents and double-tap dash detection
- `game/src/fighter.js` — fighter state machine: dash, lunge, stun, blocking
- `game/src/combat.js` — hit resolution, projectiles, sparks, hitstop, shake
- `game/src/render.js` — the harbour stage and both fighters' poses
- `game/src/hud.js` — bars, ghost bar, meter, timer, pips, banners, screens
- `game/src/ai.js` — the VS CPU brain
- `game/src/audio.js` — WebAudio synth sound effects
- `game/src/shots.js` — deterministic `?shot=` scenes used for screenshots
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Screenshots are real renders of the game posed through its `?shot=`
scenes: title, clash, special and K.O.
