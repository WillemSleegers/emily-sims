import { CanvasSize, createResponsiveCanvas } from "@/lib/canvas"

import { createSimLayout } from "@/components/sim-layout"

// Draw the canvas dimensions in the center
const drawDimensions = (ctx: CanvasRenderingContext2D, size: CanvasSize) => {
  ctx.fillStyle = "#ffffff"
  ctx.font = "24px monospace"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"

  ctx.fillText(`${size.width} × ${size.height}`, size.width / 2, size.height / 2)
}

const { canvas } = createSimLayout({ title: "Resize Test", fullscreen: true })

// No animation loop: the canvas only redraws when it's resized
createResponsiveCanvas(canvas, { onResize: drawDimensions })
