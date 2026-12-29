import type { ReactNode, RefObject } from "react"
import { X } from "lucide-react"
import { TwigFrame, twigButton } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"

/** Modal shell shared by the contact and feedback forms. Open it with `ref.current?.showModal()`. */
export function FormDialog({
  ref,
  titleId,
  title,
  eyebrow,
  closeLabel,
  children,
}: {
  ref: RefObject<HTMLDialogElement | null>
  titleId: string
  title: string
  eyebrow?: string
  closeLabel: string
  children: ReactNode
}) {
  const close = () => ref.current?.close()

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Clicks on the ::backdrop land on the <dialog> itself.
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      data-lenis-prevent
      className={cn(
        // Fixed even while closing, so the exit fade doesn't jump to the top of the page.
        "fixed inset-0 m-auto w-[min(100%-2rem,36rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-sm bg-cream text-ink shadow-2xl",
        // Enter/exit: fade and lift; the backdrop fades with it.
        "opacity-0 transition-[opacity,translate,overlay,display] transition-discrete duration-300 ease-out-strong motion-safe:translate-y-4",
        "open:translate-y-0 open:opacity-100 starting:open:opacity-0 motion-safe:starting:open:translate-y-4",
        "backdrop:bg-ink/0 backdrop:backdrop-blur-none backdrop:transition-[background-color,backdrop-filter,overlay,display] backdrop:transition-discrete backdrop:duration-300",
        "open:backdrop:bg-ink/70 open:backdrop:backdrop-blur-sm starting:open:backdrop:bg-ink/0 starting:open:backdrop:backdrop-blur-none"
      )}
    >
      <div className="relative px-[clamp(1.25rem,5vw,2.75rem)] py-[clamp(1.75rem,5vw,2.75rem)]">
        <div className="absolute top-4 right-4">
          <button
            type="button"
            onClick={close}
            aria-label={closeLabel}
            className={cn(
              twigButton,
              "flex size-9 items-center justify-center text-xs text-stone transition-[color,scale] duration-150 ease-out hover:text-ink active:scale-[0.97]"
            )}
          >
            <TwigFrame round arrangement={1} />
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <header className="text-center">
          {eyebrow && <p className="text-xs font-bold tracking-[0.25em] text-stone uppercase">{eyebrow}</p>}
          <h2
            id={titleId}
            className="mt-2 font-display text-[clamp(1.5rem,1.1rem+1.6vw,2.1rem)] leading-tight"
          >
            {title}
          </h2>
          <div aria-hidden="true" className="mx-auto mt-4 h-px w-12 bg-gold" />
        </header>

        {children}
      </div>
    </dialog>
  )
}
