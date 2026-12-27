import { RotateCcw } from "lucide"

import {
  Circle,
  createCircle,
  drawCircle,
  handleAttraction,
  handleCircleEdgeCollisions,
  updateCirclePosition,
} from "@/lib/sims/circle"
import { createVector, createVectorFromAngle, Vector2D } from "@/lib/utils-vector"
import { randomNumber } from "@/lib/random/random"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconButton } from "@/components/controls"

const CIRCLE_SPEED = 50
const CIRCLE_COLOR = "#00a63e"
const INITIAL_CIRCLES = 3

const circles: Circle[] = []

const { canvas, addControls } = createSimLayout({
  title: "Attraction",
  fullscreen: true,
  showFPS: true,
})

// Add a circle heading in a random direction
const addCircle = (position: Vector2D) => {
  const velocity = createVectorFromAngle(randomNumber(0, 360), CIRCLE_SPEED)
  circles.push(createCircle(position, velocity, CIRCLE_COLOR))
}

// Start with a few circles in random places, so there's something to attract
const setup = (size: CanvasSize) => {
  for (let i = 0; i < INITIAL_CIRCLES; i++) {
    addCircle(createVector(randomNumber(0, size.width), randomNumber(0, size.height)))
  }
}

// Pull the circles towards each other and have them bounce off the edges
const update = (deltaTime: number, size: CanvasSize) => {
  circles.forEach((circle) => {
    handleAttraction(circle, circles)
    updateCirclePosition(circle, deltaTime)
    handleCircleEdgeCollisions(circle, size.width, size.height)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  circles.forEach((circle) => drawCircle(ctx, circle))
}

const { size } = createAnimatedCanvas(canvas, { setup, update, draw })

// Remove every circle and start over with a few new ones
const reset = () => {
  circles.length = 0
  setup(size)
}

addControls(createIconButton(RotateCcw, "Reset", reset))

// Click anywhere to add another
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  addCircle(createVector(event.offsetX, event.offsetY))
})
