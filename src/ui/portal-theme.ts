import { useCallback, useRef } from "react"

/** Radix mounts under body. Keep the nearest kit's local overrides while a layer is open. */
export function usePortalTheme() {
  const trigger = useRef<HTMLElement | null>(null)
  const content = useRef<HTMLElement | null>(null)
  const triggerRef = useCallback((node: HTMLElement | null) => { trigger.current = node }, [])
  const portalRef = useCallback((node: HTMLElement | null) => {
    content.current = node
    const root = trigger.current?.closest<HTMLElement>(".ui-kit, .fusion-ui")
    if (!node || !root) return

    const sync = () => {
      const theme = root.closest<HTMLElement>(":is(html, .ui-kit, .fusion-ui)[data-ui-theme]")?.dataset.uiTheme
      if (theme) node.dataset.uiTheme = theme
      else delete node.dataset.uiTheme
      const styles = getComputedStyle(root)
      for (let i = 0; i < styles.length; i++) {
        const key = styles.item(i)
        if (key.startsWith("--ui-") || key.startsWith("--fusion-")) node.style.setProperty(key, styles.getPropertyValue(key))
      }
    }
    sync()
    const observer = new MutationObserver(sync)
    for (let el: HTMLElement | null = root; el; el = el.parentElement) {
      observer.observe(el, { attributeFilter: ["data-ui-theme", "style", "class"] })
    }
    return () => {
      observer.disconnect()
      content.current = null
    }
  }, [])

  return { triggerRef, portalRef, content }
}
