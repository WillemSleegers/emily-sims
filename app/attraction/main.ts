import { X } from "lucide"

import {
  Circle,
  createCircle,
  drawCircle,
  handleAttraction,
  handleCircleEdgeCollisions,
  updateCirclePosition,
} from "@/lib/sims/circle"
import { createVector, createVectorFromAngle } from "@/lib/utils-vector"
import { randomNumber } from "@/lib/random/random"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconButton } from "@/components/controls"

const CIRCLE_SPEED = 50
const CIRCLE_COLOR = "#00a63e"

const circles: Circle[] = []

const { canvas, addControls } = createSimLayout({
  title: "Attraction",
  fullscreen: true,
  showFPS: true,
})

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

createAnimatedCanvas(canvas, { update, draw })

const clear = () => {
  circles.length = 0
}

addControls(createIconButton(X, "Clear", clear))

// Click to add a circle heading in a random direction
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  const position = createVector(event.offsetX, event.offsetY)
  const velocity = createVectorFromAngle(randomNumber(0, 360), CIRCLE_SPEED)
  circles.push(createCircle(position, velocity, CIRCLE_COLOR))
})
