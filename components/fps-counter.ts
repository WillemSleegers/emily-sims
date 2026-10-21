// How often the displayed number refreshes, in milliseconds
const UPDATE_INTERVAL = 500

// Light mode uses darker shades for contrast on white; dark mode uses bright neon
const fpsColor = (fps: number) => {
  if (fps >= 55) return "text-green-700 dark:text-green-400"
  if (fps >= 45) return "text-yellow-600 dark:text-yellow-300"
  if (fps >= 30) return "text-orange-600 dark:text-orange-400"
  return "text-red-600 dark:text-red-500"
}

/**
 * A live frames-per-second readout. It runs its own requestAnimationFrame
 * loop and counts how many frames fit in each interval, so it measures how
 * often the browser actually paints, independent of any sim.
 */
export const createFPSCounter = () => {
  const baseClass = "px-3 py-1 font-mono text-sm font-bold tabular-nums"

  const element = document.createElement("div")
  element.className = baseClass
  // Fixed-width number so the label doesn't shift as digits change
  element.innerHTML = `<span class="inline-block w-[2ch] text-right">0</span> FPS`
  const value = element.firstElementChild as HTMLSpanElement

  let frames = 0
  let intervalStart = performance.now()

  const countFrame = (timestamp: number) => {
    frames++

    const elapsed = timestamp - intervalStart
    if (elapsed >= UPDATE_INTERVAL) {
      const fps = Math.round((frames * 1000) / elapsed)
      value.textContent = String(fps)
      element.className = `${baseClass} ${fpsColor(fps)}`

      frames = 0
      intervalStart = timestamp
    }

    requestAnimationFrame(countFrame)
  }

  requestAnimationFrame(countFrame)

  return element
}
