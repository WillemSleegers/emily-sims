import { RotateCcw } from "lucide"

import {
  Food,
  Forager,
  consumeFood,
  createFood,
  createForager,
  drawFood,
  drawForager,
  handleForagerEdges,
  spawnRandomFood,
  updateForagerHeading,
  updateForagerPosition,
} from "@/lib/sims/forager"
import { createVector } from "@/lib/utils-vector"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconButton } from "@/components/controls"

// Average seconds between food spawns. Used with deltaTime to convert
// "food per second" into a per-frame probability.
const FOOD_SPAWN_RATE = 0.25
const MAX_FOOD = 10

const foragers: Forager[] = []
const foods: Food[] = []

const { canvas, addControls } = createSimLayout({
  title: "Forage",
  fullscreen: true,
  showFPS: true,
})

// Seed the world: one forager in the middle and a handful of food items
// scattered around
const setup = (size: CanvasSize) => {
  foragers.push(createForager(createVector(size.width / 2, size.height / 2)))
  for (let i = 0; i < 3; i++) {
    foods.push(spawnRandomFood(size.width, size.height))
  }
}

const update = (deltaTime: number, size: CanvasSize) => {
  // Convert from milliseconds to seconds so all speeds and rates are
  // expressed in human-friendly units.
  const dt = deltaTime / 1000

  // Probabilistic food spawn: over many frames, this averages out to
  // FOOD_SPAWN_RATE spawns per second.
  if (foods.length < MAX_FOOD && Math.random() < FOOD_SPAWN_RATE * dt) {
    foods.push(spawnRandomFood(size.width, size.height))
  }

  foragers.forEach((forager) => {
    updateForagerHeading(forager, foods, dt)
    updateForagerPosition(forager, dt)
    handleForagerEdges(forager, size.width, size.height)
    consumeFood(forager, foods)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  foods.forEach((food) => drawFood(ctx, food))
  foragers.forEach((forager) => drawForager(ctx, forager))
}

const { size } = createAnimatedCanvas(canvas, { setup, update, draw })

// Empty the world and seed it again
const reset = () => {
  foragers.length = 0
  foods.length = 0
  setup(size)
}

addControls(createIconButton(RotateCcw, "Reset", reset))

// Left click adds a forager, right click drops a food item
canvas.addEventListener("pointerdown", (event) => {
  const position = createVector(event.offsetX, event.offsetY)
  if (event.button === 2) {
    foods.push(createFood(position))
  } else if (event.button === 0) {
    foragers.push(createForager(position))
  }
})

// Stop right click from opening the browser's context menu
canvas.addEventListener("contextmenu", (event) => event.preventDefault())
