import { ArrowRight } from "lucide-react"
import { LogoMark, Wordmark } from "@/components/brand/logo"
import { ContactButton } from "@/components/contact/contact-dialog"
import { HeroPhoto } from "@/components/home/hero-photo"
import { TwigFrame, twigButton } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"

/*
 * Mirrors thenatureclub.in: the composition never reflows, it scales.
 * The photo fills the whole screen. The lockup sits top-left and the tagline bottom-right.
 * Like the original, the photo bleeds edge to edge but the composition stops
 * growing at 1440px and stays centred.
 * The photo also runs up behind the transparent navbar; the composition starts below it.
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
      {imageUrl && <HeroPhoto src={imageUrl} alt={imageAlt ?? ""} lqip={imageLqip} />}
      {/* Keeps the navbar links legible over any photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[calc(var(--header-h)+4.5rem)] bg-linear-to-b from-black/55 to-transparent"
      />
      {/* Keep both text corners legible over any photo. Full width, so it never shows an edge. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(0,0,0,0.6),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(0,0,0,0.55),transparent_55%)]"
      />
      <div className="@container absolute top-(--header-h) right-0 bottom-0 left-0 mx-auto max-w-360">
        <div className="absolute top-[14%] left-[clamp(0.5rem,14cqw-4rem,12%)] flex items-center gap-[1.2cqw]">
          <LogoMark draw className="will-change-transform [--draw-duration:2400ms] size-[calc(9cqw+2rem)] max-h-56 max-w-56 shrink-0" />
          <h1
            id="hero-heading"
            className="animate-enter text-[clamp(1rem,3cqw,4rem)] text-mist drop-shadow-sm [animation-delay:100ms]"
          >
            <Wordmark />
          </h1>
        </div>

        {/* Sized so the headline stays on one line; a much longer one from Site Settings can still wrap. */}
        <div className="absolute top-[60%] right-[3%] w-max max-w-[94%]">
          <p className="animate-enter font-display text-[clamp(0.65rem,2.25cqw+0.25rem,3.25rem)] leading-[1.2] [animation-delay:200ms]">
            {headline}
          </p>
          <div className="mt-[1.6cqw] animate-enter [animation-delay:300ms]">
            <ContactButton
              topic="Booking a tour"
              className={cn(
                twigButton,
                "group inline-flex items-center gap-[0.5em] px-[clamp(0.9rem,1.7cqw,1.7rem)] py-[clamp(0.35rem,0.7cqw,0.7rem)] text-[clamp(0.65rem,0.5rem+0.4cqw,0.95rem)] transition-[scale] duration-150 ease-out [--leaf:#5fc04a] [--twig-fill:rgb(0_0_0/0.55)] active:scale-[0.97]"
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
