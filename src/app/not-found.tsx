import type { Metadata } from "next"
import Link from "next/link"
import { PageHeading } from "@/components/page-heading"
import { TwigFrame, twigButton } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
}

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Stories", href: "/blogs" },
  { label: "Gallery", href: "/gallery" },
]

export default function NotFound() {
  return (
    <main className="px-[clamp(1rem,4vw,6rem)] py-[clamp(4rem,12vw,9rem)] text-center">
      <PageHeading title="Page not found" subtitle="This trail doesn’t lead anywhere — try one of these instead." />
      <nav aria-label="Site pages" className="mt-10">
        <ul className="flex flex-wrap justify-center gap-6">
          {LINKS.map((link, i) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(twigButton, "inline-flex px-6 py-2.5 text-sm transition-[scale] duration-150 ease-out active:scale-[0.97]")}
              >
                <TwigFrame arrangement={i} />
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  )
}
