import * as React from "react"
import { cn } from "cn"

const gridSelector = "[data-textarea-grid]"
const knownSizes = new WeakMap<HTMLTextAreaElement, string>()
const inlineSize = ({ style }: HTMLTextAreaElement) => `${style.width}/${style.height}`

function syncSize(source: HTMLTextAreaElement, grid: HTMLElement) {
  const cells = Array.from(grid.children).filter(cell => cell.getClientRects().length)
  const index = cells.findIndex(cell => cell.contains(source))
  const cell = cells[index]
  if (!cell) return

  const top = cell.getBoundingClientRect().top
  const fields = [source]
  for (const step of [-1, 1]) {
    for (let i = index + step; i >= 0 && i < cells.length; i += step) {
      const neighbor = cells[i]
      if (Math.abs(neighbor.getBoundingClientRect().top - top) > 1) break
      const inputs = neighbor.querySelectorAll<HTMLTextAreaElement>('textarea[data-slot="textarea"]')
      if (inputs.length !== 1 || inputs[0].closest(gridSelector) !== grid) break
      fields.push(inputs[0])
    }
  }
  if (fields.length < 2) return

  const width = Math.min(source.offsetWidth, ...fields.map(input => input.parentElement?.clientWidth ?? input.offsetWidth))
  const height = source.offsetHeight
  for (const input of fields) {
    if (input === source && source.offsetWidth === width) continue
    input.style.width = `${width}px`
    input.style.height = `${height}px`
    knownSizes.set(input, inlineSize(input))
  }
}

function Textarea({ className, ref, ...props }: React.ComponentProps<"textarea">) {
  const input = React.useRef<HTMLTextAreaElement>(null)
  React.useImperativeHandle(ref, () => input.current!, [])
  React.useEffect(() => {
    const source = input.current
    const grid = source?.closest<HTMLElement>(gridSelector)
    if (!source || !grid) return

    knownSizes.set(source, inlineSize(source))
    const observer = new MutationObserver(() => {
      const size = inlineSize(source)
      if (knownSizes.get(source) === size) return
      knownSizes.set(source, size)
      // The browser writes inline dimensions when the native resize handle is dragged.
      syncSize(source, grid)
    })
    observer.observe(source, { attributes: true, attributeFilter: ["style"] })
    return () => observer.disconnect()
  }, [])

  return (
    <textarea
      ref={input}
      data-slot="textarea"
      className={cn(
        "fu:flex fu:field-sizing-content fu:min-h-16 fu:w-full fu:rounded-lg fu:border fu:border-input fu:bg-card fu:px-2.5 fu:py-2 fu:text-base fu:transition-colors fu:outline-none fu:placeholder:text-muted-foreground fu:focus-visible:border-ring fu:focus-visible:ring-3 fu:focus-visible:ring-ring/50 fu:disabled:cursor-not-allowed fu:disabled:bg-input/50 fu:disabled:opacity-50 fu:aria-invalid:border-destructive fu:aria-invalid:ring-3 fu:aria-invalid:ring-destructive/20 fu:md:text-sm fu:dark:bg-input/30 fu:dark:disabled:bg-input/80 fu:dark:aria-invalid:border-destructive/50 fu:dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
