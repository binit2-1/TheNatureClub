"use client"

import { useCallback, useRef, useState, type CSSProperties } from "react"
import Link from "next/link"
import { MenuTree } from "@/components/site/menu-tree"
import { iconFor } from "@/components/site/social-icons"
import type { SocialLink } from "@/data/site"
import { loadBark } from "@/lib/bark"
import { cn } from "@/lib/utils"

type NavLink = { label: string; href: string }

// Stagger index for the panel's contents (see .menu-item in globals.css).
const item = (i: number) => ({ "--i": i }) as CSSProperties

// How long the panel takes to slide in (see .menu-panel in globals.css); the tree starts just before.
const OPEN_MS = 700
const CLOSE_MS = 450

/**
 * The hamburger and its menu: a dark forest that slides in from the right over three quarters of the
 * screen, with a tree growing along its edge. The page stays visible beside it; clicking there closes it.
 * A modal <dialog> gives focus trapping, Escape to close and page inertness for free.
 */
export function SiteMenu({
  links,
  isActive,
  socialLinks,
}: {
  links: NavLink[]
  isActive: (href: string) => boolean
  socialLinks: SocialLink[]
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closing = useRef<Animation | null>(null)
  const [open, setOpen] = useState(false)

  const show = () => {
    dialogRef.current?.showModal()
    setOpen(true)
  }

  /*
   * Slide back out to the right, then close. Driven by WAAPI rather than CSS exit transitions: those
   * rely on transition-behavior for display/overlay, which not every browser supports.
   */
  const close = useCallback(() => {
    const dialog = dialogRef.current
    const panel = panelRef.current
    if (!dialog?.open || !panel || closing.current) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const slide = panel.animate(
      reduce
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ translate: getComputedStyle(panel).translate }, { translate: "100vw 0" }],
      { duration: reduce ? 200 : CLOSE_MS, easing: reduce ? "ease" : "cubic-bezier(0.4, 0, 0.7, 0.2)", fill: "forwards" }
    )
    // The dimmed page clears at the same time.
    dialog.dataset.closing = ""
    closing.current = slide
    slide.finished
      .then(() => dialog.close())
      .catch(() => {}) // cancelled
      .finally(() => {
        slide.cancel()
        delete dialog.dataset.closing
        closing.current = null
      })
  }, [])

  return (
    <>
      <button
        type="button"
        onClick={show}
        // Prepared as soon as someone reaches for the button, so the tree can start with the menu.
        onPointerEnter={() => void loadBark()}
        onFocus={() => void loadBark()}
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu"
        className="group ml-auto flex w-(--menu-button-w) shrink-0 items-center justify-center text-navy/75 transition-colors duration-200 group-data-hidden/header:delay-300 group-data-over-hero/header:text-white/85 hover:text-ink group-data-over-hero/header:hover:text-white md:ml-0"
      >
        <svg viewBox="0 0 30 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="h-5.5 w-7.5 overflow-visible">
          {/* Three slightly uneven strokes, like the twig buttons; hovering opens a leaf on the middle one. */}
          <path d="M2 3.4 C9 2.5 18 3.9 28 2.9" />
          <path d="M2 11 C10 11.7 16 10.4 22 11" />
          <path d="M2 18.7 C11 18 19 19.4 28 18.5" />
          <path
            d="M22 11 C23 7.6 26.4 6.6 29 7.4 C28.4 10.4 25.6 12.2 22 11 Z"
            className="origin-[22px_11px] scale-0 fill-leaf stroke-none transition-[scale] duration-300 ease-out-strong group-hover:scale-100 group-focus-visible:scale-100"
          />
        </svg>
      </button>

      <dialog
        ref={dialogRef}
        id="site-menu"
        aria-label="Menu"
        data-lenis-prevent
        // Escape: run the same slide-out instead of the browser's instant close.
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClose={() => setOpen(false)}
        // The panel covers only part of the dialog; the rest shows the page.
        onClick={(e) => {
          if (e.target === e.currentTarget) close()
        }}
        // Clipped rather than hidden, or focusing the button inside would scroll the panel sideways.
        // Explicitly fixed, so it can never fall back to the non-modal position: absolute.
        className="menu-dialog fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent text-mist"
      >
        <div ref={panelRef} className="menu-panel absolute inset-y-0 right-0 w-3/4">
          <div aria-hidden="true" className="menu-forest absolute inset-0" />
          {/* Covers the strip of page (a third of the panel's width) and as much of the panel, for its twigs. */}
          {open && <MenuTree delay={OPEN_MS * 0.6} stand={0.5} room={0.5} className="-left-1/3 w-2/3" />}

          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="group absolute top-0 right-0 z-10 flex h-(--header-h) w-(--menu-button-w) items-center justify-center text-mist/80 transition-colors duration-200 hover:text-white"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="size-6 transition-transform duration-300 ease-out-strong group-hover:rotate-90">
              <path d="M4 4.4 C9 9.6 14.6 14 20 19.8" />
              <path d="M19.7 4 C14.8 9.2 9.4 14.4 4.2 20" />
            </svg>
          </button>

          {/* Larger screens have the other links in the bar, so only Contact is left for the menu.
              The left padding clears the tree's twigs. */}
          <nav aria-label="Menu" className="absolute inset-0 hidden items-center pr-gutter pl-[27%] md:flex">
            <Link
              href="/contact"
              onClick={close}
              aria-current={isActive("/contact") ? "page" : undefined}
              className="menu-item font-display text-[clamp(2.25rem,1.25rem+2.8vw,4.5rem)] tracking-[0.08em] uppercase hover:text-gold"
              style={item(0)}
            >
              Contact
            </Link>
          </nav>

          {/* Phones have no links in the bar, so they keep them here. */}
          <nav aria-label="Main" className="absolute right-0 bottom-0 px-6 pb-8 text-right md:hidden">
            <ul className="flex flex-col items-end gap-3">
              {links.map((link, i) => {
                const active = isActive(link.href)
                return (
                  <li key={link.href} className="menu-item" style={item(i)}>
                    <Link
                      href={link.href}
                      onClick={close}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-block py-1 font-display text-xl tracking-[0.12em] uppercase transition-colors duration-200 active:scale-[0.97]",
                        active ? "text-gold" : "text-mist/90 hover:text-white"
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            {socialLinks.length > 0 && (
              <ul className="menu-item mt-4 -mr-2.5 flex justify-end gap-4" style={item(links.length)}>
                {socialLinks.map((social) => {
                  const Icon = iconFor(social.platform)
                  return (
                    <li key={social.url}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer me"
                        aria-label={`The Nature Club on ${social.platform}`}
                        className="flex size-10 items-center justify-center text-mist/60 transition-colors duration-200 hover:text-gold"
                      >
                        <Icon className="size-4.5" aria-hidden="true" />
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </nav>
        </div>
      </dialog>
    </>
  )
}
