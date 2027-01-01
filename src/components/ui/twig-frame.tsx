import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"
import styles from "./twig-frame.module.css"

/** Give a button or link this class and put a <TwigFrame /> inside it. */
export const twigButton = styles.button
/** Colours for a solid dark button; the default is a brown outline. */
export const twigSolid = "text-cream [--twig-fill:var(--color-ink)]"
/** A solid cream button, for dark photos and panels. */
export const twigLight = "text-ink [--leaf:#5fc04a] [--twig-fill:var(--color-cream)]"

// A soft rectangle, a pixel or so off true.
const OUTLINE =
  "M13 1.4 C33 0.4 53 2.1 77 1.2 S125 0.5 148 1.6 S177 0.7 187 1.3 C195 1.8 198.5 5.4 198.7 12 C199.3 20 198 28 198.8 36 C198.9 43 195 46.5 187 46.7 C166 47.6 146 46.1 122 47 S76 47.7 52 46.6 S24 47.5 13 46.8 C5 46.5 1.4 43 1.3 36 C0.6 28 1.9 20 1.2 12 C1.3 5 5 1.8 13 1.4 Z"

// The same for round icon buttons.
const ROUND_OUTLINE =
  "M24.4 1.2 C31 1 37.6 4 41.8 8.6 S47.2 18.4 46.8 24.6 S43.6 36.8 39.4 41 S29.8 47 23.6 46.8 S11.2 43.8 7 39.2 S1 29.6 1.3 23.4 S4.6 11 8.8 7 S18.4 1.5 24.4 1.2 Z"

const LEAF = "M0 0 C2.2 -3.8 6.8 -4.6 11.5 -1.2 C8.4 2.7 3.6 3.2 0 0 Z"
const VEIN = "M1.6 -0.4 C4 -1.1 6.4 -1.3 8.8 -1.1"

type Shape = {
  stem: string
  /** x, y, angle, size; in the order they open. */
  leaves: [number, number, number, number][]
}

// Each leaves the frame along the line, from (0, 0), and heads up and to the right.
const SHAPES = {
  crooked: {
    stem: "M0 0 C4 -0.2 6 -2.8 9.5 -3.6 C12.5 -4.3 13.5 -7.4 17 -8 C19.5 -8.4 21 -10 22 -12",
    leaves: [
      [8.5, -3.4, -62, 0.55],
      [13, -5.6, 24, 0.66],
      [17.4, -8.1, -98, 0.5],
      [21.8, -11.7, -48, 0.72],
    ],
  },
  short: {
    stem: "M0 0 C2.6 -0.4 4.6 -2.6 6 -4.8 C7 -6.4 9 -7 10 -9.2",
    leaves: [
      [5.6, -4.2, 10, 0.62],
      [9.8, -8.9, -66, 0.6],
    ],
  },
  drooping: {
    stem: "M0 0 C4 -1 7 -4.4 11 -5 C14.5 -5.5 17 -5 19.4 -3.6",
    leaves: [
      [6.4, -3.2, -84, 0.6],
      [12.6, -5.2, -38, 0.5],
      [19.2, -3.7, 12, 0.7],
    ],
  },
  forked: {
    stem: "M0 0 C3 -0.3 5.4 -3 7.4 -5.6 C9.4 -8.2 12.6 -8.6 14.6 -11.4 M6.2 -4.1 C9 -4.6 11.4 -4 14 -5",
    leaves: [
      [6.6, -4.8, -96, 0.5],
      [13.7, -4.9, -4, 0.6],
      [14.4, -11.1, -52, 0.68],
    ],
  },
  bud: {
    stem: "M0 0 C0.8 -0.8 1.4 -1.8 1.8 -3",
    leaves: [[1.8, -2.9, -52, 0.62]],
  },
} satisfies Record<string, Shape>

export type Twig = {
  shape: keyof typeof SHAPES
  x: string
  y: string
  /** Degrees; `flip` mirrors the twig first, so it heads left. */
  turn: number
  flip?: boolean
  size: number
  delay: number
}

// Placed by hand so they look like chance: bunched here, bare there, a stray one on a side.
const ARRANGEMENTS: Twig[][] = [
  [
    { shape: "crooked", x: "68%", y: "3%", turn: 5, size: 1.1, delay: 0 },
    { shape: "short", x: "76%", y: "3%", turn: -14, size: 0.75, delay: 170 },
    { shape: "bud", x: "29%", y: "2%", turn: -30, flip: true, size: 1, delay: 210 },
    { shape: "short", x: "0.6%", y: "70%", turn: -76, size: 0.85, delay: 90 },
    { shape: "drooping", x: "44%", y: "97.5%", turn: 176, flip: true, size: 0.9, delay: 60 },
  ],
  [
    { shape: "forked", x: "15%", y: "3%", turn: -4, size: 1.05, delay: 40 },
    { shape: "bud", x: "24%", y: "3%", turn: 18, size: 0.9, delay: 230 },
    { shape: "short", x: "99.3%", y: "38%", turn: 78, flip: true, size: 0.9, delay: 120 },
    { shape: "crooked", x: "83%", y: "97.5%", turn: 184, size: 0.95, delay: 0 },
    { shape: "short", x: "60%", y: "97.5%", turn: 196, size: 0.7, delay: 190 },
  ],
  [
    { shape: "drooping", x: "52%", y: "2%", turn: -7, flip: true, size: 1, delay: 80 },
    { shape: "forked", x: "90%", y: "3%", turn: 9, size: 1, delay: 0 },
    { shape: "bud", x: "84%", y: "3%", turn: -40, size: 1, delay: 200 },
    { shape: "crooked", x: "12%", y: "97.5%", turn: 173, flip: true, size: 0.85, delay: 50 },
    { shape: "bud", x: "71%", y: "97.5%", turn: 200, size: 0.9, delay: 160 },
  ],
]

/** On a circle a twig only needs its angle, clockwise from the top. */
function onCircle(shape: Twig["shape"], angle: number, size: number, delay: number, flip = false): Twig {
  const a = (angle * Math.PI) / 180
  return {
    shape,
    x: `${(50 + 48 * Math.sin(a)).toFixed(1)}%`,
    y: `${(50 - 48 * Math.cos(a)).toFixed(1)}%`,
    turn: angle,
    flip,
    size,
    delay,
  }
}

const ROUND_ARRANGEMENTS: Twig[][] = [
  [onCircle("forked", 28, 0.8, 0), onCircle("bud", -38, 0.95, 160, true), onCircle("short", 214, 0.75, 90)],
  [onCircle("short", -24, 0.85, 40, true), onCircle("crooked", 118, 0.7, 0), onCircle("bud", 52, 0.9, 180)],
  [onCircle("drooping", -62, 0.75, 0), onCircle("short", 152, 0.8, 110, true), onCircle("bud", 236, 0.95, 60)],
]

/** One leafy twig, 16 units to 1em, growing from the point at `x`, `y` of whatever holds it. */
export function Sprig({ shape, x, y, turn, flip, size, delay }: Twig) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={styles.twig}
      style={{ left: x, top: y, "--delay": `${delay}ms` } as CSSProperties}
    >
      <g transform={`rotate(${turn}) scale(${flip ? -size : size} ${size})`}>
        <path className={styles.stem} d={SHAPES[shape].stem} pathLength={1} />
        {SHAPES[shape].leaves.map(([lx, ly, angle, leafSize], n) => (
          <g key={n} transform={`translate(${lx} ${ly}) rotate(${angle}) scale(${leafSize})`}>
            <g className={styles.leaf} style={{ "--n": n } as CSSProperties}>
              <path className={styles.blade} d={LEAF} />
              <path className={styles.vein} d={VEIN} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  )
}

/**
 * A fine, slightly uneven border. On hover or focus a few small leafy twigs grow out of it.
 * The border stretches to any button size; the twigs follow the text size and keep their shape.
 * `arrangement` picks where they grow, so buttons near each other can differ (it repeats after 3).
 * `round` is for square icon buttons, which become circles.
 * Colours: see the variables in the CSS module.
 */
export function TwigFrame({
  arrangement = 0,
  round = false,
  className,
}: {
  arrangement?: number
  round?: boolean
  className?: string
}) {
  const arrangements = round ? ROUND_ARRANGEMENTS : ARRANGEMENTS
  return (
    <span aria-hidden="true" className={cn(styles.frame, className)}>
      {arrangements[arrangement % arrangements.length].map((twig) => (
        <Sprig key={twig.x + twig.y} {...twig} />
      ))}
      <svg viewBox={round ? "0 0 48 48" : "0 0 200 48"} preserveAspectRatio="none" className={styles.outline}>
        <path d={round ? ROUND_OUTLINE : OUTLINE} />
      </svg>
    </span>
  )
}
