# The Keeper's Last Light

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Shanumameyra/point-and-click-game-46/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Shanumameyra/point-and-click-game-46/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the [make.fun best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000).

Mara, the lighthouse keeper, has five minutes of dusk left to light the great lamp — or no ship finds the shore tonight. Talk to the thieving seagull, open the old sea chest, unlock the lighthouse door, and light the lamp before night falls.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files (one canvas, vanilla ES modules, all art drawn procedurally from a seed).

- **Mouse:** click a hotspot to walk there and use it; click an inventory item to select it, then click where to use it.
- **Keyboard:** Tab cycles hotspots, Enter activates, 1–4 select an inventory item, Esc closes dialogue, R restarts.

## The puzzle

1. The **seagull** on the pier stole the brass key — click it.
2. The **wooden chest** opens with the key and holds lamp oil.
3. The **lighthouse door** opens with the key; inside, the great lamp drinks the oil.
4. Light the lamp before the dusk timer runs out. The gull remembers you, and the door remembers the key.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop + input
- `game/src/scene.js` — the painted dusk coast and the lamp room
- `game/src/character.js` — Mara, drawn by silhouette
- `game/src/hotspots.js` — the three hotspots and the puzzle logic
- `game/src/dialog.js` — dialogue lines and the NPC's memory
- `game/src/inventory.js` — the inventory strip and its painted icons
- `game/src/render.js` — title bar, dialogue box, HUD, end screens
- `game/src/state.js` — game state, dusk timer, score
- `game/src/shots.js` — deterministic `?shot=` states for screenshots
- `main.ts` — the entry program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game itself
