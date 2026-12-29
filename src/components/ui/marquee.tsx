import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"
import styles from "./marquee.module.css"

/** Enough items per loop to fill very wide screens. */
const MIN_PER_LOOP = 8

/**
 * A row that drifts left in an endless loop. It stops under the mouse, or while pressed on touch.
 */
export function Marquee({
  items,
  secondsPerItem = 9,
}: {
  items: { id: string; content: ReactNode }[]
  secondsPerItem?: number
}) {
  const perLoop = Math.ceil(MIN_PER_LOOP / items.length) * items.length

  return (
    <div className={styles.viewport}>
      <ul
        className={styles.track}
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
  )
}
