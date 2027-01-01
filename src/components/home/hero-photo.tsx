"use client"

import { useLayoutEffect, useRef } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * The tiny preview as a blurred SVG picture, which the browser draws once and reuses.
 * It overhangs to keep soft edges out of view.
 */
function blurredPreview(lqip: string) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg"><filter id="b" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur stdDeviation="20"/></filter><image href="${lqip}" x="-10%" y="-10%" ` +
    `width="120%" height="120%" preserveAspectRatio="xMidYMid slice" filter="url(#b)"/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/**
 * The full-screen hero photo, on top of a blurred preview. A photo that is already there (cached or
 * a fast connection) simply shows; only one that is still loading fades in over the preview.
 */
export function HeroPhoto({
  src,
  alt,
  lqip,
  className,
}: {
  src: string
  alt: string
  lqip?: string
  /** For the photo itself, e.g. its object-position. */
  className?: string
}) {
  const photo = useRef<HTMLImageElement>(null)

  useLayoutEffect(() => {
    const img = photo.current
    if (!img || img.complete) return

    const fade = img.animate({ opacity: [0, 1] }, { duration: 600, easing: "ease-out" })
    fade.pause()
    const show = () => {
      // Decode first, so the fade doesn't start with a stutter.
      img
        .decode()
        .catch(() => {})
        .then(() => fade.play())
    }
    img.addEventListener("load", show, { once: true })
    return () => {
      img.removeEventListener("load", show)
      fade.cancel()
    }
  }, [src])

  return (
    <div className="absolute inset-0 -z-10">
      {lqip && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-size-[100%_100%]"
          style={{ backgroundImage: blurredPreview(lqip) }}
        />
      )}
      <Image
        ref={photo}
        src={src}
        alt={alt}
        fill
        preload
        // Paint a cached photo together with the page, not a moment after it.
        decoding="sync"
        // Tall screens crop a landscape photo to its height, so it is drawn wider than the viewport.
        sizes="max(100vw, 150vh)"
        className={cn("object-cover object-center", className)}
      />
    </div>
  )
}
