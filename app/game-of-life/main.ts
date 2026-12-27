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

const { canvas, addControls } = createSimLayout({
  title: "Game of Life",
  fullscreen: true,
  showFPS: true,
  cellSize: CELL_SIZE,
})

// Fill the whole grid with a fresh random pattern
const randomize = ({ rows, cols }: GridInfo) => {
  cells = createLifeGrid(rows, cols)
  randomFillLife(cells)
}

// Keep the existing pattern when the grid changes size (e.g. entering
// fullscreen); new space on the right and bottom starts dead
const resize = ({ rows, cols }: GridInfo) => {
  cells = resizeLifeGrid(cells, rows, cols)
}

const update = () => {
  if (isPlaying) cells = stepLife(cells)
}

const draw = (ctx: CanvasRenderingContext2D, gridInfo: GridInfo) => {
  drawLifeGrid(ctx, cells, gridInfo.cellSize)
}

const { grid, redraw } = createAnimatedGridCanvas(canvas, {
  cellSize: CELL_SIZE,
  fps: FPS,
  setup: randomize,
  resize,
  update,
  draw,
})

// The play button's icon and label show what clicking it will do. Every
// change to isPlaying goes through setPlaying so the button always matches.
const playButton = createIconButton(Play, "Play", () => setPlaying(!isPlaying))

const setPlaying = (playing: boolean) => {
  isPlaying = playing
  const label = playing ? "Pause" : "Play"
  playButton.ariaLabel = label
  playButton.title = label
  playButton.replaceChildren(createElement(playing ? Pause : Play))
}

const reset = () => {
  randomize(grid)
  redraw()
}

addControls(playButton, createIconButton(RotateCcw, "Reset", reset))

// Press a cell to flip it, then drag to paint more cells the same way.
// Pausing on press stops painted cells from being killed by the next step.
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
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
