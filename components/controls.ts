import { createElement, type IconNode } from "lucide"

/**
 * A square button showing only an icon. The label is read by screen readers
 * and shown as a tooltip on hover.
 */
export const createIconButton = (
  icon: IconNode,
  label: string,
  onClick: () => void,
) => {
  const button = document.createElement("button")
  button.className = "btn btn-ghost btn-icon"
  button.ariaLabel = label
  button.title = label
  button.append(createElement(icon))
  button.addEventListener("click", onClick)
  return button
}

/**
 * An icon button that switches between pressed and unpressed on each click,
 * reporting the new state to `onChange`.
 */
export const createIconToggle = (
  icon: IconNode,
  label: string,
  pressed: boolean,
  onChange: (pressed: boolean) => void,
) => {
  const button = createIconButton(icon, label, () => {
    const isPressed = button.ariaPressed !== "true"
    button.ariaPressed = String(isPressed)
    onChange(isPressed)
  })
  button.classList.replace("btn-ghost", "btn-outline")
  button.ariaPressed = String(pressed)
  return button
}

type ToggleGroupOption<T extends string> = {
  value: T
  icon: IconNode
  label: string
}

/**
 * A row of joined icon buttons where exactly one is selected at a time,
 * like radio buttons. Reports the newly selected value to `onChange`.
 */
export const createToggleGroup = <T extends string>(
  options: ToggleGroupOption<T>[],
  selected: T,
  onChange: (value: T) => void,
) => {
  const group = document.createElement("div")
  group.className = "btn-group"

  const buttons = options.map(({ value, icon, label }) => {
    const button = createIconButton(icon, label, () => {
      // Unpress every button, then press the clicked one
      buttons.forEach((other) => (other.ariaPressed = "false"))
      button.ariaPressed = "true"
      onChange(value)
    })
    button.classList.replace("btn-ghost", "btn-outline")
    button.ariaPressed = String(value === selected)
    return button
  })

  group.append(...buttons)
  return group
}

const SWATCHES = [
  // Sand and earth tones
  "#e6c068", "#d4a373", "#b08968", "#7f5539", "#3d2817",
  // Reds and oranges
  "#f4a261", "#e76f51", "#e63946", "#c1121f", "#6a040f",
  // Greens
  "#b5e48c", "#76c893", "#52796f", "#2d6a4f", "#1b4332",
  // Blues and cools
  "#a8dadc", "#2a9d8f", "#457b9d", "#1d3557", "#03045e",
  // Purples, pinks, neutrals
  "#cdb4db", "#b5179e", "#ffafcc", "#f5f5f5", "#1a1a1a",
]

/**
 * A button showing the current color that opens a palette of swatches.
 *
 * The palette uses the browser's built-in popover API: the browser shows it
 * above everything else and closes it on outside clicks or Escape. The only
 * thing left to script is placing it below the button.
 */
export const createColorPicker = (
  value: string,
  onChange: (color: string) => void,
) => {
  const trigger = document.createElement("button")
  trigger.className =
    "size-9 rounded-md border border-input shadow-xs outline-none transition-shadow hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring/50"
  trigger.ariaLabel = "Pick a color"
  trigger.style.backgroundColor = value

  const palette = document.createElement("div")
  palette.popover = "auto"
  // open:grid rather than grid: a plain display class would override the
  // browser's display: none for closed popovers, leaving it always visible
  palette.className =
    "inset-auto m-0 open:grid grid-cols-5 gap-1.5 rounded-md border bg-popover p-2 text-popover-foreground shadow-md"
  trigger.popoverTargetElement = palette

  const swatches = SWATCHES.map((color) => {
    const swatch = document.createElement("button")
    swatch.className =
      "size-7 rounded outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-popover"
    swatch.ariaLabel = color
    swatch.ariaPressed = String(color === value)
    swatch.style.backgroundColor = color
    swatch.addEventListener("click", () => {
      swatches.forEach((other) => (other.ariaPressed = "false"))
      swatch.ariaPressed = "true"
      trigger.style.backgroundColor = color
      onChange(color)
    })
    return swatch
  })
  palette.append(...swatches)

  // Just before opening, pin the palette's top-right corner 4px below the
  // trigger's bottom-right corner. Popovers use fixed positioning, so these
  // are viewport coordinates.
  palette.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "open") return
    const rect = trigger.getBoundingClientRect()
    palette.style.top = `${rect.bottom + 4}px`
    palette.style.right = `${document.documentElement.clientWidth - rect.right}px`
  })

  // flex, so the wrapper is exactly as tall as the button (a plain block
  // would add line-height space below it and make the nav taller)
  const wrapper = document.createElement("div")
  wrapper.className = "flex"
  wrapper.append(trigger, palette)
  return wrapper
}
