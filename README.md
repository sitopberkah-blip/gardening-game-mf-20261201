# Kebun Senja — Gardening Game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200/)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sitopberkah-blip/gardening-game-mf-20261201/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200/)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sitopberkah-blip/gardening-game-mf-20261201/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200/)

**Kebun Senja** is an original 2D gardening game for the make.fun
best-gardening-game bounty. Plant five crops on 24 beds, water them with a can
you refill at the well, sell the harvest at market, and sleep to grow the next
day through four seasons — Semi, Panas, Gugur and Salju — on a 28-day calendar.

## How to play

- **Click a plot** to plant, water, or harvest, depending on the tool in hand.
- **Keys 1–5** pick a seed (Selada, Wortel, Bunga Matahari, Tomat, Labu);
  **6** picks the watering can; **Space** sleeps and ends the day; **S** sells
  the whole basket; **M** mutes the sound.
- Crops pay off on different schedules: Selada is quick, Labu is slow and
  precious. A crop in its favourite season grows faster and sells for a fifth
  more. Soil moisture carries between days, so water today still feeds the
  crop tomorrow; rain soaks every bed for free, and Salju grows everything at
  half speed.
- The watering can holds 100 units and spends 20 per watering — click the
  **Sumur** (well) to refill it. Earn 200 coins before the year ends to hit
  the gardener's goal.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network request is made: every script, picture and sound is a
local file, drawn on canvas or synthesised with WebAudio.

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

- `game/index.html` — page shell and canvas.
- `game/src/crops.js` — the five crops: schedules, prices, season bonuses.
- `game/src/seasons.js` — the four seasons and the 28-day calendar.
- `game/src/soil.js` — beds, moisture, and overnight growth.
- `game/src/inventory.js` — coins, seeds, harvest basket, and market sales.
- `game/src/watering.js` — the watering can and the well.
- `game/src/audio.js` — WebAudio sounds, synthesised, no audio files.
- `game/src/game.js` — game state and the rules of a day.
- `game/src/render.js` — everything drawn on the canvas.
- `game/src/input.js` — mouse and keyboard.
- `game/src/shots.js` — the four screenshot scenes (`?shot=`).
- `game/src/main.js` — bootstrap and animation loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`.
- `screenshots/` — four real renders of the game: cover, planting, harvest,
  and a snowy season day.

## License

MIT — see `LICENSE`.
