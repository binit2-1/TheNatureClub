"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

/** The bark picture, in its own pixels: a straight stem, whose wood is centred on BARK_MID. */
const BARK_W = 440
const BARK_H = 2616
const BARK_MID = 212
/** How wide the wood itself is in the picture, without the loose strips of bark. */
const WOOD_W = 230

/*
 * The tree is measured in units: the screen is always VISIBLE units tall, with the ground at 0 and
 * heights counting up. Sideways, 0 is the line the stem stands around.
 */
const VISIBLE = 1130
const GROW_MS = 2900
const TWIG_MS = 1500
/** Length of the pieces a stem is drawn in. */
const STEP = 3
/** How much of a neighbouring piece each one repeats, so bends show no gaps. */
const OVERLAP = 0.4

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
const easeInOut = (n: number) => 0.5 - Math.cos(Math.PI * clamp(n)) / 2
const easeOut = (n: number) => 1 - Math.pow(1 - clamp(n), 2.4)

/** 0 at the growing tip, 1 for full-grown wood, by how far below the tip it is. */
const maturity = (below: number) => clamp((1 - Math.exp(-below / 430)) / 0.96)

/** Small repeatable randomness, so needles are uneven but the same every time. */
function noise(seed: number) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280 - 0.5
  }
}

/** A feathery new shoot along the x axis: a midrib with rows of thin needles, as [upper, lower, rib]. */
function needles(length: number, width: number, seed: number, sag: number) {
  const rand = noise(seed)
  const count = Math.max(7, Math.round(length / 5.4))
  const at = (t: number) => [length * t, sag * Math.sin(t * Math.PI * 0.5) * t] as const
  const rows = ["", ""]
  for (let i = 0; i <= count; i++) {
    const t = 0.06 + 0.94 * (i / count)
    const reach = width * Math.pow(Math.sin(Math.PI * (0.16 + 0.74 * t)), 0.8)
    for (const side of [0, 1]) {
      const [x, y] = at(Math.min(1, t + rand() * 0.02))
      const angle = ((66 - 40 * t + rand() * 12) * Math.PI) / 180
      const l = reach * (1 + rand() * 0.24)
      const tx = Math.cos(angle) * l
      const ty = Math.sin(angle) * l * (side ? 1 : -1)
      // A slim leaf shape: out along one edge, back along the other.
      const fat = 1.9 + length * 0.012
      const nx = (-ty / l) * fat
      const ny = (tx / l) * fat
      rows[side] +=
        `M${x} ${y}q${tx / 2 + nx} ${ty / 2 + ny} ${tx} ${ty}` +
        `q${-tx / 2 - nx * 1.4} ${-ty / 2 - ny * 1.4} ${-tx} ${-ty}z`
    }
  }
  const [mx, my] = at(0.5)
  return [new Path2D(rows[0]), new Path2D(rows[1]), new Path2D(`M0 0Q${mx} ${my * 0.6} ${length} ${sag}`)]
}

/** A stem of bark: the trunk, or a branch thick enough to need it. */
type Limb = {
  /** Points it passes through, as [sideways, height]. */
  through: [number, number][]
  /** Width of the full-grown wood at its foot and at its end. */
  from: number
  to: number
  /** When it starts, how long its tip travels, and how far: past its end, so the end thickens too. */
  start: number
  grow: number
  travel: number
}

// It stands on the menu's edge, and its bends stay small enough for the wood to cover that edge.
const TRUNK: Limb = {
  through: [
    [-8, -40], [-11, 70], [2, 150], [13, 225], [9, 300], [-2, 370], [3, 450], [-6, 530],
    [4, 610], [-7, 690], [1, 770], [6, 840], [-3, 920], [-14, 1000], [-20, 1080], [-14, 1190],
  ],
  from: 112,
  to: 88,
  start: 0,
  grow: GROW_MS,
  travel: 2900,
}
const BRANCH: Limb = {
  through: [[4, 320], [-14, 392], [-54, 452], [-86, 522], [-92, 580], [-132, 650], [-158, 722]],
  from: 52,
  to: 8,
  start: 950,
  grow: 1700,
  travel: 1300,
}

/** How far along the twig (0-1); angle in degrees; length; width; sag. */
type Spray = [along: number, angle: number, length: number, width: number, sag: number]
type Twig = {
  limb: "trunk" | "branch"
  /** How far up the limb it leaves. */
  at: number
  side: "left" | "right"
  size: number
  /** Turned upwards by this much, in degrees. */
  lift?: number
  d: string
  width: number
  sprays: Spray[]
}

// All drawn as if growing to the right.
const TWIGS: Twig[] = [
  // The big one, copied from the reference photo, carries the branch on.
  {
    limb: "branch",
    at: 420,
    side: "left",
    size: 0.72,
    lift: 10,
    width: 9,
    d: "M-10 6 C2 2 14 -8 28 -22 C44 -38 54 -54 66 -70 C80 -88 92 -104 108 -114 C130 -128 150 -139 176 -143 C186 -145 194 -145 202 -144",
    sprays: [
      [0.09, -98, 58, 17, 2],
      [0.17, -4, 122, 19, -9],
      [0.32, -122, 64, 17, 3],
      [0.57, 6, 50, 13, -2],
      [0.6, -84, 108, 33, 5],
      [0.71, -40, 50, 14, 2],
      [0.88, 32, 42, 12, 2],
      [0.87, -31, 96, 23, 8],
      [1, 4, 112, 25, 17],
    ],
  },
  {
    limb: "branch",
    at: 235,
    side: "left",
    size: 0.68,
    width: 4.6,
    d: "M0 0 C12 -3 24 -10 40 -20 C56 -27 66 -38 84 -42",
    sprays: [
      [0.4, 18, 46, 12, 4],
      [0.6, -88, 56, 15, -3],
      [1, -12, 78, 17, 8],
    ],
  },
  { limb: "trunk", at: 178, side: "left", size: 0.8, width: 4, d: "M0 0 C10 -3 22 -8 40 -21", sprays: [[0.62, 22, 42, 12, 3], [1, -44, 62, 15, 4]] },
  {
    limb: "trunk",
    at: 318,
    side: "right",
    size: 0.85,
    width: 5.2,
    d: "M0 0 C14 1 28 3 46 -6 C68 -17 84 -20 112 -17",
    sprays: [
      [0.4, 48, 40, 11, -2],
      [0.56, -70, 72, 19, 5],
      [0.78, 24, 58, 14, 4],
      [1, -6, 92, 20, 13],
    ],
  },
  { limb: "trunk", at: 668, side: "right", size: 0.85, width: 3.8, d: "M0 0 C10 -2 24 -8 38 -20", sprays: [[1, -48, 66, 16, 4]] },
  {
    limb: "trunk",
    at: 905,
    side: "left",
    size: 0.92,
    width: 4.6,
    d: "M0 0 C12 -3 24 -10 40 -20 C56 -27 66 -38 84 -42",
    sprays: [
      [0.42, 18, 46, 12, 4],
      [0.6, -88, 56, 15, -3],
      [1, -12, 78, 17, 8],
    ],
  },
  { limb: "trunk", at: 1010, side: "right", size: 0.85, width: 3.8, d: "M0 0 C10 -2 20 -4 36 -8", sprays: [[0.94, -17, 84, 17, -3]] },
]

function drawSpray(ctx: CanvasRenderingContext2D, [upper, lower, rib]: Path2D[]) {
  ctx.fillStyle = "#7ea62a"
  ctx.fill(lower)
  ctx.fillStyle = "#b4d640"
  ctx.fill(upper)
  ctx.strokeStyle = "#dcee8c"
  ctx.lineWidth = 1.3
  ctx.stroke(rib)
}

/** The leaves a growing tip carries up with it: angle from its direction, size, how far below the tip. */
const TIP_LEAVES = [
  { angle: -0.62, size: 0.72, below: 50 },
  { angle: 0.7, size: 0.64, below: 34 },
  { angle: -0.34, size: 0.6, below: 14 },
  { angle: 0.1, size: 0.78, below: 5 },
]

type Point = { x: number; y: number; turn: number }

/**
 * A smooth curve through a limb's points, sampled every STEP. `spread` is the sideways scale.
 * Worked out by hand: asking the browser to measure an SVG path this long froze the menu as it opened.
 */
function trace(through: Limb["through"], spread: number): Point[] {
  const p = through.map(([x, height]) => [x * spread, -height])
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

/** Points along a twig, which is short enough to measure. */
function sample(d: string) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
  path.setAttribute("d", d)
  const total = path.getTotalLength()
  const count = Math.max(8, Math.round(total / 7))
  return Array.from({ length: count + 1 }, (_, i) => path.getPointAtLength((total * i) / count))
}

/** Works out once what every frame needs. `size` scales the tree sideways, to fit narrow screens. */
function prepare(size: number) {
  const limb = (spec: Limb) => ({
    ...spec,
    points: trace(spec.through, size),
    tipAt: (ms: number) => spec.travel * easeInOut((ms - spec.start) / spec.grow),
  })
  const limbs = { trunk: limb(TRUNK), branch: limb(BRANCH) }
  const twigs = TWIGS.map((twig, t) => {
    const { points, tipAt } = limbs[twig.limb]
    const at = Math.min(points.length - 1, Math.round(twig.at / STEP))
    // A twig buds once the wood beside it can carry it.
    let start = 0
    while (start < GROW_MS && tipAt(start) - at * STEP < (twig.limb === "trunk" ? 330 : 90)) start += 10
    return {
      ...twig,
      at,
      start,
      points: sample(twig.d),
      sprays: twig.sprays.map(([along, angle, length, width, sag], n) => ({
        along,
        angle: (angle * Math.PI) / 180,
        paths: needles(length, width, t * 17 + n + 1, sag),
        curl: n % 2 ? 0.7 : -0.7,
      })),
    }
  })
  const end = Math.max(GROW_MS, ...twigs.map((t) => t.start + TWIG_MS))
  return { size, limbs, twigs, end, tipLeaf: needles(74, 15, 5, 5) }
}

type Parts = ReturnType<typeof prepare>
/**
 * The bark, facing the light on the left, and the same tinted green for new growth. Each holds the
 * picture twice, the upper one upside down, so that it runs on without a seam.
 */
type Bark = { brown: HTMLCanvasElement; green: HTMLCanvasElement }

function prepareBark(image: HTMLImageElement): Bark {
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

/** Where a limb is at a point along it: a young shoot wanders, and settles as it thickens. */
function settle(limb: Parts["limbs"]["trunk"], i: number, grown: number, size: number) {
  const point = limb.points[i]
  const along = i * STEP
  const stray = (Math.sin(along / 135) * 13 + Math.sin(along / 52 + 1) * 4) * (1 - grown) * clamp(along / 120) * size
  return { x: point.x + stray * Math.cos(point.turn), y: point.y + stray * Math.sin(point.turn), turn: point.turn }
}

function drawLimb(ctx: CanvasRenderingContext2D, limb: Parts["limbs"]["trunk"], ms: number, bark: Bark, parts: Parts) {
  const { size } = parts
  const tip = limb.tipAt(ms)
  if (tip <= 0) return
  const last = limb.points.length - 1

  // Drawn in short pieces, each as wide as the wood is old there: so it tapers to a point, and every
  // part keeps thickening after the tip has passed.
  for (let i = 0; i <= last && i * STEP < tip; i++) {
    const below = tip - i * STEP
    const grown = maturity(below)
    const { x, y, turn } = settle(limb, i, grown, size)
    const full = limb.from + (limb.to - limb.from) * (i / last)
    const scale = (full * grown * size) / WOOD_W
    // Bark is stretched along the limb no more than across it.
    const reach = STEP / Math.max(0.24, (full * size) / WOOD_W)
    const from = (i * reach) % (2 * BARK_H)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(turn)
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
    const young = clamp(1 - below / 520)
    if (young > 0) {
      ctx.globalAlpha = Math.pow(young, 0.8)
      piece(bark.green)
    }
    ctx.restore()
  }

  // Once the tip has reached the limb's end, its leaves give way to the twig there.
  const fade = clamp(1 - (tip - last * STEP) / 160)
  if (fade <= 0) return
  ctx.lineCap = "round"
  for (const leaf of TIP_LEAVES) {
    const along = Math.min(tip, last * STEP) - leaf.below
    if (along <= 0) continue
    const { x, y, turn } = settle(limb, Math.floor(along / STEP), maturity(leaf.below), size)
    const leafSize = leaf.size * twigScale(size) * clamp(tip / 260) * fade * (limb.from > 60 ? 1 : 0.7)
    ctx.save()
    ctx.translate(x, y)
    // They open and close a little as the shoot pushes up.
    ctx.rotate(turn + leaf.angle * (1 + 0.12 * Math.sin(tip / 90 + leaf.below)) - Math.PI / 2)
    ctx.scale(leafSize, leafSize)
    drawSpray(ctx, parts.tipLeaf)
    ctx.restore()
  }
}

/** Twigs shrink less than the stem on narrow screens, or their leaves would be specks. */
const twigScale = (size: number) => 0.25 + 0.75 * size

function drawTwig(ctx: CanvasRenderingContext2D, twig: Parts["twigs"][number], ms: number, { limbs, size }: Parts) {
  // Runs past 1 so the furthest leaves have time to open.
  const age = easeOut((ms - twig.start) / TWIG_MS) * 1.5
  if (age <= 0) return
  const limb = limbs[twig.limb]
  const { points } = twig
  const { x, y } = settle(limb, twig.at, maturity(limb.tipAt(ms) - twig.at * STEP), size)
  const scale = twig.size * twigScale(size)

  ctx.save()
  // From the middle of the wood, which is drawn over it.
  ctx.translate(x, y)
  ctx.scale(twig.side === "left" ? -scale : scale, scale)
  if (twig.limb === "trunk") {
    const full = limb.from + (limb.to - limb.from) * (twig.at / limb.points.length)
    ctx.translate((full * size * 0.36) / scale, 0)
  }
  // Shoots start out steep and relax outwards under their own weight.
  ctx.rotate((-(twig.lift ?? 0) * Math.PI) / 180 - 0.5 * (1 - clamp(age / 1.4)))

  ctx.lineCap = "round"
  for (const [color, share, shift] of [
    ["#432515", 1, 0],
    ["#955d36", 0.38, -0.8],
  ] as const) {
    ctx.strokeStyle = color
    for (let i = 1; i < points.length; i++) {
      const along = i / (points.length - 1)
      if (along > age) break
      ctx.lineWidth = twig.width * share * (1 - 0.68 * along) * clamp(0.18 + (age - along) * 1.5)
      ctx.beginPath()
      ctx.moveTo(points[i - 1].x + shift, points[i - 1].y + shift)
      ctx.lineTo(points[i].x + shift, points[i].y + shift)
      ctx.stroke()
    }
  }

  for (const spray of twig.sprays) {
    const open = easeInOut((age - spray.along * 0.92) / 0.56)
    if (open <= 0) continue
    const at = points[Math.round(spray.along * (points.length - 1))]
    ctx.save()
    ctx.translate(at.x, at.y)
    ctx.rotate(spray.angle + spray.curl * (1 - open))
    // A closed bud first, longer than it is wide, that fans out as it lengthens.
    ctx.scale(open, open * (0.2 + 0.8 * open))
    drawSpray(ctx, spray.paths)
    ctx.restore()
  }
  ctx.restore()
}

/**
 * A stem that really grows: a green shoot winds up from the ground, thickens into bark, forks, and
 * buds into twigs. Drawn on a canvas, because every part changes shape on every frame. It is mounted
 * only while the menu is open, so each opening grows it afresh; once grown it stops drawing.
 * `stand` is where its foot is, as a share of the canvas width, and `room` the share it may fill.
 */
export function MenuTree({
  className,
  delay = 0,
  stand,
  room,
}: {
  className?: string
  delay?: number
  stand: number
  room: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let bark: Bark
    let gone = false
    let parts: Parts
    let elapsed = still ? Infinity : 0
    let frame = 0
    let started = 0

    const draw = () => {
      const unit = canvas.height / VISIBLE
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(unit, 0, 0, unit, canvas.width * stand, canvas.height)
      const { trunk, branch } = parts.limbs
      const ms = Math.min(elapsed, parts.end)
      for (const twig of parts.twigs) drawTwig(ctx, twig, ms, parts)
      drawLimb(ctx, branch, ms, bark, parts)
      drawLimb(ctx, trunk, ms, bark, parts)
    }
    const tick = (now: number) => {
      started ||= now + delay
      elapsed = Math.max(0, now - started)
      draw()
      if (elapsed < parts.end) frame = requestAnimationFrame(tick)
    }
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, 2)
      canvas.width = Math.round(canvas.clientWidth * ratio)
      canvas.height = Math.round(canvas.clientHeight * ratio)
      const units = (canvas.width * room * VISIBLE) / canvas.height
      parts = prepare(clamp(units / 440, 0.48, 1.1))
      draw()
      if (!still && !frame) frame = requestAnimationFrame(tick)
    })

    loadBark().then(
      (loaded) => {
        if (gone) return
        bark = loaded
        resize.observe(canvas)
      },
      // Only decoration: without its picture, the menu simply opens with no tree.
      () => {}
    )
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [delay, stand, room])

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none absolute h-full", className)} />
}
