import { createVector, Vector2D } from "@/lib/utils-vector"
import {
  createBoundary,
  createQuadtree,
  drawPoints,
  drawQuadtree,
  insertPoint,
} from "@/lib/quadtree"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"

const CAPACITY = 1

// The points are the sim's state. The quadtree is built from them on demand.
const points: Vector2D[] = []

const { canvas } = createSimLayout({ title: "Quadtree Test", fullscreen: true, showFPS: true })

// Build a quadtree covering the whole canvas and insert every point. A
// boundary is a center point plus half its width and height. Rebuilding
// from scratch means the quads always match the current canvas size; points
// outside it are skipped, and reappear if the canvas grows again.
const buildQuadtree = (size: CanvasSize) => {
  const boundary = createBoundary(
    size.width / 2,
    size.height / 2,
    size.width / 2,
    size.height / 2,
  )
  const quadtree = createQuadtree(boundary, CAPACITY)
  points.forEach((point) => insertPoint(quadtree, point))
  return quadtree
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  const quadtree = buildQuadtree(size)
  drawQuadtree(ctx, quadtree)
  drawPoints(ctx, quadtree)
}

// Nothing moves, so there's no update step: the quadtree just redraws each
// frame from the current points
createAnimatedCanvas(canvas, { draw })

// Click to add a point
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  points.push(createVector(event.offsetX, event.offsetY))
})
