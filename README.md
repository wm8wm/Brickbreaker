# Brickbreaker

A neon-flavored Brickbreaker built with vanilla JavaScript and HTML5 Canvas. Playable with mouse or keyboard (interchangeably, mid-game).

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173 (Vite may auto-open it for you).

## Controls

- Move paddle: mouse, arrow keys, or A/D
- Launch ball: Space or left click
- Pause / resume: P or Esc
- Confirm (menus, next level, back to menu): Enter

## What's in the game

- 3 hand-designed levels on a 1280×800 playfield
- Fixed 60 Hz deterministic physics (paddle angle-hit control, ball speed-up per brick, speed cap)
- Full state machine: Menu → Playing → Paused → Level Complete → Win / Game Over → Menu
- Score + 3 lives HUD with active-powerup pips
- Brick types:
  - **Normal** — 1 HP, breaks instantly
  - **Tough** — 2 HP, darkens and cracks after first hit
  - **Steel** — indestructible, blocks ball, does not count toward clearing
  - **Powerup-bearing** — normal brick with a pulsing dot, drops a capsule on break
- Powerups (catch the falling capsule with the paddle):
  - **M Multi-ball** — spawn up to 3 balls with spread
  - **S Speed boost** — all balls ×1.3 for 30 seconds
  - **E Explosion ball** — next 4 brick hits also destroy breakable bricks in a 90px radius
- Zero runtime deps — Vite only as a dev dep

## Project layout

```
src/
  main.js        entry + fixed-timestep loop
  game.js        state machine + update/render dispatch
  paddle.js      paddle entity
  ball.js        ball entity + launch/speed logic
  brick.js       brick entity + level grid builder
  collision.js   circle-vs-rect collisions (paddle + bricks)
  input.js       unified keyboard + mouse input manager
  levels.js      3 level layouts as 2D arrays
  ui.js          HUD + menu/pause/game-over/win overlays
  constants.js   tunables (sizes, speeds, colors)
```

Level layouts are editable in `src/levels.js`. Tuning knobs (speeds, sizes, colors) live in `src/constants.js`.
