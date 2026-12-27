import { RotateCcw } from "lucide"

import { randomNumber } from "@/lib/random/random"
import {
  Boid,
  createBoid,
  drawBoid,
  handleBoidEdgeCollisions,
  updateBoid,
} from "@/lib/sims/boid"
import { createVector, createVectorFromAngle, Vector2D } from "@/lib/utils-vector"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconButton } from "@/components/controls"

const SPEED = 125 // px/s

const boids: Boid[] = []

const { canvas, addControls } = createSimLayout({
  title: "Boid",
  fullscreen: true,
  showFPS: true,
})

// Add a boid heading in a random direction
const addBoid = (position: Vector2D) => {
  const velocity = createVectorFromAngle(randomNumber(0, 360), SPEED)
  boids.push(createBoid(position, velocity))
}

// Start with one boid somewhere on the canvas
const setup = (size: CanvasSize) => {
  addBoid(createVector(randomNumber(0, size.width), randomNumber(0, size.height)))
}

const update = (deltaTime: number, size: CanvasSize) => {
  boids.forEach((boid) => {
    updateBoid(boid, deltaTime)
    handleBoidEdgeCollisions(boid, size.width, size.height)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  boids.forEach((boid) => drawBoid(ctx, boid))
}

const { size } = createAnimatedCanvas(canvas, { setup, update, draw })

// Remove every boid and start over with a single one
const reset = () => {
  boids.length = 0
  setup(size)
}

addControls(createIconButton(RotateCcw, "Reset", reset))

// Click anywhere to add another
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  addBoid(createVector(event.offsetX, event.offsetY))
})
