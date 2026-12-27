// Canvas setup for grid-based sims (sand, Game of Life). The canvas is
// divided into square cells, and the sim advances in discrete ticks at a
// fixed rate rather than on every display frame.

import { createResponsiveCanvas, startAnimationLoop } from "@/lib/canvas"

export type GridInfo = {
  cellSize: number
  rows: number
  cols: number
  canvasWidth: number
  canvasHeight: number
}

type GridCanvasOptions = {
  // Width and height of each cell, in pixels
  cellSize: number
  // Ticks per second (default 10)
  fps?: number
  // Runs once, as soon as the grid has rows and columns and before the
  // first draw. The place to create the sim's starting cells.
  setup?: (grid: GridInfo) => void
  // Runs whenever the number of rows or columns changes after setup, before
  // the grid is redrawn. Sims use it to fit their cell arrays to the new
  // grid, so a draw never sees mismatched dimensions.
  resize?: (grid: GridInfo) => void
  // Advances the sim by one tick; `deltaTime` is a tick's length in milliseconds
  update: (deltaTime: number, grid: GridInfo) => void
  // Renders the sim after each tick, after every resize, and on `redraw()`
  draw: (ctx: CanvasRenderingContext2D, grid: GridInfo) => void
}

/**
 * A responsive canvas snapped to a grid of `cellSize` cells: `setup` once,
 * then `update` followed by `draw` `fps` times per second. The returned
 * `grid` is updated in place on every resize. Call `redraw` to draw outside
 * the loop, e.g. right after a click changes some cells.
 */
export const createAnimatedGridCanvas = (
  canvas: HTMLCanvasElement,
  { cellSize, fps = 10, setup, resize, update, draw }: GridCanvasOptions,
) => {
  const grid: GridInfo = {
    cellSize,
    rows: 0,
    cols: 0,
    canvasWidth: 0,
    canvasHeight: 0,
  }
  let isSetUp = false

  const { ctx } = createResponsiveCanvas(canvas, {
    // Snap the canvas to a whole number of cells so cells always fit
    // exactly. Otherwise a partial cell at the right/bottom edge would need
    // special handling in drawing and hit-testing code.
    computeSize: (container) => {
      grid.cols = Math.floor(container.width / cellSize)
      grid.rows = Math.floor(container.height / cellSize)
      grid.canvasWidth = grid.cols * cellSize
      grid.canvasHeight = grid.rows * cellSize
      return { width: grid.canvasWidth, height: grid.canvasHeight }
    },
    // The first time, set up; after that, let the sim fit its cells. Then
    // redraw right away so the canvas doesn't sit blank until the next tick.
    onResize: (ctx) => {
      if (!isSetUp) {
        setup?.(grid)
        isSetUp = true
      } else {
        resize?.(grid)
      }
      draw(ctx, grid)
    },
  })

  // The loop runs at the display's refresh rate, but only ticks once enough
  // time has built up to reach the target interval. This lets a sim evolve
  // at, say, 10 steps per second regardless of a 60 or 120Hz display.
  const tickInterval = 1000 / fps
  let accumulatedTime = 0

  startAnimationLoop((deltaTime) => {
    if (!isSetUp || grid.rows === 0 || grid.cols === 0) return

    accumulatedTime += deltaTime
    if (accumulatedTime < tickInterval) return

    // Run every tick that's due (more than one if the display is slower than
    // `fps`). Subtracting the interval instead of resetting to 0 carries any
    // leftover time over to the next tick, so the average rate stays exact.
    while (accumulatedTime >= tickInterval) {
      update(tickInterval, grid)
      accumulatedTime -= tickInterval
    }
    draw(ctx, grid)
  })

  const redraw = () => draw(ctx, grid)

  return { grid, redraw }
}

// Convert a pointer event to the row/col under it, clamped to the grid
export const getCellFromEvent = (grid: GridInfo, event: MouseEvent) => {
  const row = Math.floor(event.offsetY / grid.cellSize)
  const col = Math.floor(event.offsetX / grid.cellSize)

  return {
    row: Math.max(0, Math.min(row, grid.rows - 1)),
    col: Math.max(0, Math.min(col, grid.cols - 1)),
  }
}

// Draw lines along every cell boundary. The default mid gray is visible on
// both light and dark backgrounds.
export const drawGridLines = (
  ctx: CanvasRenderingContext2D,
  grid: GridInfo,
  strokeStyle = "#888888",
  lineWidth = 1,
) => {
  const { cellSize, rows, cols, canvasWidth, canvasHeight } = grid

  ctx.strokeStyle = strokeStyle
  ctx.lineWidth = lineWidth

  // Vertical lines at every column boundary
  for (let i = 0; i <= cols; i++) {
    const x = i * cellSize
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvasHeight)
    ctx.stroke()
  }

  // Horizontal lines at every row boundary
  for (let i = 0; i <= rows; i++) {
    const y = i * cellSize
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(canvasWidth, y)
    ctx.stroke()
  }
}

// Fill a single cell
export const drawCell = (
  ctx: CanvasRenderingContext2D,
  grid: GridInfo,
  row: number,
  col: number,
  fillStyle = "red",
) => {
  ctx.fillStyle = fillStyle
  ctx.fillRect(col * grid.cellSize, row * grid.cellSize, grid.cellSize, grid.cellSize)
}
