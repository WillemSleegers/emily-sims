import { RotateCcw } from "lucide"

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
import { createColorPicker, createIconButton } from "@/components/controls"

// Gravity in px/s²: Earth's 9.8 m/s², at a scale of 60 pixels per meter
const GRAVITY = createVector(0, 9.8 * 60)
const INITIAL_DROPS = 80
// Drops per second while the pointer is held down
const POUR_RATE = 60

let color = "#457b9d"
const raindrops: Raindrop[] = []
// Where extra drops pour from while the pointer is held down, otherwise null
let pourPosition: Vector2D | null = null
// How many drops are due to be poured. Builds up in fractions, because a
// frame can last less than the time between two drops.
let dropsDue = 0

const { canvas, addControls } = createSimLayout({ title: "Rain", fullscreen: true, showFPS: true })

// Seed an initial population so it's raining as soon as the page loads.
// Drops wrap from the bottom back to the top, so the rain never stops.
const setup = (size: CanvasSize) => {
  for (let i = 0; i < INITIAL_DROPS; i++) {
    const position = createVector(randomNumber(0, size.width), randomNumber(0, size.height))
    raindrops.push(createRaindrop(position, createVector(0, 0), color))
  }
}

const update = (deltaTime: number, size: CanvasSize) => {
  // Spawn extra drops at the pointer while held. Each drop gets its own copy
  // of the position, because drops modify theirs in place.
  if (pourPosition) {
    dropsDue += POUR_RATE * (deltaTime / 1000)
    while (dropsDue >= 1) {
      raindrops.push(createRaindrop({ ...pourPosition }, createVector(0, 0), color))
      dropsDue -= 1
    }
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

const { size } = createAnimatedCanvas(canvas, { setup, update, draw })

// Go back to the initial amount of rain, in the currently selected color
const reset = () => {
  raindrops.length = 0
  setup(size)
}

addControls(
  createColorPicker(color, (newColor) => (color = newColor)),
  createIconButton(RotateCcw, "Reset", reset),
)

// Pointer events handle mouse and touch in one path. Pointer capture keeps
// move/up events coming even if the pointer leaves the canvas while held.
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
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
