# CLAUDE.md

## Project Architecture

This is a Vite + TypeScript project (no framework) featuring various simulation and game implementations built for educational purposes. Most of each page is a canvas, so the code works directly with the DOM and Canvas 2D API.

### Core Structure

- **Multi-page app**: Vite's root is `app/`; every `app/**/index.html` is its own page (`app/flock-sim/index.html` is served at `/flock-sim/`)
- **One script per page**: each page loads `main.ts` next to it, which runs once on page load and keeps sim state in plain module-level variables
- **Styling**: Tailwind CSS v4, with shadcn/ui-inspired button classes defined in `app/globals.css`

### Key Directories

- `app/`: One folder per sim (`index.html` + `main.ts`), plus `globals.css` and the home page
- `lib/sims/`: Simulation logic implementations (boids, sand, rain, etc.)
- `lib/`: Canvas setup and animation loop, plus utilities for vectors, colors, and common helpers
- `components/`: Functions that build DOM for the shared UI (sim layout, controls, FPS counter)
- `public/`: Static files served as-is, including `theme.js` (applies dark mode before first paint)

### Canvas & Animation System

- **`createAnimatedCanvas`** (`lib/canvas.ts`): Main helper for free-form sims; takes `{ setup, update, draw }`, runs `setup` once the canvas has a size, then update and draw every frame
- **`createAnimatedGridCanvas`** (`lib/grid-canvas.ts`): Grid-based sims with a cell-snapped canvas and controllable FPS; takes `{ cellSize, fps, setup, resize, update, draw }`, where `resize` fits the sim's cells whenever rows/cols change
- **`createResponsiveCanvas`** (`lib/canvas.ts`): Handles responsive, high-DPI canvas sizing; the single source of truth for canvas size
- **`startAnimationLoop`** (`lib/canvas.ts`): Core requestAnimationFrame loop used by the helpers above

Canvas sizing starts from the ResizeObserver's first report (after the page script runs, before first paint), so the canvas size is 0×0 at the top level of `main.ts`. Anything that needs the size goes in `setup`. Canvases redraw right after every resize so a paint never shows the wiped canvas.

### UI

- **`createSimLayout`** (`components/sim-layout.ts`): Builds the nav bar and canvas container, returns `{ canvas, addControls }`
- **Fullscreen**: The canvas box switches to fixed/full-viewport in one step (one canvas resize), and a clip-path + transform animation shows the transition; on exit the animation runs first and the box moves back afterwards. Anchored at the top-left, matching how sims keep positions on resize
- **Controls** (`components/controls.ts`): Icon buttons, toggles, toggle groups, and a color picker built on the native popover API
- **Lucide**: Icons via the vanilla `lucide` package (`createElement(Icon)`)

### Simulation Types

1. **Grid-based**: Sand simulation, Game of Life
2. **Vector-based**: Boid flocking, Walker patterns, Rain, Attraction, Forage
3. **Hybrid**: Some simulations combine grid and vector approaches

### Vector Math Library

Comprehensive 2D vector utilities in `lib/utils-vector.ts`:

- Vector creation, manipulation, and math operations
- Used extensively in boid flocking and movement simulations
- All vector operations are pure functions

### TypeScript Configuration

Strict TypeScript setup with proper type definitions for all simulation entities and vector operations.

## Common Patterns

When adding new simulations:

1. Create simulation logic in `lib/sims/[name].ts`
2. Add `app/[name]/index.html` (copy an existing one, change the title) and `app/[name]/main.ts`
3. In `main.ts`, call `createSimLayout`, define `setup`/`update`/`draw`, pass them to `createAnimatedCanvas` (free-form) or `createAnimatedGridCanvas` (grid-based), then `addControls` and input handlers, so the file reads top to bottom
4. Follow existing patterns for state (module-level variables) and input (`canvas.addEventListener`, with `pointerdown` for mouse and touch alike, and `event.button` to tell left from right clicks); derived structures like a quadtree can be rebuilt from state in `draw` rather than kept in sync on resize
5. Add navigation link to `app/index.html`

The codebase emphasizes performance, type safety, and educational clarity in simulation implementations.

## Development Approach

This project is primarily for learning 2D coding and graphics programming. When working on this codebase:

- **Focus on teaching**: Provide step-by-step explanations of how implementations work
- **Explain concepts**: Break down mathematical concepts, algorithms, and 2D graphics principles
- **Guided implementation**: Offer suggestions and guidance rather than implementing everything directly
- **Educational value**: Prioritize understanding over speed of development
- **Step-by-step approach**: Implement features incrementally so each step can be understood

The goal is to learn through hands-on implementation with clear explanations of the underlying concepts.

## Code Comments

When adding comments to code, focus on educational value:

- **Explain what and why**: Describe what the code does and why it's implemented this way
- **Educational clarity**: Help others understand complex algorithms, mathematical concepts, or non-obvious logic
- **Current state only**: Comments should explain the current code, never reference past versions, changes, or implementation history
- **Conceptual understanding**: Break down complex operations into understandable steps

Good: `// Accumulate time to drive sine wave oscillation`
Bad: `// Updated to use deltaTime instead of frame-based timing`

## Code Consistency

When making changes to the codebase, always consider broader consistency:

- **Review related code**: Check if similar patterns exist elsewhere that should be updated
- **Maintain naming consistency**: If renaming types, functions, or concepts, update all references throughout the codebase
- **Update documentation**: Ensure comments, JSDoc, and README reflect changes
- **Check dependencies**: Consider if changes affect other simulations, components, or utilities that use the modified code
- **Follow established patterns**: New code should match existing architectural patterns and conventions

## Simplicity Over Engineering

Prefer simple, direct solutions over complex abstractions:

- **Leverage domain knowledge**: Use what you know about the problem constraints (e.g., angles are 0-360°) to write simpler code
- **Avoid premature abstraction**: Don't create generic solutions for specific problems unless multiple use cases exist
- **Question complexity**: If a solution feels overly complex, step back and look for a simpler approach
- **Readable over clever**: Choose clear, straightforward code over clever but hard-to-understand solutions

Example: Use `Math.abs(180 - angle)` instead of generic modulo arithmetic when you know angles are constrained to 0-360°.
