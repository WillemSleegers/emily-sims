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

const canvas = createSimLayout({ title: "Grid Test", fullscreen: true, showFPS: true })

// Each tick, every cell falls one row until it reaches the bottom
const update = (_deltaTime: number, gridInfo: GridInfo) => {
  cells.forEach((cell) => {
    if (cell.row < gridInfo.rows - 1) cell.row += 1
  })
}

const draw = (ctx: CanvasRenderingContext2D, gridInfo: GridInfo) => {
  ctx.clearRect(0, 0, gridInfo.canvasWidth, gridInfo.canvasHeight)
  drawGridLines(ctx, gridInfo)
  cells.forEach((cell) => drawCell(ctx, gridInfo, cell.row, cell.col))
}

const { grid, redraw } = createAnimatedGridCanvas(canvas, CELL_SIZE, update, draw, { fps: FPS })

// Click to drop a cell into the clicked square
canvas.addEventListener("mousedown", (event) => {
  cells.push(getCellFromEvent(grid, event))
  redraw()
})
