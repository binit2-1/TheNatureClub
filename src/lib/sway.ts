/** Lets the twigs of the canvas trees give a little when the cursor brushes past, and spring back. */

import { clamp } from "@/lib/bark"

type Spot = { x: number; y: number }

/** A twig as a spring: it turns around its foot by `angle`, in radians, and always comes back to 0. */
export type Springy = { foot: Spot; tip: Spot; angle: number; speed: number }

export const springy = (foot: Spot, tip: Spot): Springy => ({ foot, tip, angle: 0, speed: 0 })

/** The fastest a push can set a twig going (radians a second), which keeps it within about 7 degrees. */
const MOST = 1.3

/** Pushes the twigs that a cursor moving between two places passes within `near` of, and returns them. */
export function brush(twigs: Springy[], from: Spot, to: Spot, near: number) {
  const [mx, my] = [to.x - from.x, to.y - from.y]
  // Looked at in short steps, so a quick flick doesn't jump over a twig.
  const steps = Math.ceil(Math.hypot(mx, my) / (near * 0.6))
  const pushed = new Set<Springy>()
  for (const twig of twigs) {
    const { foot, tip } = twig
    const [lx, ly] = [tip.x - foot.x, tip.y - foot.y]
    const long = lx * lx + ly * ly || 1
    for (let n = 1; n <= steps; n++) {
      const [px, py] = [from.x + (mx * n) / steps - foot.x, from.y + (my * n) / steps - foot.y]
      const along = clamp((px * lx + py * ly) / long)
      const close = 1 - Math.hypot(px - lx * along, py - ly * along) / near
      if (close <= 0) continue
      // Only the part of the movement across the twig turns it.
      const arm = Math.hypot(px, py)
      const across = (px * my - py * mx) / steps / Math.max(1, arm) / Math.max(60, arm)
      twig.speed = clamp(twig.speed + across * close * 3, -MOST, MOST)
      pushed.add(twig)
    }
  }
  return pushed
}

/** Moves every twig on by `seconds`; false once they are all at rest. */
export function springBack(twigs: Springy[], seconds: number) {
  let moving = false
  const dt = Math.min(seconds, 0.034) / 2
  for (const twig of twigs) {
    if (!twig.angle && !twig.speed) continue
    moving = true
    // Long twigs swing slower than short ones.
    const long = Math.hypot(twig.tip.x - twig.foot.x, twig.tip.y - twig.foot.y)
    const quick = clamp(75 / Math.sqrt(long || 1), 6, 11)
    for (let n = 0; n < 2; n++) {
      twig.speed -= (quick * quick * twig.angle + 0.5 * quick * twig.speed) * dt
      twig.angle += twig.speed * dt
    }
    if (Math.abs(twig.angle) < 0.0008 && Math.abs(twig.speed) < 0.006) twig.angle = twig.speed = 0
  }
  return moving
}

/** The air a moving cursor stirs up: where it is, and how far it carries light things along. */
export type Gust = { x: number; y: number; dx: number; dy: number }

/** Adds the cursor's latest movement and lets the rest die down; false once the air is still. */
export function stir(gust: Gust, moved: [Spot, Spot] | undefined, seconds: number) {
  const fade = Math.exp(-2.4 * Math.min(seconds, 0.1))
  gust.dx *= fade
  gust.dy *= fade
  if (moved) {
    const [from, to] = moved
    gust.x = to.x
    gust.y = to.y
    gust.dx += (to.x - from.x) * 0.3
    gust.dy += (to.y - from.y) * 0.3
    const most = 46 / Math.max(46, Math.hypot(gust.dx, gust.dy))
    gust.dx *= most
    gust.dy *= most
  }
  if (Math.hypot(gust.dx, gust.dy) > 0.4) return true
  gust.dx = gust.dy = 0
  return false
}

/** How much of the gust is felt at a place, from 0 to 1. */
export function felt(gust: Gust, x: number, y: number) {
  if (!gust.dx && !gust.dy) return 0
  const near = 1 - ((x - gust.x) ** 2 + (y - gust.y) ** 2) / 150 ** 2
  return near > 0 ? near * near : 0
}

/** Draws something as it is turned with its twig. */
export function swayed(ctx: CanvasRenderingContext2D, twig: Springy | undefined, paint: () => void) {
  if (!twig?.angle) return paint()
  ctx.save()
  ctx.translate(twig.foot.x, twig.foot.y)
  ctx.rotate(twig.angle)
  ctx.translate(-twig.foot.x, -twig.foot.y)
  paint()
  ctx.restore()
}

/**
 * Follows the mouse or pen (not fingers, which are scrolling). `take` gives where it went since it was
 * last asked, if it moved, leaving out photos, which hide the tree; `place` turns a spot on the canvas, in canvas heights, into the tree's units.
 */
export function followCursor(canvas: HTMLCanvasElement, place: (x: number, y: number, width: number) => Spot, onMove?: () => void) {
  let latest: PointerEvent | undefined
  let before: { x: number; y: number } | undefined
  const move = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    latest = event
    onMove?.()
  }
  window.addEventListener("pointermove", move, { passive: true })
  return {
    take(): [Spot, Spot] | undefined {
      if (!latest) return
      const { left, top, width, height } = canvas.getBoundingClientRect()
      const now = { x: (latest.clientX - left) / height, y: (latest.clientY - top) / height }
      const over = latest.target instanceof Element ? latest.target : undefined
      const hidden = over?.closest("figure") && !over.closest("figcaption")
      const from = before
      before = now
      latest = undefined
      // A long jump means it left the window and came back somewhere else.
      if (hidden || !from || Math.hypot(now.x - from.x, now.y - from.y) > 0.4) return
      return [place(from.x, from.y, width / height), place(now.x, now.y, width / height)]
    },
    stop: () => window.removeEventListener("pointermove", move),
  }
}
