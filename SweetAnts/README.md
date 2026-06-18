# 🐜 SweetAnts

A 3D isometric, low-poly ant game built in a single HTML file with [Three.js](https://threejs.org/).
You play an ant searching each level for a **hidden piece of sugar**. Find it to advance to the
next level and earn an extra ant. Every ant is a life — lose them all and the colony falls.

## Run it

A local web server is recommended (some browsers block ES-module import maps on `file://`):

```bash
cd SweetAnts
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just double-click `index.html` (works in most modern browsers).

## Controls

- **W A S D** or **Arrow keys** — move (relative to the camera)
- **Click the ground** — walk to that spot
- Keyboard input cancels click-to-move.

## The 5 levels

| # | Theme | Enemies get smarter |
|---|-------|---------------------|
| 1 | Backyard | stationary hazards (spider, traps) |
| 2 | Kitchen | patrolling beetles & mice |
| 3 | Pantry | spiders & ants that **chase** you (timed) |
| 4 | Dining Room | a chasing cat + patrols + traps (timed) |
| 5 | The Sink | a mix of everything, fastest, tight timer |

Each level is an **open themed room** (not a maze) with sparse furniture/obstacles for cover,
so there's always space to dodge enemies. Difficulty scales each level: bigger rooms, faster
enemies, more cover, and a countdown timer from level 3 onward. Touching any enemy costs a
life; you respawn at the start. Start with 3 ants, gain +1 per level cleared. Clear level 5 to win.

Movement is velocity-smoothed with smooth turning. Everything (ant, enemies, props, rooms) is
generated procedurally from Three.js primitives — no external assets, no build step.
