import { Reveal } from "@/components/reveal"
import { Marquee } from "@/components/ui/marquee"
import type { Testimonial } from "@/data/site"

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="overflow-hidden bg-slate py-[clamp(2.5rem,7vw,6rem)] text-mist"
    >
      <Reveal
        as="h2"
        id="testimonials-heading"
        className="px-gutter text-center font-serif text-[clamp(1.5rem,1rem+2.4vw,3.1rem)]"
      >
        What Our Guests Say
      </Reveal>
      <div className="mt-[clamp(2rem,4vw,3.5rem)]">
        <Marquee label="reviews" items={items.map((t) => ({ id: t.id, content: <Review {...t} /> }))} />
      </div>
    </section>
  )
}

function Review({ quote, name, place }: Testimonial) {
  return (
    <figure className="flex w-[min(82vw,27rem)] flex-col rounded-sm bg-cream p-[clamp(1.25rem,2vw,1.75rem)] text-ink">
      <svg viewBox="0 0 32 24" aria-hidden="true" className="h-6 w-8 shrink-0 fill-gold">
        <path d="M0 24V13.6C0 6 4.4 1.4 12.6 0l1 3.4C9.4 4.8 7.2 7.2 7 11h6.4v13zM18.4 24V13.6C18.4 6 22.8 1.4 31 0l1 3.4c-4.2 1.4-6.4 3.8-6.6 7.6h6.4v13z" />
      </svg>
      <blockquote className="mt-4 leading-relaxed">
        <p>{quote}</p>
      </blockquote>
      <figcaption className="mt-auto pt-6 text-sm">
        <cite className="block text-base font-bold not-italic">{name}</cite>
        {place && <span className="text-ink/65">{place}</span>}
      </figcaption>
    </figure>
  )
}
