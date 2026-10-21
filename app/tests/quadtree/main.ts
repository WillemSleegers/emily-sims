import {
  Circle,
  handleCircleEdgeCollisions,
  updateCirclePosition,
} from "@/lib/sims/circle"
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

const circles: Circle[] = []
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

// Move the circles around and have them bounce off the edges
const update = (deltaTime: number, size: CanvasSize) => {
  circles.forEach((circle) => {
    updateCirclePosition(circle, deltaTime)
    handleCircleEdgeCollisions(circle, size.width, size.height)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  const quadtree = buildQuadtree(size)
  drawQuadtree(ctx, quadtree)
  drawPoints(ctx, quadtree)
}

createAnimatedCanvas(canvas, { update, draw })

// Click to add a point
canvas.addEventListener("click", (event) => {
  points.push(createVector(event.offsetX, event.offsetY))
})
