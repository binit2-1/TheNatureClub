import { useEffect, useLayoutEffect, useRef, type FocusEvent, type PointerEvent } from "react"

// How long the pointer can be off the links (crossing the logo, say) before the line goes back.
const RETURN_DELAY = 150

/** Puts the 1px-wide line under a link's text, or hides it when there is no link to mark. */
function place(nav: HTMLElement, line: HTMLElement, link: Element | null, animate = true) {
  if (!animate) delete line.dataset.ready
  line.style.opacity = link ? "1" : "0"
  if (link) {
    const { paddingLeft, paddingRight } = getComputedStyle(link)
    const box = link.getBoundingClientRect()
    const left = box.left - nav.getBoundingClientRect().left + parseFloat(paddingLeft)
    const width = box.width - parseFloat(paddingLeft) - parseFloat(paddingRight)
    line.style.transform = `translateX(${left}px) scaleX(${width})`
  }
  if (!animate) {
    // Commit the position before transitions come back on, so the line doesn't slide in from 0.
    line.getBoundingClientRect()
    line.dataset.ready = ""
  }
}

/**
 * One underline shared by all the nav links. It rests under the current page's link, slides to
 * the link being hovered or focused, and slides back afterwards.
 */
export function useNavLine(pathname: string) {
  const navRef = useRef<HTMLElement>(null)
  const lineRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const moveTo = (link: Element | null, animate?: boolean) => {
    clearTimeout(timer.current)
    if (navRef.current && lineRef.current) place(navRef.current, lineRef.current, link, animate)
  }
  const current = () => navRef.current?.querySelector("[aria-current=page]") ?? null
  const goBack = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => moveTo(current()), RETURN_DELAY)
  }

  useLayoutEffect(() => {
    const nav = navRef.current
    const line = lineRef.current
    if (!nav || !line) return
    clearTimeout(timer.current)
    // Slides on a page change; the very first time it simply appears in place.
    place(nav, line, nav.querySelector("[aria-current=page]"), "ready" in line.dataset)
  }, [pathname])

  // The links change size with the window and once the web font loads.
  useEffect(() => {
    const nav = navRef.current
    const line = lineRef.current
    if (!nav || !line) return
    let width = nav.offsetWidth
    let first = true
    const observer = new ResizeObserver(() => {
      if (first && nav.offsetWidth === width) {
        first = false
        return
      }
      first = false
      width = nav.offsetWidth
      place(nav, line, nav.querySelector("[aria-current=page]"), false)
    })
    observer.observe(nav)
    for (const link of nav.querySelectorAll("a")) observer.observe(link)
    return () => {
      observer.disconnect()
      clearTimeout(timer.current)
    }
  }, [])

  return {
    navRef,
    lineRef,
    navHandlers: {
      onPointerOver: (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return
        const link = (e.target as Element).closest("a")
        if (link) moveTo(link)
        else goBack()
      },
      onPointerLeave: goBack,
      onFocus: (e: FocusEvent) => {
        if (e.target.matches("a:focus-visible")) moveTo(e.target)
      },
      onBlur: goBack,
    },
  }
}
