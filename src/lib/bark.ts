/** Shared by the trees drawn on canvas: the menu's stem and the seasonal tree on the home page. */

/** The bark picture, in its own pixels: a straight stem, whose wood is centred on BARK_MID. */
const BARK_W = 440
const BARK_H = 2616
const BARK_MID = 212
/** How wide the wood itself is in the picture, without the loose strips of bark. */
const WOOD_W = 230

/** Length of the pieces a stem is drawn in. */
export const STEP = 3
/** How much of a neighbouring piece each one repeats, so bends show no gaps. */
export const OVERLAP = 0.4

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
export const easeInOut = (n: number) => 0.5 - Math.cos(Math.PI * clamp(n)) / 2
export const easeOut = (n: number) => 1 - Math.pow(1 - clamp(n), 2.4)

/** 0 at the growing tip, 1 for full-grown wood, by how far below the tip it is. */
export const maturity = (below: number) => clamp((1 - Math.exp(-below / 430)) / 0.96)

/** Small repeatable randomness, so needles are uneven but the same every time. */
export function noise(seed: number) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280 - 0.5
  }
}

export type Point = { x: number; y: number; turn: number }

/**
 * A smooth curve through some points, sampled every STEP.
 * Worked out by hand: asking the browser to measure an SVG path this long froze the menu as it opened.
 */
export function trace(p: number[][]): Point[] {
  // Many points along a Catmull-Rom curve, then the ones that lie STEP apart.
  const fine = [p[0]]
  for (let i = 1; i < p.length; i++) {
    const [a, b, c, e] = [p[Math.max(0, i - 2)], p[i - 1], p[i], p[Math.min(p.length - 1, i + 1)]]
    for (let n = 1; n <= 60; n++) {
      const t = n / 60
      fine.push(
        [0, 1].map(
          (k) =>
            b[k] +
            0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k] + t * (3 * (b[k] - c[k]) + e[k] - a[k])))
        )
      )
    }
  }
  const even = [fine[0]]
  let walked = 0
  for (let i = 1; i < fine.length; i++) {
    walked += Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1])
    if (walked >= even.length * STEP) even.push(fine[i])
  }
  return even.map(([x, y], i) => {
    const a = even[Math.max(0, i - 2)]
    const b = even[Math.min(even.length - 1, i + 2)]
    // How far it turns away from straight up.
    return { x, y, turn: Math.atan2(b[0] - a[0], a[1] - b[1]) }
  })
}

/**
 * The bark, facing the light on the left, and the same tinted green for new growth. Each holds the
 * picture twice, the upper one upside down, so that it runs on without a seam.
 */
export type Bark = { brown: HTMLCanvasElement; green: HTMLCanvasElement }

export function prepareBark(image: HTMLImageElement): Bark {
  const copy = (tint?: string) => {
    const canvas = document.createElement("canvas")
    canvas.width = BARK_W
    canvas.height = BARK_H * 2
    const ctx = canvas.getContext("2d")!
    ctx.translate(BARK_W, BARK_H)
    for (const y of [1, -1]) {
      ctx.save()
      ctx.scale(-1, y)
      ctx.drawImage(image, 0, 0)
      ctx.restore()
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    if (tint) {
      ctx.globalCompositeOperation = "source-atop"
      ctx.fillStyle = tint
      ctx.fillRect(0, 0, BARK_W, BARK_H * 2)
    }
    return canvas
  }
  return { brown: copy(), green: copy("rgb(156 188 66 / 0.88)") }
}

let loading: Promise<Bark> | undefined

/** Fetches and prepares the bark, once. Call it early and the menu opens with it ready. */
export function loadBark() {
  loading ??= (async () => {
    const image = new Image()
    image.src = "/menu-bark.webp"
    await image.decode()
    return prepareBark(image)
  })()
  // Try again next time if it failed.
  loading.catch(() => (loading = undefined))
  return loading
}

/**
 * Draws one piece of a stem, STEP long, where the context's origin is: `i` pieces up from its foot,
 * with wood `width` wide now and `full` wide once grown. `green` from 0 to 1 tints it as new growth.
 */
export function drawBark(ctx: CanvasRenderingContext2D, bark: Bark, i: number, width: number, full: number, green: number) {
  const scale = width / WOOD_W
  // Bark is stretched along the stem no more than across it.
  const reach = STEP / Math.max(0.24, full / WOOD_W)
  const from = (i * reach) % (2 * BARK_H)
  const piece = (picture: HTMLCanvasElement) =>
    ctx.drawImage(
      picture,
      0,
      2 * BARK_H - from - reach * (1 + OVERLAP),
      BARK_W,
      reach * (1 + 2 * OVERLAP),
      -(BARK_W - BARK_MID) * scale,
      -STEP * (1 + OVERLAP),
      BARK_W * scale,
      STEP * (1 + 2 * OVERLAP)
    )
  piece(bark.brown)
  if (green > 0) {
    ctx.globalAlpha = Math.pow(green, 0.8)
    piece(bark.green)
    ctx.globalAlpha = 1
  }
}
