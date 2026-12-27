import {
  createAnimatedGridCanvas,
  drawCell,
  drawGridLines,
  getCellFromEvent,
  GridInfo,
} from "@/lib/grid-canvas"

import { createSimLayout } from "@/components/sim-layout"

const CELL_SIZE = 50
const FPS = 5

type Cell = {
  row: number
  col: number
}

const cells: Cell[] = []

const { canvas } = createSimLayout({
  title: "Grid Test",
  fullscreen: true,
  showFPS: true,
  cellSize: CELL_SIZE,
})

// Each tick, every cell falls one row until it reaches the bottom
const update = (_deltaTime: number, gridInfo: GridInfo) => {
  cells.forEach((cell) => {
    if (cell.row < gridInfo.rows - 1) cell.row += 1
  })
}

// Drop cells that no longer fit when the grid shrinks
const resize = ({ rows, cols }: GridInfo) => {
  const fitting = cells.filter((cell) => cell.row < rows && cell.col < cols)
  cells.splice(0, cells.length, ...fitting)
}

const draw = (ctx: CanvasRenderingContext2D, gridInfo: GridInfo) => {
  ctx.clearRect(0, 0, gridInfo.canvasWidth, gridInfo.canvasHeight)
  drawGridLines(ctx, gridInfo)
  cells.forEach((cell) => drawCell(ctx, gridInfo, cell.row, cell.col))
}

const { grid, redraw } = createAnimatedGridCanvas(canvas, {
  cellSize: CELL_SIZE,
  fps: FPS,
  resize,
  update,
  draw,
})

// Click to drop a cell into the clicked square
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  cells.push(getCellFromEvent(grid, event))
  redraw()
})
