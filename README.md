# Lantern Tide — a day of fishing at Dawn Harbor

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/bal-mond/fishing-game-20261213/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/bal-mond/fishing-game-20261213/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200/leaderboard)

An original fishing game for the make.fun best-fishing-game bounty. One day
at Dawn Harbor, dawn to dusk: cast from the lantern pier, read the bite,
fight the fish on line tension, count every catch in the log, and sell the
basket at the harbor shop to buy gear that changes the next cast. Goal: a
day worth 600 coins before the light goes.

## How to play

- **Cast** — hold `SPACE` or the mouse to charge, release to cast. Farther
  casts land in deeper bands (Shallows → Kelp Edge → Deep Water) where
  rarer fish live.
- **Bite** — wait for the bobber. Nibbles are lies; strike the instant the
  `!` appears. Striking early scares the fish off.
- **Fight** — hold to reel, keep the tension needle in the green, ease off
  when the fish telegraphs a surge. Red snaps the line; slack slips the hook.
- **Spots** — `1` Lantern Pier, `2` Kelp Shelf, `3` Deep Trench. Each spot
  and each hour (dawn, noon, golden hour, dusk) changes what bites.
- **Shop & log** — `B` sells the basket and buys rod, bait and line upgrades.
  `M` mutes the synthesized harbor audio.

Eight original species — Ember Minnow to the legendary Crown Arowana — each
with its own weight range, value, fight, habitat and painted markings.

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in desktop Chrome.

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit library in `vendor/makefun-game.ts`.

## Layout

- `game/src/species.js` — fish, spots, gear, day phases, catch odds
- `game/src/world.js` — day state: clock, coins, basket, log, goal
- `game/src/fishing.js` — cast, bite window, tension fight
- `game/src/fishart.js` — every fish painted from its species data
- `game/src/render.js` — harbor scene, HUD, meters
- `game/src/panels.js` — title, catch card, shop & log, dusk summary
- `game/src/audio.js` — WebAudio-synthesized cues, no audio files
- `game/src/main.js` — input, frame loop, screenshot staging (`?shot=`)

License: 0BSD.
