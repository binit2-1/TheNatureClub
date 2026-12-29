"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogoMark } from "@/components/brand/logo"
import { MobileMenu } from "@/components/site/mobile-menu"
import type { SocialLink } from "@/data/site"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Blogs", href: "/blogs" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
]

// A gold rule under the link grows from its centre on hover and stays put on the current page.
const LINK_CLASS = cn(
  "relative flex items-center px-[clamp(0.35rem,1.6vw,1.25rem)] text-[clamp(0.75rem,0.55rem+0.9vw,1rem)] whitespace-nowrap text-navy/75 transition-colors duration-200 hover:text-ink",
  // The delay keeps the colour steady until the bar has slid out of sight.
  "group-data-hidden/header:delay-300 group-data-over-hero/header:text-white/85 group-data-over-hero/header:hover:text-white",
  "after:absolute after:inset-x-[clamp(0.35rem,1.6vw,1.25rem)] after:bottom-3 after:h-px after:scale-x-0 after:bg-gold after:transition-transform after:duration-200 after:ease-out-strong hover:after:scale-x-100"
)

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** "top": at the top of the page. "hidden": scrolling down. "shown": scrolling back up. */
type BarState = "top" | "hidden" | "shown"

// Ignore jitter smaller than this when deciding which way the page is moving.
const MIN_SCROLL = 4

let barState: BarState = "top"
let lastY = 0

function scrollPosition() {
  // Clamped so the rubber-band bounce at either end on iOS doesn't count as a change of direction.
  const max = document.documentElement.scrollHeight - window.innerHeight
  return Math.max(0, Math.min(window.scrollY, max))
}

function subscribeToScroll(onChange: () => void) {
  lastY = scrollPosition()
  barState = lastY <= 8 ? "top" : "shown"

  const onScroll = () => {
    const y = scrollPosition()
    if (y <= 8) barState = "top"
    else if (y > lastY + MIN_SCROLL) barState = "hidden"
    else if (y < lastY - MIN_SCROLL) barState = "shown"
    else return
    lastY = y
    onChange()
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  return () => window.removeEventListener("scroll", onScroll)
}

function useBarState() {
  return useSyncExternalStore(
    subscribeToScroll,
    () => barState,
    () => "top" as const
  )
}

// The bar has no background at the top of a page. It slides away while scrolling down and comes
// back on a cream background as soon as you scroll up.
// From md up the links sit inline and scale with the viewport; below that they fold into a menu.
export function SiteHeader({ socialLinks }: { socialLinks: SocialLink[] }) {
  const pathname = usePathname()
  const onHome = pathname === "/"
  const state = useBarState()

  return (
    <header
      // Light links while the bar sits on the home page's dark photo.
      data-over-hero={(onHome && state === "top") || undefined}
      data-hidden={state === "hidden" || undefined}
      className={cn(
        "group/header fixed inset-x-0 top-0 z-40 h-(--header-h) transition-[translate] duration-300 ease-in-out motion-reduce:transition-none",
        // Tabbing into the hidden bar brings it back. The extra 1rem clears its shadow.
        "data-hidden:not-has-focus-visible:-translate-y-[calc(100%+1rem)]"
      )}
    >
      {/* The cream background, on its own layer so it can roll down from the top edge (and back up).
          It fills in only once the bar is out of sight, so leaving the top shows no flash of cream. */}
      <div
        aria-hidden="true"
        className={cn(
          "header-elevate absolute inset-0 -z-10 origin-top border-b border-ink/10 bg-cream transition-transform duration-400 ease-out-strong motion-reduce:transition-none",
          state === "top" && "scale-y-0",
          state === "hidden" && "delay-300 duration-0"
        )}
      />
      <div className="flex h-full items-stretch justify-between gap-2">
        <Link
          href="/"
          aria-label="The Nature Club — home"
          className={cn(
            "group flex shrink-0 items-center gap-2 pl-[clamp(0.5rem,2vw,1.5rem)]",
            // The hero carries the full lockup, so the bar's logo only arrives once it scrolls away.
            onHome && "header-logo-reveal invisible"
          )}
        >
          <LogoMark className="size-[clamp(1.6rem,4vw,2.1rem)] transition-transform duration-500 ease-out-strong group-hover:rotate-[-8deg]" />
          <span className="hidden font-serif text-sm font-bold tracking-tight lg:inline">
            The Nature Club.
          </span>
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 items-stretch md:flex">
          <ul className="flex items-stretch">
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href)
              return (
                <li key={link.label} className="flex">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      LINK_CLASS,
                      active &&
                        "text-ink after:scale-x-100 group-data-over-hero/header:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <MobileMenu
          links={NAV_LINKS}
          isActive={(href) => isActive(pathname, href)}
          socialLinks={socialLinks}
        />
      </div>
    </header>
  )
}
