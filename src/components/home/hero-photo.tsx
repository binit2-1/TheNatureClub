"use client"

import { useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

/**
 * The tiny preview as a blurred SVG picture. The browser draws it once and reuses it, where a CSS
 * blur would be recalculated on every frame of the zoom. It overhangs to keep soft edges out of view.
 */
function blurredPreview(lqip: string) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg"><filter id="b" color-interpolation-filters="sRGB">` +
    `<feGaussianBlur stdDeviation="20"/></filter><image href="${lqip}" x="-10%" y="-10%" ` +
    `width="120%" height="120%" preserveAspectRatio="xMidYMid slice" filter="url(#b)"/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/**
 * The full-screen hero photo. A blurred preview covers it and fades away once the photo is loaded
 * and decoded, instead of being swapped out in a single frame. Both layers share one slow zoom.
 */
export function HeroPhoto({ src, alt, lqip }: { src: string; alt: string; lqip?: string }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="absolute inset-0 -z-10 motion-safe:animate-settle">
      <Image
        src={src}
        alt={alt}
        fill
        preload
        // Tall screens crop a landscape photo to its height, so it is drawn wider than the viewport.
        sizes="max(100vw, 150vh)"
        // next/image decodes the photo before calling this, so the fade never waits on it.
        onLoad={() => setLoaded(true)}
        className="object-cover object-center"
      />
      {lqip && (
        <>
          <div
            aria-hidden="true"
            className={cn(
              "hero-preview absolute inset-0 bg-size-[100%_100%] transition-[opacity,visibility] duration-1000 ease-in-out",
              loaded && "invisible opacity-0"
            )}
            style={{ backgroundImage: blurredPreview(lqip) }}
          />
          <noscript>
            <style>{".hero-preview{display:none}"}</style>
          </noscript>
        </>
      )}
    </div>
  )
}
