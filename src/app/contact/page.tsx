import type { Metadata } from "next"
import { ContactButton } from "@/components/contact/contact-dialog"
import { HeroPhoto } from "@/components/home/hero-photo"
import { JsonLd } from "@/components/json-ld"
import { PageBreadcrumb } from "@/components/page-breadcrumb"
import { iconFor } from "@/components/site/social-icons"
import { TwigFrame, twigButton, twigLight } from "@/components/ui/twig-frame"
import { TwigLink } from "@/components/ui/twig-link"
import { countryName, formatTime, getContact, getSiteSettings } from "@/data/site"
import { ORGANIZATION_ID, absoluteUrl, pageAlternates, pageOpenGraph } from "@/lib/seo"
import { cn } from "@/lib/utils"

const DESCRIPTION =
  "Get in touch with The Nature Club to book a photography tour, plan a custom trip or ask about prints and licensing."

const PHOTO = {
  src: "/photos/snow-leopard",
  alt: "A snow leopard walking across a mountainside at dusk",
  lqip: "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADwAwCdASoUAA0APu1iqU2ppaQiMAgBMB2JQBadBDwsJanrzw0fxcAAAP7w0AYSZVDN0vQOfT99P1oDkDTsaoVFw7LGqi2CDPZVSn9jUaFBvvyUWUYAAA==",
}

const DETAIL_HEADING = "font-serif text-[clamp(1.05rem,0.95rem+0.4vw,1.35rem)] text-white"

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return {
    title: "Contact",
    description: DESCRIPTION,
    alternates: pageAlternates("/contact"),
    openGraph: pageOpenGraph({
      path: "/contact",
      title: "Contact",
      description: DESCRIPTION,
      image: settings?.heroImageUrl,
      imageAlt: settings?.heroImageAlt,
    }),
  }
}

export default async function ContactPage() {
  const { email, address, hours, socialLinks } = getContact(await getSiteSettings())

  return (
    // One full screen of photo, behind the transparent navbar too. Everything sits in the night sky,
    // above the leopard.
    <main className="relative isolate -mt-(--header-h) min-h-[max(100svh,38rem)] portrait:min-h-[max(100svh,49rem)] overflow-hidden bg-[#061639] px-gutter pt-(--header-h) pb-12 text-mist">
      <JsonLd
        data={[
          {
            "@type": "ContactPage",
            "@id": absoluteUrl("/contact"),
            url: absoluteUrl("/contact"),
            name: "Contact The Nature Club",
            description: DESCRIPTION,
            about: { "@id": ORGANIZATION_ID },
          },
        ]}
      />
      {/* On upright screens the photo fills only the lower part, so more of the leopard fits across;
          its sky fades into the same blue above. */}
      <div className="absolute inset-0 -z-20 portrait:top-auto portrait:h-[68%] portrait:mask-[linear-gradient(transparent,black_35%)]">
        <HeroPhoto {...PHOTO} className="object-[50%_40%] portrait:object-[25%_50%]" />
      </div>
      {/* Keeps the navbar links legible. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[calc(var(--header-h)+4.5rem)] bg-linear-to-b from-black/40 to-transparent"
      />

      <PageBreadcrumb
        tone="dark"
        items={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      <div className="mt-[clamp(1rem,3svh,2.5rem)] grid gap-x-12 gap-y-[clamp(2rem,4svh,3.5rem)] lg:grid-cols-[1fr_auto]">
        <div>
          <h1 className="animate-enter font-display text-[clamp(2.25rem,1.6rem+2.6vw,3.5rem)] leading-tight text-white">
            Contact
          </h1>
          <p className="mt-2 animate-enter text-[clamp(1rem,0.9rem+0.4vw,1.2rem)] text-balance text-mist/80 [animation-delay:100ms]">
            Book a tour, plan a custom trip or just say hello
          </p>
          <p className="mt-[clamp(1.25rem,3svh,2.25rem)] animate-enter [animation-delay:200ms]">
            <TwigLink
              href={`mailto:${email}`}
              className="font-serif text-[clamp(1.25rem,0.9rem+1.2vw,2rem)] break-all text-white [--leaf:#5fc04a] [--twig:var(--color-bark-light)]"
            >
              {email}
            </TwigLink>
          </p>
          <div className="mt-[clamp(1.25rem,3svh,2.25rem)] animate-enter [animation-delay:300ms]">
            <ContactButton
              className={cn(
                twigButton,
                twigLight,
                "inline-flex items-center px-8 py-3 transition-[scale] duration-150 ease-out active:scale-[0.97]"
              )}
            >
              <TwigFrame arrangement={2} />
              Send a message
            </ContactButton>
          </div>
        </div>

        {/* Phones: location and social on the left, the taller list of hours beside them. */}
        <div className="grid animate-enter grid-cols-[auto_auto] grid-rows-[auto_1fr] justify-between gap-x-6 gap-y-6 text-sm [animation-delay:400ms] sm:flex sm:justify-start sm:gap-x-[clamp(2.5rem,4vw,5rem)] sm:text-base lg:pt-4">
          <section aria-labelledby="location-heading">
            <h2 id="location-heading" className={DETAIL_HEADING}>
              Location
            </h2>
            <address className="mt-3 leading-7 text-mist/80 not-italic">
              {address.locality}, {address.region}
              <br />
              {countryName(address.country)}
            </address>
          </section>

          <section aria-labelledby="hours-heading" className="row-span-2">
            <h2 id="hours-heading" className={DETAIL_HEADING}>
              Business Hours
            </h2>
            <dl className="mt-3 grid grid-cols-[auto_auto] justify-start gap-x-4 leading-7 text-mist/80">
              {hours.map(({ day, opens, closes }) => (
                <div key={day} className="col-span-2 grid grid-cols-subgrid">
                  <dt>{day}</dt>
                  <dd className="whitespace-nowrap">
                    {formatTime(opens)} – {formatTime(closes)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {socialLinks.length > 0 && (
            <section aria-labelledby="social-heading">
              <h2 id="social-heading" className={DETAIL_HEADING}>
                Get Social
              </h2>
              <ul className="mt-4 flex flex-wrap gap-3">
                {socialLinks.map((link, i) => {
                  const Icon = iconFor(link.platform)
                  return (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer me"
                        aria-label={`The Nature Club on ${link.platform}`}
                        className={cn(
                          twigButton,
                          twigLight,
                          "flex size-10 items-center justify-center transition-[scale] duration-150 ease-out active:scale-[0.97]"
                        )}
                      >
                        <TwigFrame round arrangement={i} />
                        <Icon className="size-4" aria-hidden="true" />
                      </a>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    </main>
  )
}
