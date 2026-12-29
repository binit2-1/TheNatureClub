import Image from "next/image"
import type { Exhibit, ExhibitPhoto } from "@/data/exhibits"
import { SeasonTree } from "@/components/home/season-tree"
import { Reveal } from "@/components/reveal"
import { cn } from "@/lib/utils"

// Photos run up to three per row; a "wide" photo takes a row to itself.
function toRows(photos: ExhibitPhoto[]) {
  const rows: ExhibitPhoto[][] = []
  let current: ExhibitPhoto[] = []
  for (const photo of photos) {
    if (photo.wide) {
      if (current.length) rows.push(current)
      rows.push([photo])
      current = []
    } else {
      current.push(photo)
      if (current.length === 3) {
        rows.push(current)
        current = []
      }
    }
  }
  if (current.length) rows.push(current)
  return rows
}

// Same proportions as the live site: portrait in threes, landscape in twos, panoramic alone.
// Sizes are in container units so the layout stops growing past 1440px, as on the original.
const ROW_LAYOUT: Record<number, { grid: string; aspect: string; sizes: string }> = {
  1: { grid: "grid-cols-1", aspect: "aspect-[2/1]", sizes: "(min-width: 1440px) 1210px, (min-width: 768px) 84vw, 94vw" },
  2: { grid: "grid-cols-2", aspect: "aspect-[5/4]", sizes: "(min-width: 1440px) 582px, (min-width: 768px) 41vw, 47vw" },
  3: { grid: "grid-cols-3", aspect: "aspect-[4/5]", sizes: "(min-width: 1440px) 373px, (min-width: 768px) 26vw, 31vw" },
}

// A soft patch of the background colour, so words stay readable where the tree passes behind them.
const CLEARING =
  "relative z-0 before:absolute before:inset-0 before:-z-10 before:bg-(--tint,var(--color-cream)) before:opacity-80 before:shadow-[0_0_0.6em_0.45em_var(--tint,var(--color-cream))]"
// The same for headings, which cross the thickest branch: an oval mist that fades out all around.
const MIST =
  "relative z-0 before:absolute before:-inset-x-[22%] before:-inset-y-[75%] before:-z-10 before:bg-[radial-gradient(closest-side,var(--tint,var(--color-cream))_35%,transparent)] before:opacity-90"

function Photo({
  photo,
  aspect,
  sizes,
  delay,
}: {
  photo: ExhibitPhoto
  aspect: string
  sizes: string
  delay: number
}) {
  return (
    <Reveal as="figure" delay={delay} className="group">
      <div className={cn("relative overflow-hidden bg-line", aspect)}>
        <Image
          src={photo.imageUrl}
          alt={photo.alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-out-strong motion-safe:group-hover:scale-[1.03]"
        />
      </div>
      <figcaption className={cn("mt-[0.9cqw] w-fit leading-tight", CLEARING)}>
        <h3 className="text-[clamp(0.62rem,1.5cqw,1.5rem)] font-bold">“{photo.title}”</h3>
        {photo.caption && (
          <p className="mt-0.5 text-[clamp(0.55rem,1.25cqw,1.25rem)] text-ink/85">
            {photo.caption}
          </p>
        )}
      </figcaption>
    </Reveal>
  )
}

export function Exhibits({ items }: { items: Exhibit[] }) {
  const sections = items.map((exhibit) => {
    const headingId = `${exhibit.slug}-heading`
    return (
      <section
        key={exhibit.id}
        id={exhibit.slug}
        aria-labelledby={headingId}
        data-season={exhibit.season ?? ""}
        className="relative"
      >
        <div className="@container mx-auto max-w-360">
          <div className="px-[clamp(0.75rem,3.6cqw,6rem)] py-[clamp(1.75rem,8cqw,7.5rem)] md:px-[8cqw]">
            <Reveal
              as="h2"
              id={headingId}
              className={cn("mx-auto w-fit text-center font-display text-[clamp(1.05rem,3.4cqw,3.25rem)]", MIST)}
            >
              {exhibit.title}
            </Reveal>
            {exhibit.description && <p className="sr-only">{exhibit.description}</p>}

            <div className="mt-[clamp(1rem,4cqw,4rem)] space-y-[clamp(1.25rem,4.5cqw,4.5rem)]">
              {toRows(exhibit.photos).map((row) => {
                const layout = ROW_LAYOUT[row.length]
                return (
                  <div key={row[0].id} className={cn("grid gap-[clamp(0.75rem,3.2cqw,3.5rem)]", layout.grid)}>
                    {row.map((photo, j) => (
                      <Photo
                        key={photo.id}
                        photo={photo}
                        aspect={layout.aspect}
                        sizes={layout.sizes}
                        delay={j * 80}
                      />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>
    )
  })
  return <SeasonTree seasons={items.map((exhibit) => exhibit.season ?? "")}>{sections}</SeasonTree>
}
