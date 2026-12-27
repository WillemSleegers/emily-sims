import {
  ArrowLeft,
  createElement,
  Maximize,
  Minimize,
  Moon,
  Sun,
  type IconNode,
} from "lucide"

import { createFPSCounter } from "@/components/fps-counter"

type SimLayoutOptions = {
  title: string
  fullscreen?: boolean
  showFPS?: boolean
  // For grid sims: the same cell size the grid uses, in pixels. Snaps the
  // border to a whole number of cells so it fits tightly around the canvas.
  cellSize?: number
}

// A lucide icon as SVG markup, for use inside HTML template strings
const icon = (node: IconNode, className = "") =>
  createElement(node, { class: className }).outerHTML

// Switch between light and dark, and remember the choice for next time.
// public/theme.js reads it back before the page first paints.
const toggleTheme = () => {
  const isDark = document.documentElement.classList.toggle("dark")
  localStorage.setItem("theme", isDark ? "dark" : "light")
}

const TRANSITION_MS = 300

// The rectangle a box occupies inside its border, in viewport coordinates.
// The border's inner edge curves less than its outer edge: its radius is
// smaller by the border's thickness.
const innerRect = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect()
  const outerRadius = parseFloat(getComputedStyle(element).borderTopLeftRadius)
  return {
    x: rect.x + element.clientLeft,
    y: rect.y + element.clientTop,
    width: element.clientWidth,
    height: element.clientHeight,
    radius: outerRadius - element.clientLeft,
  }
}

/**
 * Keyframe that makes a full-viewport element look like it only covers
 * `rect`. clip-path trims the right and bottom so only a `rect`-sized piece
 * of its top-left corner shows (where the canvas origin is), rounded to
 * match `rect`'s corners; translate then moves that corner onto `rect`'s
 * top-left. Neither property affects layout, so animating them never resizes
 * the canvas.
 */
const shrunkTo = (rect: ReturnType<typeof innerRect>) => {
  const right = document.documentElement.clientWidth - rect.width
  const bottom = document.documentElement.clientHeight - rect.height
  return {
    clipPath: `inset(0px ${right}px ${bottom}px 0px round ${rect.radius}px)`,
    transform: `translate(${rect.x}px, ${rect.y}px)`,
  }
}

const fullViewport = {
  clipPath: "inset(0px 0px 0px 0px round 0px)",
  transform: "translate(0px, 0px)",
}

/**
 * Builds the page shared by every sim: a nav bar (back link, title, controls,
 * FPS, theme and fullscreen buttons) above a canvas that fills the remaining
 * space. Returns the canvas for the sim to draw on, and `addControls` for
 * putting the sim's own buttons in the nav bar once they're ready.
 *
 * The canvas sits in a bordered "slot". A grid canvas only covers whole
 * cells, so the slot rounds its own size down to whole cells too; otherwise
 * a strip of leftover space would show between the canvas and the border.
 *
 * The canvas is a square-cornered rectangle, so the slot hides whatever would
 * stick out over its rounded border (overflow-hidden). In fullscreen the box
 * is `fixed`, which the slot's overflow doesn't clip.
 *
 * Fullscreen resizes the canvas exactly once, then animates how much of it
 * is visible:
 * - The canvas lives in a box inside the slot. The slot always stays in the
 *   page layout, so it always shows where the box goes outside fullscreen.
 * - Entering: the box jumps to cover the viewport (data-expanded), so the
 *   canvas resizes once to its final size. An animation then starts it
 *   clipped to the slot's rectangle and opens it out to the full viewport.
 * - Exiting runs in reverse: animate down to the slot's rectangle first,
 *   then move the box back into the slot, which by then looks identical.
 * Because the canvas is never smaller than what's visible and stays
 * anchored at its top-left, the sim's content doesn't move during the
 * transition; the edges just open out to the right and down.
 */
export const createSimLayout = ({
  title,
  fullscreen = false,
  showFPS = false,
  cellSize = 1,
}: SimLayoutOptions) => {
  // The largest whole number of cells that fits the available space, after
  // leaving 2px for the border (1px on each side). With box-content, this is
  // the size inside the border.
  const slotSize = `round(down, 100% - 2px, ${cellSize}px)`

  document.body.innerHTML = `
    <div id="layout" class="group h-dvh flex flex-col p-4 gap-2">
      <nav class="flex items-center gap-4 justify-between flex-wrap transition-opacity duration-300 ease-in-out group-data-fullscreen:opacity-0">
        <div class="flex items-center gap-4">
          <a href="/" class="btn btn-ghost btn-icon" aria-label="All sims">${icon(ArrowLeft)}</a>
          <h1 class="font-semibold text-2xl whitespace-nowrap">${title}</h1>
        </div>

        <div id="controls" class="flex items-center gap-2 flex-wrap">
          <button id="theme-toggle" class="btn btn-ghost btn-icon" aria-label="Toggle theme">
            ${icon(Sun, "hidden dark:block")}
            ${icon(Moon, "block dark:hidden")}
          </button>
          ${fullscreen ? `<button id="fullscreen-enter" class="btn btn-ghost btn-icon" aria-label="Enter fullscreen">${icon(Maximize)}</button>` : ""}
        </div>
      </nav>

      <div class="min-h-0 grow">
        <div id="canvas-slot" class="box-content overflow-hidden rounded-md border border-foreground" style="width: ${slotSize}; height: ${slotSize}">
          <div id="canvas-box" class="size-full bg-background group-data-expanded:fixed group-data-expanded:inset-0 group-data-expanded:z-40">
            <canvas class="block touch-none select-none"></canvas>
          </div>
        </div>
      </div>

      ${fullscreen ? `<button id="fullscreen-exit" class="btn btn-ghost btn-icon fixed top-4 right-4 z-50 opacity-0 pointer-events-none transition-opacity duration-300 ease-in-out group-data-fullscreen:opacity-50 group-data-fullscreen:pointer-events-auto hover:opacity-100" aria-label="Exit fullscreen">${icon(Minimize)}</button>` : ""}
    </div>
  `

  const layout = document.getElementById("layout")!

  const themeToggle = document.getElementById("theme-toggle")!
  themeToggle.addEventListener("click", toggleTheme)

  // The nav ends with: sim controls, FPS counter, theme and fullscreen
  // buttons. Sim controls are inserted just before whichever of the FPS
  // counter or theme button comes first.
  const fpsCounter = showFPS ? createFPSCounter() : null
  if (fpsCounter) themeToggle.before(fpsCounter)
  const controlsEnd = fpsCounter ?? themeToggle
  const addControls = (...controls: HTMLElement[]) => controlsEnd.before(...controls)

  if (fullscreen) {
    const slot = document.getElementById("canvas-slot")!
    const box = document.getElementById("canvas-box")!
    let isFullscreen = false
    let isAnimating = false

    // Skip the animation for people who've asked their OS for less motion
    const duration = () =>
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : TRANSITION_MS

    const setFullscreen = async (on: boolean) => {
      // Ignore toggles that change nothing or arrive mid-transition
      if (on === isFullscreen || isAnimating) return
      isFullscreen = on
      isAnimating = true

      // data-fullscreen fades the nav and shows the exit button
      layout.toggleAttribute("data-fullscreen", on)
      const slotRect = innerRect(slot)

      if (on) {
        layout.toggleAttribute("data-expanded", true)
        await box.animate([shrunkTo(slotRect), fullViewport], {
          duration: duration(),
          easing: "ease-in-out",
        }).finished
      } else {
        // fill: "forwards" holds the shrunk look after the animation ends,
        // until the box is back in the slot and no longer needs it
        const animation = box.animate([fullViewport, shrunkTo(slotRect)], {
          duration: duration(),
          easing: "ease-in-out",
          fill: "forwards",
        })
        await animation.finished
        layout.toggleAttribute("data-expanded", false)
        animation.cancel()
      }

      isAnimating = false
    }

    document.getElementById("fullscreen-enter")!.addEventListener("click", () => setFullscreen(true))
    document.getElementById("fullscreen-exit")!.addEventListener("click", () => setFullscreen(false))
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setFullscreen(false)
    })
  }

  return { canvas: layout.querySelector("canvas")!, addControls }
}
