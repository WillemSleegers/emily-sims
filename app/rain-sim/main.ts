import {
  createRaindrop,
  drawRaindrop,
  handleRaindropEdgeCollisions,
  Raindrop,
  updateRaindropPosition,
} from "@/lib/sims/rain"
import { addVectors, createVector, scaleVector, Vector2D } from "@/lib/utils-vector"
import { randomNumber } from "@/lib/random/random"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createColorPicker } from "@/components/controls"

const GRAVITY = createVector(0, 9.8)
const INITIAL_DROPS = 80

let color = "#457b9d"
const raindrops: Raindrop[] = []
// Where extra drops pour from while the pointer is held down, otherwise null
let pourPosition: Vector2D | null = null

const { canvas, addControls } = createSimLayout({ title: "Rain", fullscreen: true, showFPS: true })

// Seed an initial population so it's raining as soon as the page loads.
// Drops wrap from the bottom back to the top, so the rain never stops.
const setup = (size: CanvasSize) => {
  for (let i = 0; i < INITIAL_DROPS; i++) {
    const position = createVector(randomNumber(0, size.width), randomNumber(0, size.height))
    raindrops.push(createRaindrop(position, GRAVITY, color))
  }
}

const update = (deltaTime: number, size: CanvasSize) => {
  // Spawn an extra drop at the pointer each tick while held. Each drop gets
  // its own copy of the position, because drops modify theirs in place.
  if (pourPosition) {
    raindrops.push(createRaindrop({ ...pourPosition }, GRAVITY, color))
  }

  raindrops.forEach((raindrop) => {
    raindrop.acceleration = addVectors(raindrop.acceleration, GRAVITY)
    handleRaindropEdgeCollisions(raindrop, size.height)
    updateRaindropPosition(raindrop, deltaTime)
    // Reset acceleration each tick so forces don't accumulate forever
    raindrop.acceleration = scaleVector(raindrop.acceleration, 0)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  raindrops.forEach((raindrop) => drawRaindrop(ctx, raindrop))
}

createAnimatedCanvas(canvas, { setup, update, draw })

addControls(createColorPicker(color, (newColor) => (color = newColor)))

// Pointer events handle mouse and touch in one path. Pointer capture keeps
// move/up events coming even if the pointer leaves the canvas while held.
canvas.addEventListener("pointerdown", (event) => {
  canvas.setPointerCapture(event.pointerId)
  pourPosition = createVector(event.offsetX, event.offsetY)
})

canvas.addEventListener("pointermove", (event) => {
  if (!pourPosition) return
  pourPosition = createVector(event.offsetX, event.offsetY)
})

const stopPouring = () => (pourPosition = null)
canvas.addEventListener("pointerup", stopPouring)
canvas.addEventListener("pointercancel", stopPouring)
