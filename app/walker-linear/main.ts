import {
  Cherry,
  Droplets,
  Flame,
  Flower2,
  Leaf,
  Rabbit,
  Turtle,
  X,
  Zap,
  type IconNode,
} from "lucide"

import {
  Walker,
  createWalker,
  drawWalker,
  move,
  updateWalkerMovement,
} from "@/lib/sims/walkers/walker-linear"
import { createVector } from "@/lib/utils-vector"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconButton, createToggleGroup } from "@/components/controls"

// Speed presets
const SPEEDS = {
  slow: { pxPerSecond: 25, icon: Turtle, label: "Slow" },
  medium: { pxPerSecond: 50, icon: Rabbit, label: "Medium" },
  fast: { pxPerSecond: 100, icon: Zap, label: "Fast" },
}
type Speed = keyof typeof SPEEDS

// Each hue range picks a 60° analogous slice of the color wheel
const HUE_RANGES = {
  blueGreen: { base: 180, icon: Droplets, label: "Blue-Green Ocean" },
  redOrange: { base: 0, icon: Flame, label: "Red-Orange Fire" },
  purplePink: { base: 300, icon: Flower2, label: "Purple-Pink Flowers" },
  yellowGreen: { base: 60, icon: Leaf, label: "Yellow-Green Nature" },
  orangeRed: { base: 330, icon: Cherry, label: "Orange-Red Sunset" },
}
type HueRange = keyof typeof HUE_RANGES

const randomHueIn = (range: HueRange) =>
  Math.floor(Math.random() * 60) + HUE_RANGES[range].base

const walkers: Walker[] = []
let speed: Speed = "medium"
let hueRange: HueRange = "blueGreen"

// Turn a preset table like SPEEDS into toggle group options
const toOptions = <T extends string>(presets: Record<T, { icon: IconNode; label: string }>) =>
  (Object.keys(presets) as T[]).map((value) => ({ ...presets[value], value }))

const { canvas, addControls } = createSimLayout({
  title: "Walker (linear)",
  fullscreen: true,
  showFPS: true,
})

const update = (deltaTime: number, size: CanvasSize) => {
  walkers.forEach((walker) => {
    updateWalkerMovement(walker, size.width, size.height)
    move(walker, deltaTime)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  walkers.forEach((walker) => drawWalker(ctx, walker))
}

createAnimatedCanvas(canvas, { update, draw })

const clear = () => {
  walkers.length = 0
}

addControls(
  createToggleGroup(toOptions(SPEEDS), speed, (value) => (speed = value)),
  createToggleGroup(toOptions(HUE_RANGES), hueRange, (value) => (hueRange = value)),
  createIconButton(X, "Clear", clear),
)

// Click to add a walker with the selected speed and a hue from the selected range
canvas.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return
  const position = createVector(event.offsetX, event.offsetY)
  walkers.push(createWalker(position, SPEEDS[speed].pxPerSecond, 5, 40, true, randomHueIn(hueRange)))
})
