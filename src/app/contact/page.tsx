import type { Metadata } from "next"
import { ContactButton } from "@/components/contact/contact-dialog"
import { JsonLd } from "@/components/json-ld"
import { PageBreadcrumb } from "@/components/page-breadcrumb"
import { PageHeading } from "@/components/page-heading"
import { iconFor } from "@/components/site/social-icons"
import { TwigFrame, twigButton, twigSolid } from "@/components/ui/twig-frame"
import { getContact, getSiteSettings } from "@/data/site"
import { ORGANIZATION_ID, absoluteUrl, pageAlternates, pageOpenGraph } from "@/lib/seo"
import { cn } from "@/lib/utils"

const DESCRIPTION =
  "Get in touch with The Nature Club to book a photography tour, plan a custom trip or ask about prints and licensing."

const REGION_NAMES = new Intl.DisplayNames(["en"], { type: "region" })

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
  const { email, address, socialLinks } = getContact(await getSiteSettings())

  return (
    <main className="px-gutter py-section">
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
      <PageBreadcrumb
        className="mx-auto mb-8 max-w-400"
        items={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
      />
      <PageHeading
        title="Contact"
        subtitle="Book a tour, plan a custom trip or just say hello"
        className="mx-auto mb-[clamp(2.5rem,5vw,4rem)] max-w-400"
      />

      <div className="text-center">
        {/* A gold rule draws out from the left on hover instead of a hard underline. */}
        <a
          href={`mailto:${email}`}
          className="relative inline-block font-serif text-[clamp(1.1rem,0.6rem+2.4vw,2.5rem)] break-all transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 after:ease-out-strong hover:after:scale-x-100"
        >
          {email}
        </a>
        <div className="mt-8">
          <ContactButton
            className={cn(
              twigButton,
              twigSolid,
              "inline-flex items-center px-8 py-3 transition-[scale] duration-150 ease-out active:scale-[0.97]"
            )}
          >
            <TwigFrame arrangement={2} />
            Send a message
          </ContactButton>
        </div>
      </div>

      <div className="mx-auto mt-[clamp(3rem,6vw,5rem)] grid max-w-3xl grid-cols-1 gap-10 border-t border-line pt-[clamp(2.5rem,5vw,4rem)] text-center md:auto-cols-fr md:grid-flow-col md:gap-8">
        {socialLinks.length > 0 && (
          <section aria-labelledby="social-heading">
            <h2 id="social-heading" className="font-serif text-[clamp(1.1rem,0.9rem+0.8vw,1.5rem)]">
              Get Social
            </h2>
            <ul className="mt-4 flex flex-wrap justify-center gap-3">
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
                        twigSolid,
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

        <section aria-labelledby="location-heading">
          <h2 id="location-heading" className="font-serif text-[clamp(1.1rem,0.9rem+0.8vw,1.5rem)]">
            Location
          </h2>
          <address className="mt-4 text-sm leading-7 not-italic text-ink/75 sm:text-base">
            {address.locality}, {address.region}
            <br />
            {REGION_NAMES.of(address.country) ?? address.country}
          </address>
        </section>
      </div>
    </main>
  )
}
