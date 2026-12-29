"use client"

import { useState, type CSSProperties, type ReactNode } from "react"
import { Pause, Play } from "lucide-react"
import { TwigFrame, twigButton } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"
import styles from "./marquee.module.css"

/** Enough items per loop to fill very wide screens. */
const MIN_PER_LOOP = 8

/**
 * A row that drifts left in an endless loop. It stops under the mouse and has a pause button,
 * since touch and keyboard users can't hover. `label` names what is moving, e.g. "reviews".
 */
export function Marquee({
  items,
  label,
  secondsPerItem = 9,
}: {
  items: { id: string; content: ReactNode }[]
  label: string
  secondsPerItem?: number
}) {
  const [paused, setPaused] = useState(false)
  const perLoop = Math.ceil(MIN_PER_LOOP / items.length) * items.length
  const Icon = paused ? Play : Pause

  return (
    <>
      <div className={styles.viewport}>
        <ul
          className={styles.track}
          data-paused={paused || undefined}
          style={{ "--duration": `${perLoop * secondsPerItem}s` } as CSSProperties}
        >
          {Array.from({ length: perLoop * 2 }, (_, i) => {
            const item = items[i % items.length]
            const isCopy = i >= items.length
            return (
              <li key={`${item.id}-${i}`} aria-hidden={isCopy || undefined} className={cn(styles.item, isCopy && styles.copy)}>
                {item.content}
              </li>
            )
          })}
        </ul>
      </div>
      <div className={cn(styles.control, "mt-[clamp(2rem,4vw,3rem)] flex justify-center")}>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={`${paused ? "Play" : "Pause"} moving ${label}`}
          className={cn(
            twigButton,
            "flex size-11 items-center justify-center text-sm text-mist/80 transition-[color,scale] duration-150 ease-out [--leaf:#8be06f] [--twig:var(--color-bark-light)] hover:text-mist active:scale-[0.97]"
          )}
        >
          <TwigFrame round arrangement={0} />
          <Icon aria-hidden="true" className="size-4 fill-current" strokeWidth={1.5} />
        </button>
      </div>
    </>
  )
}
