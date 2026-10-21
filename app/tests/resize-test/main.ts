import { CanvasSize, createResponsiveCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"

// Draw the canvas dimensions in the center, in mid gray so they're visible
// on both light and dark backgrounds
const drawDimensions = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.fillStyle = "#888888"
  ctx.font = "24px monospace"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"

  ctx.fillText(`${size.width} × ${size.height}`, size.width / 2, size.height / 2)
}

const { canvas } = createSimLayout({ title: "Resize Test", fullscreen: true })

// No animation loop: the canvas only redraws when it's resized
createResponsiveCanvas(canvas, { onResize: drawDimensions })
