import { createElement, Pause, Play, RotateCcw } from "lucide"

import {
  LifeGrid,
  createLifeGrid,
  drawLifeGrid,
  randomFillLife,
  resizeLifeGrid,
  stepLife,
} from "@/lib/sims/life"
import { createAnimatedGridCanvas, getCellFromEvent, GridInfo } from "@/lib/grid-canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconButton } from "@/components/controls"

const CELL_SIZE = 12
const FPS = 10

let cells: LifeGrid = []
let isPlaying = false

// Drag-painting state: while the pointer is down, paintMode holds the value
// to write to every cell the pointer enters (set on press, based on the
// initial cell's state). null means not dragging.
let paintMode: boolean | null = null

// The buttons' click handlers are arrow functions so they can call
// setPlaying and reset, which are defined further down once the grid exists
const playButton = createIconButton(Play, "Play", () => setPlaying(!isPlaying))
const resetButton = createIconButton(RotateCcw, "Reset", () => reset())

const canvas = createSimLayout({
  title: "Game of Life",
  fullscreen: true,
  showFPS: true,
  borderless: true,
  controls: [playButton, resetButton],
})

// Fit the board to the grid whenever its size changes. The first time,
// start with a random pattern; after that, keep the existing pattern (e.g.
// when entering fullscreen), with new space on the right and bottom dead.
const fitToGrid = ({ rows, cols }: GridInfo) => {
  if (cells.length === 0) {
    cells = createLifeGrid(rows, cols)
    randomFillLife(cells)
  } else {
    cells = resizeLifeGrid(cells, rows, cols)
  }
}

const update = () => {
  if (isPlaying) cells = stepLife(cells)
}

const draw = (ctx: CanvasRenderingContext2D, gridInfo: GridInfo) => {
  drawLifeGrid(ctx, cells, gridInfo.cellSize)
}

const { grid, redraw } = createAnimatedGridCanvas(canvas, CELL_SIZE, update, draw, {
  fps: FPS,
  onResize: fitToGrid,
})

// The play button's icon and label show what clicking it will do. Every
// change to isPlaying goes through here so the button always matches.
const setPlaying = (playing: boolean) => {
  isPlaying = playing
  const label = playing ? "Pause" : "Play"
  playButton.ariaLabel = label
  playButton.title = label
  playButton.replaceChildren(createElement(playing ? Pause : Play))
}

const reset = () => {
  cells = createLifeGrid(grid.rows, grid.cols)
  randomFillLife(cells)
  redraw()
}

// Press a cell to flip it, then drag to paint more cells the same way.
// Pausing on press stops painted cells from being killed by the next step.
canvas.addEventListener("pointerdown", (event) => {
  const { row, col } = getCellFromEvent(grid, event)
  const cell = cells[row]?.[col]
  if (cell === undefined) return

  // If the pressed cell was dead, paint alive; if alive, paint dead
  paintMode = !cell
  cells[row][col] = paintMode
  setPlaying(false)
  // Keep receiving move/up events even if the pointer leaves the canvas
  canvas.setPointerCapture(event.pointerId)
  redraw()
})

canvas.addEventListener("pointermove", (event) => {
  if (paintMode === null) return
  const { row, col } = getCellFromEvent(grid, event)
  const cell = cells[row]?.[col]
  if (cell === undefined || cell === paintMode) return
  cells[row][col] = paintMode
  redraw()
})

const stopPainting = () => (paintMode = null)
canvas.addEventListener("pointerup", stopPainting)
canvas.addEventListener("pointercancel", stopPainting)
