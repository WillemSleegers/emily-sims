# README

Simulations based on _The Nature of Code_, rebuilt in plain TypeScript instead of p5.js. Each sim is its own page under `app/`, with the actual logic in `lib/sims/`.

Run `pnpm dev` and open the URL it prints. Other scripts: `pnpm build`, `pnpm preview`, `pnpm lint`, `pnpm typecheck`.

## Core setup

The book uses a global `setup()`/`draw()` sketch. Here, each sim is a page (`app/[name]/index.html`) that loads one script (`app/[name]/main.ts`). The script runs once when the page loads, keeps sim state in plain variables, and hands update/draw functions to one of these helpers:

- **`startAnimationLoop`** (`lib/canvas.ts`) — the `requestAnimationFrame` loop. Computes `deltaTime` each frame and clamps it to 100ms so a backgrounded tab doesn't cause a physics explosion when you switch back.
- **`createResponsiveCanvas`** (`lib/canvas.ts`) — owns canvas sizing via `ResizeObserver` and sets up the canvas for high-DPI screens. Canvas size always comes from here, never from CSS.
- **`createAnimatedCanvas`** (`lib/canvas.ts`) — combines the two above. Each frame it calls `onUpdate(deltaTime, size)` then `onDraw(ctx, size)`. This is the `draw()` equivalent for vector-based sims (boids, walkers, attraction).
- **`createAnimatedGridCanvas`** (`lib/grid-canvas.ts`) — the grid variant, used by Game of Life and sand. Canvas dimensions snap to multiples of `cellSize`, and update/draw are throttled to a target FPS by accumulating time, instead of running on every animation frame.

`createSimLayout` (`components/sim-layout.ts`) builds the page around the canvas — title, controls, FPS counter, theme and fullscreen buttons — and returns the canvas. Controls (`components/controls.ts`) are plain DOM elements whose callbacks update the sim's variables directly.

## Vector math

`lib/utils-vector.ts` covers what `PVector` does in the book, but as plain functions instead of methods: `addVectors(a, b)` instead of `a.add(b)`. Entities (`Walker`, `Boid`, `Circle`) are plain typed objects, not classes, and update/draw logic lives in standalone functions that take the object and mutate it.

Forces follow the same pattern as the book's `Mover`/`Vehicle`: `applyForce` adds into `acceleration`, and the update step folds that into velocity, then zeroes acceleration out for the next frame. See `lib/sims/boid.ts` and `lib/sims/circle.ts`.

## Deviations from the book

- **Framerate-independent motion.** The book assumes a steady ~60fps and moves things by a fixed amount per frame. Here, speed is in pixels per second, and movement is scaled by `deltaTime` so a sim looks the same regardless of frame rate.
- **Each sim is a page with real UI controls**, not a standalone sketch. There's a shared layout and a small set of controls (icon buttons, toggle groups, a color picker) the book has no equivalent for.
