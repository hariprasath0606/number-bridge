# NUMBER BRIDGE – Math Puzzle Adventure

An interactive 2D HTML5 Canvas math puzzle adventure game built with **HTML**, **CSS**, **JavaScript**, and **HTML5 Canvas**.

## Gameplay

Walk your explorer across the bridge using **Arrow Keys**, **W A S D**, or the mobile **touch D-Pad** to step on numbered tiles that add up to the exact target sum(s).

- **Exact Match:** The bridge gate unlocks and you cross to win the level!
- **Exceeded Sum:** Stepping past a target triggers an error so you can restart and plan a new route.
- **Hazards & Timer:** Beat the countdown timer while avoiding static walls, patrolling gear drones, sliding barriers, and timed plasma spike pads.
- **Streaks & Persistence:** Chain consecutive tile pickups for streak bonuses; best score and cleared level checkmarks save automatically in `localStorage`.
- **Shortcuts:** Press `P`/`Esc` to pause, `R` to restart, `M` to mute, and `1`–`5` on the title screen to launch any level directly.

## Levels (1–5)

1. **Sunlit Crossing** *(Medium)* — Two-step addition layout, static stone obstacles, Target `15` (`60s`)
2. **Stormy Gorge** *(Hard)* — Two simultaneous targets (`◆ 23`, `★ 19`), patrolling drones, sliding barrier, timed spike pads (`90s`)
3. **Crystal Rapids** *(Hard+)* — Three-chamber maze, dual targets (`◆ 28`, `◈ 24`), timed choke points (`95s`)
4. **Volcanic Vault** *(Expert)* — High-value combinations (`◆ 34`, `★ 29`), dual drones, dual sliders, lava pads (`105s`)
5. **Sky Citadel** *(Master)* — Grand finale with **three simultaneous targets** (`◆ 25`, `★ 22`, `▲ 18`) (`120s`)

## Run Locally

Open `index.html` directly in any modern browser, or serve the folder with a static server:

```bash
python -m http.server 8765
```

Then visit `http://localhost:8765`.

## Verify Levels

```bash
node verify.js
```
