import { Fragment, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from "react"
import { Sprig, twigButton, type Twig } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"
import styles from "./twig-link.module.css"

/** Where a twig can leave each tall letter: how far across it, and how far down its line box. */
const TALL: Record<string, [x: string, y: string]> = {
  b: ["26%", "19%"],
  d: ["72%", "19%"],
  h: ["24%", "19%"],
  k: ["24%", "19%"],
  l: ["48%", "19%"],
  i: ["48%", "22%"],
  t: ["46%", "29%"],
}

// Taken in turn by the letters that get one; no two alike, so they look like chance.
const SPRIGS: Omit<Twig, "x" | "y" | "delay">[] = [
  { shape: "short", turn: -16, size: 0.5 },
  { shape: "crooked", turn: 34, flip: true, size: 0.42 },
  { shape: "bud", turn: 12, size: 0.62 },
  { shape: "forked", turn: -6, size: 0.42 },
  { shape: "short", turn: 20, flip: true, size: 0.46 },
]
// Letters to leave bare after each twig.
const GAPS = [3, 5, 2, 4]

/** How long the branch takes to reach the end; twigs start as it passes under them. */
const SWEEP_MS = 650

/** Picks a few tall letters, unevenly spaced. */
function pickLetters(text: string) {
  const picked = new Map<number, number>()
  let next = 2
  for (let i = 0; i < text.length; i++) {
    if (i < next || !TALL[text[i]]) continue
    picked.set(i, picked.size)
    next = i + GAPS[(picked.size - 1) % GAPS.length]
    if (picked.size === SPRIGS.length) break
  }
  return picked
}

/** The words and the branch under them, for the link and button below. */
function TwigWords({ text }: { text: string }) {
  const picked = pickLetters(text)
  return (
    <>
      <span className={styles.words}>
        {[...text].map((letter, i) => {
          const n = picked.get(i)
          if (n === undefined) return <Fragment key={i}>{letter}</Fragment>
          const [x, y] = TALL[letter]
          return (
            <span key={i} className="relative">
              {letter}
              <span aria-hidden="true" className={styles.sprigs}>
                <Sprig {...SPRIGS[n]} x={x} y={y} delay={Math.round((i / text.length) * SWEEP_MS) + 60} />
              </span>
            </span>
          )
        })}
      </span>
      <span aria-hidden="true" className={styles.branch}>
        {/* Thick where it starts and thinning out, with a few knots. */}
        <svg viewBox="0 0 400 10" preserveAspectRatio="none" className={styles.wood}>
          <path d="M0 3.4 C28 2.2 52 4.6 84 3.9 C92 3.7 96 2.5 101 3.6 C140 5.2 176 3.2 214 4.3 C222 4.5 226 3.4 231 4.6 C276 5.8 330 3.9 400 5 C334 5.5 282 7.2 232 6.6 C226 7.6 221 6.6 214 6.6 C172 6 138 7.8 101 6.9 C96 8 91 7 84 7 C52 7.6 26 6 0 7.2 C-1 6 -1 4.6 0 3.4 Z" />
        </svg>
        <Sprig shape="short" x="25%" y="60%" turn={176} flip size={0.42} delay={SWEEP_MS * 0.25} />
        <Sprig shape="crooked" x="58%" y="60%" turn={188} flip size={0.4} delay={SWEEP_MS * 0.58} />
        <Sprig shape="short" x="97.5%" y="50%" turn={44} size={0.5} delay={SWEEP_MS * 0.92} />
      </span>
    </>
  )
}

/**
 * A link whose underline is a small branch: on hover or focus it grows along under the words, the
 * letters light up as it passes, and a few twigs with green leaves sprout from the tall ones.
 * Colours: --twig and --leaf, see the CSS module.
 */
export function TwigLink({ children, className, ...props }: { children: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...props} className={cn(twigButton, styles.link, className)}>
      <TwigWords text={children} />
    </a>
  )
}

/** The same for an action on the page. */
export function TwigTextButton({
  children,
  className,
  ...props
}: { children: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...props} className={cn(twigButton, styles.link, className)}>
      <TwigWords text={children} />
    </button>
  )
}
