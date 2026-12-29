import { ArrowRight } from "lucide-react"
import { LogoMark, Wordmark } from "@/components/brand/logo"
import { ContactButton } from "@/components/contact/contact-dialog"
import { HeroPhoto } from "@/components/home/hero-photo"
import { TwigFrame, twigButton } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"

/*
 * The photo fills the whole screen, behind the transparent navbar too, and nothing sits on the
 * animal: a small lockup top-left, and the headline and button in the dark corner bottom-right
 * (bottom-left on phones, within reach of a thumb).
 * The composition spans the screen like the navbar, and its text stops growing on large ones.
 * On scroll the photo falls behind the page a little (.hero-drift in globals.css).
 */
export function Hero({
  headline,
  imageUrl,
  imageAlt,
  imageLqip,
}: {
  headline: string
  imageUrl?: string
  imageAlt?: string
  imageLqip?: string
}) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate -mt-(--header-h) h-svh min-h-96 w-full overflow-hidden bg-ink text-white"
    >
      {/* The hero photo comes only from Site Settings; without one the dark backdrop shows. */}
      {imageUrl && (
        // Taller than the screen and held at the bottom, which keeps the photo's top edge out of view.
        <div className="hero-drift absolute inset-x-0 bottom-0 -z-20 h-[112%]">
          <HeroPhoto src={imageUrl} alt={imageAlt ?? ""} lqip={imageLqip} />
        </div>
      )}
      {/* Keeps the navbar links legible over any photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[calc(var(--header-h)+4.5rem)] bg-linear-to-b from-black/55 to-transparent"
      />
      {/* Keep the text legible over any photo. Full width, so it never shows an edge. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.85),rgb(0_0_0/0.55)_22%,transparent_48%)] [@media(min-width:48rem)_and_(min-height:32rem)]:bg-[radial-gradient(ellipse_at_top_left,rgb(0_0_0/0.45),transparent_45%),radial-gradient(ellipse_75%_50%_at_bottom_right,rgb(0_0_0/0.85),transparent)]"
      />
      <div className="@container absolute top-(--header-h) right-0 bottom-0 left-0">
        <div className="absolute top-[4%] left-[max(1rem,4cqw-0.25rem)] flex items-center select-none gap-[clamp(0.6rem,1cqw,1rem)]">
          <LogoMark draw className="will-change-transform [--draw-duration:2400ms] size-[clamp(3.5rem,6cqw+1.4rem,7rem)] shrink-0" />
          <h1
            id="hero-heading"
            className="animate-enter text-[clamp(1.05rem,2.05cqw,1.9rem)] text-mist drop-shadow-sm [animation-delay:100ms]"
          >
            <Wordmark />
          </h1>
        </div>

        <div className="absolute inset-x-[max(1.25rem,4cqw)] bottom-[max(1.5rem,5.5svh)] flex flex-col gap-[clamp(1rem,1.6cqw,1.5rem)] md:items-end md:text-right">
          {/* The client wants this on one line: it is about 21.5em long, so on phones the size follows the width. */}
          <p className="animate-enter font-display text-[min((100cqw-2.5rem)/21.8,1rem+1.45cqw,3rem)] leading-[1.15] text-balance [animation-delay:200ms]">
            {headline}
          </p>
          <div className="animate-enter [animation-delay:300ms]">
            <ContactButton
              topic="Booking a tour"
              className={cn(
                twigButton,
                "group inline-flex items-center gap-[0.5em] px-8 py-3 text-ink transition-[scale] duration-150 ease-out [--leaf:#5fc04a] [--twig-fill:var(--color-cream)] active:scale-[0.97]"
              )}
            >
              <TwigFrame arrangement={0} />
              Book Now
              <ArrowRight
                aria-hidden="true"
                className="size-[1.1em] transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5"
              />
            </ContactButton>
          </div>
        </div>
      </div>
    </section>
  )
}
