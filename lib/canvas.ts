// Canvas setup and the animation loop shared by every sim. Together these
// play the role of p5.js's setup()/draw(): size a canvas to fit its
// container, then call update and draw once per display frame.

export type CanvasSize = {
  width: number
  height: number
}

/**
 * Calls `callback` once per display frame (via requestAnimationFrame) with
 * the milliseconds elapsed since the previous frame. Returns a function that
 * stops the loop.
 */
export const startAnimationLoop = (callback: (deltaTime: number) => void) => {
  let previousTimestamp = 0
  let animationId = 0

  const animate = (timestamp: number) => {
    // The first frame has no previous timestamp to measure from, so skip it
    if (previousTimestamp !== 0) {
      // Clamp to 100ms so returning to a backgrounded tab doesn't feed the
      // sim one enormous time step (which makes physics explode)
      const deltaTime = Math.min(timestamp - previousTimestamp, 100)
      // Some browsers round timestamps, so two frames can report the same
      // time. Nothing has to move then, and sims can safely divide by
      // deltaTime.
      if (deltaTime > 0) callback(deltaTime)
    }

    previousTimestamp = timestamp
    animationId = requestAnimationFrame(animate)
  }

  animationId = requestAnimationFrame(animate)

  return () => cancelAnimationFrame(animationId)
}

/**
 * Configures a canvas for high-DPI displays. The canvas's internal resolution
 * is multiplied by the device pixel ratio for sharpness, while its on-screen
 * size and drawing coordinates stay in CSS pixels.
 */
const setupCanvasForHighDPI = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) => {
  const dpr = window.devicePixelRatio

  // Internal resolution: actual pixels stored in the canvas
  canvas.width = width * dpr
  canvas.height = height * dpr

  // Display size: how large the canvas appears on the page
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`

  // Scale every drawing operation by dpr, so code can draw at CSS pixel
  // coordinates and still use the full resolution. Reset first so repeated
  // resizes don't multiply the scale.
  ctx.resetTransform()
  ctx.scale(dpr, dpr)
}

type ResponsiveCanvasOptions = {
  // Transforms the container's measured size into the canvas size to use.
  // Defaults to filling the container. Grid sims use it to snap dimensions
  // to a multiple of the cell size.
  computeSize?: (container: CanvasSize) => CanvasSize
  // Called after each resize, once the canvas is ready to draw on. Useful
  // for canvases that only need redrawing when their size changes.
  onResize?: (ctx: CanvasRenderingContext2D, size: CanvasSize) => void
}

/**
 * Keeps a canvas sized to fill its parent element. The returned `size` is
 * updated in place on every resize, so reading `size.width` always gives the
 * current value.
 *
 * The first sizing happens when the ResizeObserver reports the parent's
 * initial size, which is after the page's script has finished running but
 * before anything is painted. Until then `size` is 0×0, so code that needs
 * the size belongs in `onResize` (or a sim's `setup`), not at the top level.
 */
export const createResponsiveCanvas = (
  canvas: HTMLCanvasElement,
  { computeSize, onResize }: ResponsiveCanvasOptions = {},
) => {
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D context is not available")

  const parent = canvas.parentElement
  if (!parent) throw new Error("Canvas must be inside a container element")

  const size: CanvasSize = { width: 0, height: 0 }

  const handleResize = () => {
    const container = { width: parent.clientWidth, height: parent.clientHeight }
    const newSize = computeSize ? computeSize(container) : container

    // Skip redundant work if the size hasn't changed (e.g. a grid container
    // grew by less than one cell, so the snapped size is identical)
    if (newSize.width === size.width && newSize.height === size.height) return

    size.width = newSize.width
    size.height = newSize.height
    setupCanvasForHighDPI(canvas, ctx, size.width, size.height)

    if (size.width > 0 && size.height > 0) onResize?.(ctx, size)
  }

  // Observing the parent (rather than listening for window resizes) also
  // catches layout changes inside the page, like the canvas box expanding
  // to fill the screen in fullscreen
  new ResizeObserver(handleResize).observe(parent)

  return { ctx, size }
}

type AnimatedCanvasOptions = {
  // Runs once, as soon as the canvas has a size and before the first draw.
  // The place to create the sim's starting state, like p5.js's setup().
  setup?: (size: CanvasSize) => void
  // Advances the sim by `deltaTime` milliseconds, once per frame. Optional
  // for canvases where nothing moves on its own.
  update?: (deltaTime: number, size: CanvasSize) => void
  // Renders the sim, once per frame after update, and after every resize
  draw: (ctx: CanvasRenderingContext2D, size: CanvasSize) => void
}

/**
 * A responsive canvas plus an animation loop: `setup` once, then every
 * frame `update` followed by `draw`. The returned `size` is updated in place
 * on every resize, so code outside the loop (like a reset button) can use it
 * too.
 */
export const createAnimatedCanvas = (
  canvas: HTMLCanvasElement,
  { setup, update, draw }: AnimatedCanvasOptions,
) => {
  let isSetUp = false

  const { ctx, size } = createResponsiveCanvas(canvas, {
    onResize: (ctx, size) => {
      if (!isSetUp) {
        setup?.(size)
        isSetUp = true
      }
      // Resizing wipes the canvas, and resizes happen after this frame's
      // draw but before the browser paints. Redraw right away (without
      // advancing the sim) so that paint doesn't show an empty canvas.
      draw(ctx, size)
    },
  })

  startAnimationLoop((deltaTime) => {
    // Nothing to simulate or draw until set up, or while the canvas has no
    // area (e.g. hidden)
    if (!isSetUp || size.width === 0 || size.height === 0) return

    update?.(deltaTime, size)
    draw(ctx, size)
  })

  return { size }
}
