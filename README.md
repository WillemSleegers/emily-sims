# README

Simulations based on _The Nature of Code_, rebuilt in plain TypeScript instead of p5.js. Each sim is its own page under `app/`, with the actual logic in `lib/sims/`.

Run `pnpm dev` and open the URL it prints. Other scripts: `pnpm build`, `pnpm preview`, `pnpm lint`, `pnpm typecheck`.

## Core setup

The book uses a global `setup()`/`draw()` sketch. Here, each sim is a page (`app/[name]/index.html`) that loads one script (`app/[name]/main.ts`). The script runs once when the page loads, keeps sim state in plain variables, and hands `setup`/`update`/`draw` functions to one of these helpers:

- **`startAnimationLoop`** (`lib/canvas.ts`) — the `requestAnimationFrame` loop. Computes `deltaTime` each frame and clamps it to 100ms so a backgrounded tab doesn't cause a physics explosion when you switch back.
- **`createResponsiveCanvas`** (`lib/canvas.ts`) — owns canvas sizing via `ResizeObserver` and sets up the canvas for high-DPI screens. Canvas size always comes from here, never from CSS.
- **`createAnimatedCanvas`** (`lib/canvas.ts`) — combines the two above for vector-based sims (boids, walkers, attraction). `setup(size)` runs once as soon as the canvas has a size, like the book's `setup()`. Then each frame it calls `update(deltaTime, size)` followed by `draw(ctx, size)`, the equivalent of `draw()`.
- **`createAnimatedGridCanvas`** (`lib/grid-canvas.ts`) — the grid variant, used by Game of Life and sand. Canvas dimensions snap to multiples of `cellSize`, and update/draw are throttled to a target FPS by accumulating time, instead of running on every animation frame. Besides `setup`, it takes a `resize(grid)` step that runs whenever the number of rows or columns changes, so the sim can fit its cell array to the new grid.

The canvas's first sizing waits for the `ResizeObserver`'s initial report, which arrives after the page script has run but before the first paint. So `setup` and the first `draw` never run before the rest of `main.ts`, and nothing at the top level of `main.ts` should depend on the canvas size. Canvases also redraw immediately after every resize (resizing wipes a canvas), so a paint never shows a blank frame.

`createSimLayout` (`components/sim-layout.ts`) builds the page around the canvas — title, FPS counter, theme and fullscreen buttons — and returns the canvas plus `addControls` for the sim's own buttons. Grid sims also pass it their `cellSize`, so the border around the canvas snaps to whole cells just like the canvas does. Controls (`components/controls.ts`) are plain DOM elements whose callbacks update the sim's variables directly.

## Fullscreen

Fullscreen resizes the canvas exactly once and animates only what's visible, so the sim never resizes mid-transition:

- The canvas sits in a box inside a "slot" that always stays in the page layout, so the slot always marks where the canvas goes outside fullscreen.
- Entering: the box jumps to `position: fixed` covering the viewport, so the canvas resizes once to its final size. A Web Animations `clip-path` + `transform` animation then starts it trimmed to the slot's rectangle and opens it out to the full screen.
- Exiting runs in reverse: animate down to the slot's rectangle first, then move the box back into the slot, which by then looks identical.

Positions are measured from the canvas's top-left and stay put when it resizes, so the animation is anchored there too: the edges open out to the right and down. Grid sims keep their cells the same way, adding new rows and columns at the bottom and right.

## Vector math

`lib/utils-vector.ts` covers what `PVector` does in the book, but as plain functions instead of methods: `addVectors(a, b)` instead of `a.add(b)`. Entities (`Walker`, `Boid`, `Circle`) are plain typed objects, not classes, and update/draw logic lives in standalone functions that take the object and mutate it.

Forces follow the same pattern as the book's `Mover`/`Vehicle`: `applyForce` adds into `acceleration`, and the update step folds that into velocity, then zeroes acceleration out for the next frame. See `lib/sims/boid.ts` and `lib/sims/circle.ts`.

## Deviations from the book

- **Framerate-independent motion.** The book assumes a steady ~60fps and moves things by a fixed amount per frame. Here, speed is in pixels per second and forces are in pixels per second squared, and both are scaled by `deltaTime` so a sim looks the same regardless of frame rate.
- **Each sim is a page with real UI controls**, not a standalone sketch. There's a shared layout and a small set of controls (icon buttons, toggle groups, a color picker) the book has no equivalent for.
