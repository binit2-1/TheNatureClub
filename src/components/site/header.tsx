"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useNavLine } from "@/components/site/nav-line"
import { SiteMenu } from "@/components/site/site-menu"
import type { SocialLink } from "@/data/site"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Blogs", href: "/blogs" },
  { label: "Gallery", href: "/gallery" },
]
// On larger screens Contact is in the menu instead of the bar; phones have every link there.
const MENU_LINKS = [...NAV_LINKS, { label: "Contact", href: "/contact" }]

// Pages that open with a full-screen dark photo behind the bar.
const PHOTO_PAGES = ["/", "/contact"]

const LINK_CLASS = cn(
  "relative flex items-center px-[clamp(0.6rem,1.75vw,1.5625rem)] text-[clamp(1rem,0.8rem+0.45vw,1.2rem)] font-semibold tracking-[0.035em] whitespace-nowrap uppercase text-navy/75 transition-colors duration-200 hover:text-ink",
  // The delay keeps the colour steady until the bar has slid out of sight.
  "group-data-hidden/header:delay-300 group-data-over-hero/header:text-white/85 group-data-over-hero/header:hover:text-white"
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
// From md up the links sit at the right, 50px apart on wide screens, with the menu button after them;
// on smaller screens there is only the menu button.
export function SiteHeader({ socialLinks }: { socialLinks: SocialLink[] }) {
  const pathname = usePathname()
  const overPhoto = PHOTO_PAGES.includes(pathname)
  const state = useBarState()
  const { navRef, lineRef, navHandlers } = useNavLine(pathname)

  return (
    <header
      // Light links while the bar sits on the photo.
      data-over-hero={(overPhoto && state === "top") || undefined}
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
      <div className="flex h-full items-stretch">
        <nav
          ref={navRef}
          aria-label="Main"
          {...navHandlers}
          className="relative ml-auto hidden md:flex"
        >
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
                      active && "text-ink group-data-over-hero/header:text-white"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
          <span
            ref={lineRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-[calc(50%+0.95rem)] left-0 h-px w-px origin-left bg-gold opacity-0 duration-300 ease-out-strong data-ready:transition-[transform,opacity] motion-reduce:transition-none"
          />
        </nav>

        <SiteMenu
          links={MENU_LINKS}
          isActive={(href) => isActive(pathname, href)}
          socialLinks={socialLinks}
        />
      </div>
    </header>
  )
}
