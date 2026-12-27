import { X } from "lucide"

import {
  SandGrid,
  addSandParticle,
  createSandGrid,
  drawSandGrid,
  resizeSandGrid,
  updateSandGrid,
} from "@/lib/sims/sand"
import { createAnimatedGridCanvas, getCellFromEvent, GridInfo } from "@/lib/grid-canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createColorPicker, createIconButton } from "@/components/controls"

const CELL_SIZE = 8
const FPS = 30

let color = "#e6c068"
let sand: SandGrid = []
// The cell sand pours into while the pointer is held down, otherwise null
let pourCell: { row: number; col: number } | null = null

const { canvas, addControls } = createSimLayout({
  title: "Sand",
  fullscreen: true,
  showFPS: true,
  cellSize: CELL_SIZE,
})

// Start with an empty grid
const setup = ({ rows, cols }: GridInfo) => {
  sand = createSandGrid(rows, cols)
}

// Fit the sand to the grid whenever its size changes. Existing particles
// stay in place (anchored top-left); new space is empty.
const resize = ({ rows, cols }: GridInfo) => {
  sand = resizeSandGrid(sand, rows, cols)
}

const update = () => {
  if (pourCell) addSandParticle(sand, pourCell.row, pourCell.col, color)

  sand = updateSandGrid(sand)
}

const draw = (ctx: CanvasRenderingContext2D, gridInfo: GridInfo) => {
  drawSandGrid(ctx, sand, gridInfo.cellSize)
}

const { grid, redraw } = createAnimatedGridCanvas(canvas, {
  cellSize: CELL_SIZE,
  fps: FPS,
  setup,
  resize,
  update,
  draw,
})

const clear = () => {
  setup(grid)
  redraw()
}

addControls(
  createColorPicker(color, (newColor) => (color = newColor)),
  createIconButton(X, "Clear", clear),
)

// Pointer events handle mouse and touch in one path. Pointer capture keeps
// move/up events coming even if the pointer leaves the canvas while held.
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  canvas.setPointerCapture(event.pointerId)
  pourCell = getCellFromEvent(grid, event)
})

canvas.addEventListener("pointermove", (event) => {
  if (!pourCell) return
  pourCell = getCellFromEvent(grid, event)
})

const stopPouring = () => (pourCell = null)
canvas.addEventListener("pointerup", stopPouring)
canvas.addEventListener("pointercancel", stopPouring)
