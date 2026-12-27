import { Eye } from "lucide"

import {
  applyForce,
  Boid,
  calculateAlignment,
  calculateCoherence,
  calculateSeparation,
  createBoid,
  drawBoid,
  drawBoidPerception,
  handleBoidEdgeCollisions,
  updateBoid,
} from "@/lib/sims/boid"
import { createVector, createVectorFromAngle } from "@/lib/utils-vector"
import { randomNumber } from "@/lib/random/random"
import { CanvasSize, createAnimatedCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"
import { createIconToggle } from "@/components/controls"

const BOIDS = 50
// Speed in px/s. Min speed prevents boids from ever fully stopping (which
// would let opposing forces flip them 180° in place because their direction
// becomes meaningless near zero).
const MAX_SPEED = 100
const MIN_SPEED = 50
// Force magnitudes in px/s²: how much each rule can change velocity per
// second. Even the strongest needs a third of a second to add up to
// MAX_SPEED, so momentum dominates and direction changes are gradual.
// Separation is strongest so boids reliably avoid collisions; coherence is
// the gentlest so the flock drifts together rather than snapping inward.
const ALIGNMENT_FORCE = 150
const COHERENCE_FORCE = 90
const SEPARATION_FORCE = 300
const SEPARATION_RADIUS = 30

// Sim state is plain module-level variables: this script runs once per
// page load, and the loop reads whatever the current values are each frame.
const flock: Boid[] = []
let showPerception = false

const { canvas, addControls } = createSimLayout({
  title: "Flock",
  fullscreen: true,
  showFPS: true,
})

// Scatter the flock across the canvas, heading in random directions
const setup = (size: CanvasSize) => {
  for (let i = 0; i < BOIDS; i++) {
    const position = createVector(
      randomNumber(0, size.width),
      randomNumber(0, size.height),
    )
    const velocity = createVectorFromAngle(randomNumber(0, 360), MAX_SPEED)
    flock.push(createBoid(position, velocity))
  }
}

const update = (deltaTime: number, size: CanvasSize) => {
  const flockCopy = [...flock]
  flock.forEach((boid) => {
    const alignment = calculateAlignment(boid, flockCopy, deltaTime, ALIGNMENT_FORCE)
    const cohesion = calculateCoherence(boid, flockCopy, COHERENCE_FORCE)
    const separation = calculateSeparation(
      boid,
      flockCopy,
      SEPARATION_RADIUS,
      SEPARATION_FORCE,
    )

    applyForce(boid, separation)
    applyForce(boid, alignment)
    applyForce(boid, cohesion)

    handleBoidEdgeCollisions(boid, size.width, size.height)

    // Min speed prevents dead stops; max speed prevents runaway acceleration.
    updateBoid(boid, deltaTime, MIN_SPEED, MAX_SPEED)
  })
}

const draw = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.clearRect(0, 0, size.width, size.height)
  flock.forEach((boid) => {
    if (showPerception) drawBoidPerception(ctx, boid)
    drawBoid(ctx, boid)
  })
}

createAnimatedCanvas(canvas, { setup, update, draw })

addControls(
  createIconToggle(Eye, "Show perception radius", showPerception, (pressed) => {
    showPerception = pressed
  }),
)
