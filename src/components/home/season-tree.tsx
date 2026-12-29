"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { STEP, clamp, drawBark, easeInOut, easeOut, loadBark, maturity, noise, trace, type Bark, type Point } from "@/lib/bark"

/** How the tree looks in a season: each value runs from 0 to 1. `tint` is the colour behind it. */
type Look = { snow: number; leaf: number; turn: number; shed: number; tint: string }

const LOOKS: Record<string, Look> = {
  winter: { snow: 1, leaf: 0, turn: 0, shed: 0, tint: "#d2dee7" },
  spring: { snow: 0, leaf: 0.6, turn: 0, shed: 0, tint: "#f6f4ea" },
  summer: { snow: 0, leaf: 1, turn: 0, shed: 0, tint: "#f1f4e4" },
  autumn: { snow: 0, leaf: 1, turn: 1, shed: 0.55, tint: "#fbecdc" },
}
const lookOf = (season: string) => LOOKS[season] ?? LOOKS.summer

/** The tree is measured in units: the screen is always this many tall. */
const TALL = 1000

type Limb = { points: Point[]; from: number; to: number; start: number; end: number }
type Twig = { points: [number, number][]; width: number; limb: number; at: number; after: number }
type Leaf = {
  x: number
  y: number
  angle: number
  size: number
  shade: number
  twig: number
  along: number
  /** Three rolls of the dice: when it opens or turns, when it drops, and how it sways. */
  early: number
  drop: number
  sway: number
}
type Tree = { width: number; limbs: Limb[]; twigs: Twig[]; leaves: Leaf[]; size: number }

/**
 * Plants the tree for a screen `width` units wide whose photos start `margin` units in. One long curve:
 * up the left margin, over the top of the photos, and down on the right.
 */
function plant(width: number, margin: number): Tree {
  const size = clamp(width / 1600, 0.36, 1.1)
  const x = clamp(margin * 0.42, 3, 170)
  const right = width - clamp(margin * 0.45, 3, 170)
  const across = (share: number) => x + (right - x) * share
  const limb = (points: number[][], from: number, to: number, start: number, end: number): Limb => ({
    points: trace(points),
    from: from * size,
    to: to * size,
    start,
    end,
  })
  const limbs = [
    limb(
      [
        [x + 26 * size, 1050], [x - 12 * size, 900], [x - 14 * size, 750], [x + 22 * size, 600], [x + 20 * size, 450],
        [x + 4 * size, 320], [across(0.045), 200], [across(0.13), 118], [across(0.25), 92], [across(0.38), 112],
        [across(0.52), 84], [across(0.66), 58], [across(0.8), 72], [across(0.92), 138], [right, 262], [right - 8 * size, 400], [right + 16 * size, 520],
      ],
      104, 7, 0, 0.94
    ),
    // Low on the trunk, reaching in behind the photos.
    limb([[x + 18 * size, 640], [across(0.05), 556], [across(0.11), 530], [across(0.17), 462], [across(0.23), 440]], 40, 6, 0.3, 0.8),
    // Off the arch: one up and out of sight, and two that hang on either side of the headings.
    limb([[across(0.2), 104], [across(0.27), 50], [across(0.33), 26], [across(0.39), -40]], 34, 9, 0.42, 0.85),
    limb([[across(0.17), 104], [across(0.225), 160], [across(0.24), 225], [across(0.285), 262]], 24, 5, 0.42, 0.9),
    limb([[across(0.7), 58], [across(0.755), 120], [across(0.775), 205], [across(0.82), 262]], 20, 5, 0.66, 1),
  ]

  const twigs: Twig[] = []
  const leaves: Leaf[] = []
  const rand = noise(11)
  const dice = () => rand() + 0.5
  const reach = clamp(size * 1.15, 0.62, 1.15)

  const sprout = (from: { x: number; y: number }, angle: number, length: number, thick: number, limbIndex: number, at: number, after: number, depth: number) => {
    const points: [number, number][] = [[from.x, from.y]]
    const steps = 9
    const bend = (rand() * 1.3) / steps
    let heading = angle
    const mine = twigs.length
    twigs.push({ points, width: thick, limb: limbIndex, at, after })
    for (let i = 1; i <= steps; i++) {
      heading += bend + rand() * 0.2
      const [px, py] = points[i - 1]
      points.push([px + Math.cos(heading) * (length / steps), py + Math.sin(heading) * (length / steps)])
      const along = i / steps
      if (depth > 0 && (i === 3 || i === 5 || i === 7)) {
        const side = i === 5 ? -1 : 1
        const [bx, by] = points[i]
        sprout({ x: bx, y: by }, heading + side * (0.6 + dice() * 0.45), length * (0.62 - along * 0.25), thick * 0.6, limbIndex, at, after + along * 250, depth - 1)
      }
      if (i > (depth > 0 ? 4 : 1)) {
        for (const side of i === steps ? [-1, 0, 1] : [i % 2 ? 1 : -1]) {
          const [lx, ly] = points[i]
          leaves.push({
            x: lx,
            y: ly,
            angle: heading + side * (0.75 + rand() * 0.5),
            size: reach * (0.8 + dice() * 0.5),
            shade: dice(),
            twig: mine,
            along,
            early: dice(),
            drop: dice(),
            sway: dice() * 6.28,
          })
        }
      }
    }
  }
  limbs.forEach((l, n) => {
    const length = l.points.length * STEP
    let side = 1
    for (let d = n === 0 ? 260 : 60; d < length - 10; d += (n === 0 ? 74 : 54) * (0.7 + dice() * 0.7)) {
      side = -side
      const p = l.points[Math.floor(d / STEP)]
      const near = 1 - (d / length) * 0.35
      // `turn` is measured from straight up; angles here from straight right.
      const heading = p.turn - Math.PI / 2 + side * (0.7 + dice() * 0.6)
      sprout(p, heading, reach * (n === 0 ? 118 : 88) * near * (0.75 + dice() * 0.6), 5.4 * reach * near, n, d, 0, 1)
    }
    // The end of a limb carries on as a twig.
    const last = l.points[l.points.length - 1]
    sprout(last, last.turn - Math.PI / 2, 90 * reach, 5 * reach, n, length, 0, 1)
  })
  return { width, limbs, twigs, leaves, size }
}

/** How far a limb's tip has got along it when the whole tree is `grown` (0-1); past its end, it thickens. */
const tipOf = (limb: Limb, grown: number) =>
  (limb.points.length * STEP + 1100) * easeInOut((grown - limb.start) / (limb.end - limb.start) * 0.94 + (grown >= 1 ? 1 : 0))
const twigGrowth = (tree: Tree, twig: Twig, grown: number) => clamp((tipOf(tree.limbs[twig.limb], grown) - twig.at - 90 - twig.after) / 260)

function drawWood(ctx: CanvasRenderingContext2D, tree: Tree, bark: Bark, grown: number) {
  ctx.lineCap = "round"
  for (const twig of tree.twigs) {
    const age = twigGrowth(tree, twig, grown)
    if (age <= 0) continue
    for (const [color, share, shift] of [["#4f2f1c", 1, 0], ["#a06a42", 0.4, -0.7]] as const) {
      ctx.strokeStyle = color
      for (let i = 1; i < twig.points.length; i++) {
        const along = i / (twig.points.length - 1)
        if (along > age * 1.1) break
        const [ax, ay] = twig.points[i - 1]
        const [bx, by] = twig.points[i]
        ctx.lineWidth = Math.max(0.5, twig.width * share * (1 - 0.72 * along) * (0.35 + 0.65 * age))
        ctx.beginPath()
        ctx.moveTo(ax + shift, ay + shift)
        ctx.lineTo(bx + shift, by + shift)
        ctx.stroke()
      }
    }
  }
  // The trunk last, over the feet of its branches.
  for (const limb of [...tree.limbs].reverse()) {
    const tip = tipOf(limb, grown)
    const last = limb.points.length - 1
    for (let i = 0; i <= last && i * STEP < tip; i++) {
      const { x, y, turn } = limb.points[i]
      const full = limb.from + (limb.to - limb.from) * Math.pow(i / last, 0.8)
      const below = tip - i * STEP
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(turn)
      drawBark(ctx, bark, i, full * maturity(below), full, clamp(1 - below / 420))
      ctx.restore()
    }
  }
  // Lifts the darkest bark a little, so the tree stays in the background.
  ctx.globalCompositeOperation = "source-atop"
  ctx.fillStyle = "rgb(222 172 124 / 0.17)"
  ctx.fillRect(0, 0, tree.width, TALL)
  ctx.globalCompositeOperation = "source-over"
}

/** A stretch of lying snow, point by point: where it rests on the wood, and how high it is heaped. */
type Drift = { x: number; y: number; deep: number }[]

/** Finds where snow would lie: along the top of whatever is level enough to hold it, in uneven drifts. */
function layDrifts(tree: Tree): Drift[] {
  const rand = noise(5)
  const drifts: Drift[] = []
  const lay = (points: { x: number; y: number; full: number; level: number }[], heap: (full: number) => number, wander: number) => {
    let drift: Drift = []
    const [a, b, c] = [rand() * 9, rand() * 9, rand() * 9]
    let rough = 0
    for (const [i, { x, y, full, level }] of points.entries()) {
      // Slow swells, smaller lumps, and a little grit on top; thin in places, bare in a few.
      rough = rough * 0.6 + rand() * 0.4
      const swell = 0.62 + 0.3 * Math.sin(i * wander + a) + 0.2 * Math.sin(i * wander * 2.7 + b) + 0.12 * Math.sin(i * wander * 6.1 + c) + rough * 0.5
      const deep = heap(full) * level * clamp(swell, 0, 1.3)
      if (deep > 0.35) drift.push({ x, y, deep })
      else if (drift.length) {
        drifts.push(drift)
        drift = []
      }
    }
    if (drift.length > 1) drifts.push(drift)
  }
  for (const limb of tree.limbs) {
    const last = limb.points.length - 1
    lay(
      limb.points.map(({ x, y, turn }, i) => {
        const full = limb.from + (limb.to - limb.from) * Math.pow(i / last, 0.8)
        // The side of the limb that faces the sky.
        const up = Math.sin(turn) > 0 ? -1 : 1
        return {
          x: x + up * Math.cos(turn) * full * 0.34,
          y: y + up * Math.sin(turn) * full * 0.34,
          full,
          level: clamp((Math.abs(Math.sin(turn)) - 0.3) / 0.5),
        }
      }),
      (full) => 5 + full * 0.3,
      0.045
    )
  }
  for (const twig of tree.twigs) {
    const points = twig.points.flatMap(([bx, by], i) => {
      if (i === 0) return []
      const [ax, ay] = twig.points[i - 1]
      const level = clamp((Math.abs(bx - ax) / Math.hypot(bx - ax, by - ay) - 0.35) / 0.5)
      const full = twig.width * (1 - 0.7 * (i / twig.points.length))
      return [0, 0.25, 0.5, 0.75].map((t) => ({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, full, level }))
    })
    lay(points, (full) => 2.4 + full * 0.75, 0.32)
  }
  return drifts
}

/** Snow from its shaded foot to its lit crest: how much of the height each layer leaves uncovered. */
const SNOW_LAYERS = [
  ["#8ba3b6", 0],
  ["#a9bfcf", 0.16],
  ["#c8d8e3", 0.32],
  ["#e2ebf1", 0.48],
  ["#f6fafc", 0.64],
] as const

function drawSnow(ctx: CanvasRenderingContext2D, tree: Tree, drifts: Drift[], depth: number) {
  for (const [color, bare] of SNOW_LAYERS) {
    ctx.fillStyle = color
    ctx.beginPath()
    for (const drift of drifts) {
      const last = drift.length - 1
      // Rounded off at both ends, and sagging a little over the edge of the wood.
      const high = (i: number) => drift[i].deep * depth * Math.min(1, Math.sqrt((Math.min(i, last - i) + 0.4) / 4))
      ctx.moveTo(drift[0].x, drift[0].y)
      for (let i = 0; i <= last; i++) ctx.lineTo(drift[i].x, drift[i].y - high(i))
      for (let i = last; i >= 0; i--) ctx.lineTo(drift[i].x, drift[i].y + high(i) * (0.34 - bare * 1.2))
      ctx.closePath()
    }
    ctx.fill()
  }

  const rand = noise(31)
  const dice = () => rand() + 0.5
  // Sparkle and hollows in the drifts.
  for (const drift of drifts) {
    for (let i = 2; i < drift.length - 2; i += 3) {
      const { x, y, deep } = drift[i]
      if (deep * depth < 5) continue
      ctx.fillStyle = dice() > 0.45 ? "rgb(255 255 255 / 0.95)" : "rgb(150 176 196 / 0.4)"
      const r = 0.5 + dice() * 0.8
      ctx.fillRect(x + rand() * 4, y - deep * depth * dice() * 0.8, r, r)
    }
  }
  // Blown against the windward side of the trunk, caught in the bark.
  const trunk = tree.limbs[0]
  const last = trunk.points.length - 1
  for (let n = 0; n < 420; n++) {
    const i = Math.floor(dice() * last * 0.5)
    const { x, y, turn } = trunk.points[i]
    const full = trunk.from + (trunk.to - trunk.from) * Math.pow(i / last, 0.8)
    const side = -0.47 + Math.pow(dice(), 2.2) * 0.75
    const r = (0.7 + dice() * 2.1) * depth
    ctx.fillStyle = `rgb(240 246 250 / ${0.35 + dice() * 0.6})`
    ctx.beginPath()
    ctx.ellipse(x + Math.cos(turn) * full * side, y + Math.sin(turn) * full * side, r * 0.65, r * (1 + dice()), turn, 0, 6.29)
    ctx.fill()
  }
}

/** Soft snowflakes, from one in focus to one close by and out of focus. */
function pressFlakes() {
  return [0.72, 0.4, 0.05].map((sharp) => {
    const flake = document.createElement("canvas")
    flake.width = flake.height = 64
    const ctx = flake.getContext("2d")!
    const soft = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    soft.addColorStop(0, "rgb(255 255 255 / 1)")
    soft.addColorStop(sharp, "rgb(255 255 255 / 0.92)")
    soft.addColorStop(1, "rgb(255 255 255 / 0)")
    ctx.fillStyle = soft
    ctx.fillRect(0, 0, 64, 64)
    return flake
  })
}

/** Colours a leaf passes through as it turns: its lit half, its shaded half and its vein. */
const TURNING = [
  ["#86b63a", "#5c8c28", "#d3e59a"],
  ["#c9bb3c", "#a08c28", "#f0e6a0"],
  ["#e79a35", "#c1702a", "#fbd99a"],
  ["#d3612c", "#a5421f", "#f5b98a"],
  ["#a63f26", "#7a2a1b", "#e09a78"],
]
const STAGES = 16
const SHADES = 3
const CELL = 72

/** Every leaf colour, drawn once: a column for each stage of turning and a row for each shade. */
function pressLeaves(mix: (a: string, b: string, t: number) => string) {
  const sheet = document.createElement("canvas")
  sheet.width = CELL * STAGES
  sheet.height = CELL * SHADES
  const ctx = sheet.getContext("2d")!
  for (let row = 0; row < SHADES; row++) {
    for (let stage = 0; stage < STAGES; stage++) {
      const at = (stage / (STAGES - 1)) * (TURNING.length - 1)
      const a = TURNING[Math.floor(at)]
      const b = TURNING[Math.min(TURNING.length - 1, Math.floor(at) + 1)]
      const [lit, dark, vein] = a.map((c, i) => mix(mix(c, b[i], at % 1), row === 1 ? "#ffffff" : "#1f3a14", [0, 0.14, 0.12][row]))
      ctx.save()
      ctx.translate(stage * CELL + 6, row * CELL + CELL / 2)
      ctx.scale(2.4, 2.4)
      ctx.fillStyle = dark
      ctx.fill(new Path2D("M0 0 C5 -1 7 8 13 7.6 C19 7 22 3 25 0.6 C17 1.6 9 0.8 0 0Z"))
      ctx.fillStyle = lit
      ctx.fill(new Path2D("M0 0 C4 -1 6 -8.4 12.5 -8 C19 -7.4 22 -3 25 0.6 C17 1.8 9 1 0 0Z"))
      ctx.strokeStyle = vein
      ctx.lineWidth = 0.7
      ctx.stroke(new Path2D("M0 0 C8 1 16 1.6 23 0.7 M7 0.8 L10.5 -4.4 M12.5 1.2 L16 -3.6 M9 1 L12.5 4.8"))
      ctx.restore()
    }
  }
  return sheet
}

type State = Look & { grown: number }

function drawLeaves(ctx: CanvasRenderingContext2D, tree: Tree, sheet: HTMLCanvasElement, state: State, time: number) {
  if (state.leaf <= 0) return
  // Placed by hand: there are over a thousand of them in every frame.
  const unit = ctx.getTransform().a
  const ages = tree.twigs.map((twig) => twigGrowth(tree, twig, state.grown))
  const stamp = (x: number, y: number, angle: number, size: number, turned: number, shade: number) => {
    const cos = Math.cos(angle) * size
    const sin = Math.sin(angle) * size
    ctx.setTransform(unit * cos, unit * sin, -unit * sin, unit * cos, unit * x, unit * y)
    const stage = Math.round(clamp(turned) * (STAGES - 1))
    ctx.drawImage(sheet, stage * CELL, Math.floor(shade * SHADES) * CELL, CELL, CELL, -2.5, -15, 30, 30)
  }
  for (const leaf of tree.leaves) {
    // Buds open from the foot of a twig outwards, some sooner than others.
    const waits = 0.5 * leaf.early + 0.25 * leaf.along
    const open = easeOut((state.leaf * 1.02 - waits) / 0.27) * clamp((ages[leaf.twig] - leaf.along) * 5)
    if (open <= 0.02) continue
    // Each turns in its own time, and not all as far.
    const turned = easeInOut((state.turn - 0.45 * leaf.early) / 0.55) * (0.38 + 0.62 * leaf.shade)
    const breeze = Math.sin(time * 1.1 + leaf.sway + leaf.x * 0.006) * 0.07
    const falling = (state.shed * 1.12 - 0.12 - leaf.drop) / 0.16
    if (falling <= 0) {
      stamp(leaf.x, leaf.y, leaf.angle + (1 - open) * 0.6 + breeze, leaf.size * open, turned, leaf.shade)
    } else if (falling < 1) {
      const drop = falling * (TALL + 60 - leaf.y)
      const swing = Math.sin(falling * 9 + leaf.sway)
      stamp(leaf.x + swing * 34 + falling * 60, leaf.y + drop, leaf.angle + swing * 0.9 + falling * 4, leaf.size, turned, leaf.shade)
    }
  }
  ctx.setTransform(unit, 0, 0, unit, 0, 0)
}

/** What drifts down with time rather than with the scroll: snowflakes, or the odd leaf. */
function drawAir(ctx: CanvasRenderingContext2D, tree: Tree, sheet: HTMLCanvasElement, flakes: HTMLCanvasElement[], state: State, time: number) {
  const rand = noise(23)
  const dice = () => rand() + 0.5
  if (state.snow > 0.02) {
    const count = Math.round(150 * clamp(tree.width / 1600, 0.4, 1.3))
    for (let i = 0; i < count; i++) {
      // Most are far off, small and slow; a few pass close by, large, blurred and quick.
      const near = Math.pow(dice(), 3)
      const [x0, y0, phase] = [dice(), dice(), dice() * 6.28]
      const r = 1.5 + near * 11 + dice() * 1.2
      const y = ((y0 * (TALL + 60) + time * (24 + near * 85 + dice() * 14)) % (TALL + 60)) - 30
      const x = ((x0 * (tree.width + 80) + time * (6 + near * 16)) % (tree.width + 80)) - 40
      ctx.globalAlpha = state.snow * (1 - near * 0.5)
      ctx.drawImage(
        flakes[near > 0.45 ? 2 : near > 0.1 ? 1 : 0],
        x + Math.sin(time * (0.4 + near * 0.5) + phase) * (12 + near * 22) - r,
        y - r,
        r * 2,
        r * 2
      )
    }
    ctx.globalAlpha = 1
  }
  if (state.shed > 0.05) {
    const base = ctx.getTransform()
    const count = Math.round(11 * clamp(tree.width / 1600, 0.45, 1.3))
    for (let i = 0; i < count; i++) {
      const [x0, y0, size, speed, phase, shade] = [dice() * tree.width, dice(), 0.75 + dice() * 0.5, 46 + dice() * 44, dice() * 6.28, dice()]
      const y = ((y0 * (TALL + 120) + time * speed) % (TALL + 120)) - 60
      const swing = Math.sin(time * 1.3 + phase)
      const scale = size * clamp(state.shed * 4) * clamp(tree.size * 1.15, 0.62, 1.15)
      ctx.setTransform(base.translate(x0 + swing * 40, y).rotate(swing * 48 + phase * 57).scale(scale, scale * (0.55 + 0.45 * Math.cos(time * 1.7 + phase))))
      ctx.drawImage(sheet, Math.round((0.4 + 0.6 * shade) * (STAGES - 1)) * CELL, Math.floor(shade * SHADES) * CELL, CELL, CELL, -14, -15, 30, 30)
    }
    ctx.setTransform(base)
  }
}

/**
 * One curved tree that stands behind the exhibits and goes through the year as they scroll past:
 * it grows, gathers snow, comes into leaf, turns and sheds, in the order of `seasons`. The sections
 * inside are marked with data-season. GSAP ties it to the scroll, and is only fetched when the
 * exhibits come near. The colour behind it is set as --tint, for text that needs to stay readable.
 */
export function SeasonTree({ seasons, children }: { seasons: string[]; children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const order = seasons.join()

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!wrap || !canvas || !ctx) return
    let stop: (() => void) | undefined
    let gone = false

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }, bark] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), loadBark()])
      if (gone) return
      gsap.registerPlugin(ScrollTrigger)
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const looks = order.split(",").map(lookOf)
      const sheet = pressLeaves((a, b, t) => gsap.utils.interpolate(a, b, t))
      const flakes = pressFlakes()
      // Wood and snow change only at times, so they are kept as pictures in between.
      const layers = { wood: document.createElement("canvas"), snow: document.createElement("canvas") }
      const drawn = { wood: -1, snow: -1 }
      let tint = ""
      let tree: Tree | undefined
      let drifts: Drift[] = []
      let unit = 1
      let shown = false
      let dirty = true
      let odd = false

      // What the scroll moves: how grown the tree is, and how far each season has given way to the next.
      const scroll = { grown: still ? 1 : 0, phases: looks.map(() => 0) }

      const stateNow = (): State => {
        const now = { ...looks[0], grown: scroll.grown }
        looks.slice(1).forEach((next, i) => {
          const t = still ? Math.round(scroll.phases[i + 1]) : scroll.phases[i + 1]
          if (t <= 0) return
          const move = (from: number, to: number, a: number, b: number) => from + (to - from) * clamp((t - a) / (b - a))
          // Snow is gone before the buds open, and lands once the leaves are down.
          now.snow = next.snow < now.snow ? move(now.snow, next.snow, 0, 0.45) : move(now.snow, next.snow, 0.55, 1)
          now.leaf = next.leaf > now.leaf ? move(now.leaf, next.leaf, 0.22, 1) : move(now.leaf, next.leaf, 0.3, 0.7)
          now.turn = move(now.turn, next.turn, 0, 0.7)
          now.shed = move(now.shed, next.shed, 0.4, 1)
          now.tint = gsap.utils.interpolate(now.tint, next.tint, t)
        })
        now.snow *= clamp((scroll.grown - 0.72) / 0.28)
        return now
      }

      const layer = (picture: HTMLCanvasElement, paint: (on: CanvasRenderingContext2D) => void) => {
        const on = picture.getContext("2d")!
        on.setTransform(1, 0, 0, 1, 0, 0)
        on.clearRect(0, 0, picture.width, picture.height)
        on.setTransform(unit, 0, 0, unit, 0, 0)
        paint(on)
      }

      const draw = (time: number) => {
        if (!tree) return
        const planted = tree
        const state = stateNow()
        if (tint !== state.tint) wrap.style.setProperty("--tint", (tint = state.tint))
        if (drawn.wood !== state.grown) {
          drawn.wood = state.grown
          layer(layers.wood, (on) => drawWood(on, planted, bark, state.grown))
        }
        if (drawn.snow !== state.snow) {
          drawn.snow = state.snow
          layer(layers.snow, (on) => state.snow > 0 && drawSnow(on, planted, drifts, state.snow))
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(layers.wood, 0, 0)
        if (state.snow > 0) ctx.drawImage(layers.snow, 0, 0)
        ctx.setTransform(unit, 0, 0, unit, 0, 0)
        drawLeaves(ctx, planted, sheet, state, time)
        if (!still) drawAir(ctx, planted, sheet, flakes, state, time)
      }

      const tick = (time: number) => {
        // The breeze and the snowfall are slow, so half the frames will do; the scroll gets them all.
        odd = !odd
        if (!shown || (!dirty && (still || odd))) return
        dirty = false
        draw(still ? 0 : time)
      }
      const changed = () => {
        dirty = true
      }

      const resize = new ResizeObserver(() => {
        const ratio = Math.min(window.devicePixelRatio, 1.5)
        const [w, h] = [canvas.clientWidth, canvas.clientHeight]
        for (const c of [canvas, layers.wood, layers.snow]) {
          c.width = Math.round(w * ratio)
          c.height = Math.round(h * ratio)
        }
        unit = canvas.height / TALL
        const photo = wrap.querySelector("figure")
        const margin = photo ? photo.getBoundingClientRect().left - wrap.getBoundingClientRect().left : 0
        tree = plant((w / h) * TALL, (margin / h) * TALL)
        drifts = layDrifts(tree)
        drawn.wood = drawn.snow = -1
        dirty = true
        if (shown) tick(gsap.ticker.time)
      })

      const sections = [...wrap.querySelectorAll<HTMLElement>("[data-season]")]
      const context = gsap.context(() => {
        ScrollTrigger.create({
          trigger: wrap,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            shown = self.isActive
            dirty = true
          },
        })
        if (!still) {
          gsap.to(scroll, {
            grown: 1,
            ease: "none",
            onUpdate: changed,
            scrollTrigger: {
              trigger: wrap,
              start: "top 85%",
              // Full-grown as the photos arrive, and on small screens before the next season starts.
              end: () => {
                const next = sections[1]?.offsetTop ?? wrap.offsetHeight
                return `top+=${Math.min(0.08 * window.innerHeight, next - 0.7 * window.innerHeight)} top`
              },
              invalidateOnRefresh: true,
              scrub: 0.6,
            },
          })
        }
        sections.forEach((section, i) => {
          if (i === 0) return
          gsap.to(scroll.phases, {
            [i]: 1,
            ease: "none",
            onUpdate: changed,
            scrollTrigger: { trigger: section, start: "top 62%", end: "top 16%", scrub: 0.6 },
          })
        })
      })
      resize.observe(canvas)
      gsap.ticker.add(tick)
      stop = () => {
        gsap.ticker.remove(tick)
        resize.disconnect()
        context.revert()
      }
    }

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        // Only decoration: if anything fails to load, the photos simply have no tree behind them.
        start().catch(() => {})
      },
      { rootMargin: "100% 0px" }
    )
    near.observe(wrap)
    return () => {
      gone = true
      near.disconnect()
      stop?.()
    }
  }, [order])

  return (
    <div ref={wrapRef} className="relative bg-(--tint,var(--color-cream))">
      {/* Clipped, not hidden: that would stop the canvas from sticking. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-clip">
        <canvas ref={canvasRef} className="sticky top-0 block h-lvh w-full" />
      </div>
      {children}
    </div>
  )
}
