"use client";

import { useEffect, useCallback } from "react";
import Image from "next/image";
import { GalleryItemInstance } from "@/types/gallery";
import { X, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { TwigFrame, twigButton } from "@/components/ui/twig-frame";
import { cn } from "@/lib/utils";

interface GalleryLightboxProps {
  item: GalleryItemInstance | null;
  items: GalleryItemInstance[];
  onClose: () => void;
  onSelect: (item: GalleryItemInstance) => void;
}

export function GalleryLightbox({ item, items, onClose, onSelect }: GalleryLightboxProps) {
  const currentIndex = item ? items.findIndex((i) => i.instanceId === item.instanceId) : -1;

  const handleNext = useCallback(() => {
    if (currentIndex === -1 || items.length === 0) return;
    const nextIdx = (currentIndex + 1) % items.length;
    onSelect(items[nextIdx]);
  }, [currentIndex, items, onSelect]);

  const handlePrev = useCallback(() => {
    if (currentIndex === -1 || items.length === 0) return;
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelect(items[prevIdx]);
  }, [currentIndex, items, onSelect]);

  // Keyboard navigation
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };

    window.addEventListener("keydown", handleKeyDown);
    // Lock scroll
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [item, onClose, handleNext, handlePrev]);

  if (!item) return null;

  const isVideo = item.mediaType === "video";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title || (isVideo ? "Video" : "Photo")}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-200"
    >
      {/* Top Header Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-0 inset-x-0 z-20 flex items-center justify-between p-4 sm:p-6 bg-linear-to-b from-black/80 to-transparent"
      >
        <div className="flex items-center gap-3">
          {item.title && (
            <h2 className="text-sm text-white/90">
              {item.title}
            </h2>
          )}
        </div>

        <div className="flex items-center gap-4">
          <a
            href={item.src}
            target="_blank"
            rel="noopener noreferrer"
            title="Open original in new tab"
            aria-label="Open original in new tab"
            className={cn(
              twigButton,
              "flex size-9 items-center justify-center text-sm text-white/80 [--leaf:#8be06f] [--twig-fill:rgb(255_255_255/0.06)] [--twig:var(--color-bark-light)] hover:text-white transition-[scale] duration-150 ease-out active:scale-[0.97]"
            )}
          >
            <TwigFrame round arrangement={1} />
            <ExternalLink className="size-4" />
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className={cn(
              twigButton,
              "flex size-9 items-center justify-center text-sm text-white/80 [--leaf:#8be06f] [--twig-fill:rgb(255_255_255/0.06)] [--twig:var(--color-bark-light)] hover:text-white transition-[scale] duration-150 ease-out active:scale-[0.97]"
            )}
          >
            <TwigFrame round arrangement={2} />
            <X className="size-5" />
          </button>
        </div>
      </div>

      {/* Navigation Arrows */}
      <div className="absolute left-3 z-20 sm:left-6">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          aria-label="Previous item"
          className={cn(
            twigButton,
            "group flex size-11 items-center justify-center text-white/80 [--leaf:#8be06f] [--twig-fill:rgb(0_0_0/0.6)] [--twig:var(--color-bark-light)] hover:text-white transition-[scale] duration-150 ease-out active:scale-[0.97]"
          )}
        >
          <TwigFrame round arrangement={2} />
          <ChevronLeft className="size-6 transition-transform duration-200 ease-out-strong group-hover:-translate-x-0.5" />
        </button>
      </div>

      <div className="absolute right-3 z-20 sm:right-6">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          aria-label="Next item"
          className={cn(
            twigButton,
            "group flex size-11 items-center justify-center text-white/80 [--leaf:#8be06f] [--twig-fill:rgb(0_0_0/0.6)] [--twig:var(--color-bark-light)] hover:text-white transition-[scale] duration-150 ease-out active:scale-[0.97]"
          )}
        >
          <TwigFrame round arrangement={0} />
          <ChevronRight className="size-6 transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5" />
        </button>
      </div>

      {/* Main Content Area */}
      <div
        onClick={(e) => e.stopPropagation()}
        // Enters once on open; stepping between photos swaps content without re-animating.
        className="relative flex max-h-[85vh] max-w-[92vw] sm:max-w-[85vw] flex-col items-center justify-center animate-in fade-in zoom-in-[0.96] duration-250 ease-out-strong motion-reduce:zoom-in-100"
      >
        {/* Keyed per item: stepping to the next photo cross-fades briefly instead of snapping. */}
        <div
          key={item.instanceId}
          className="relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl bg-ink animate-in fade-in duration-200 ease-out"
        >
          {isVideo ? (
            <video
              src={item.src}
              poster={item.poster}
              controls
              autoPlay
              playsInline
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain"
            />
          ) : (
            <Image
              src={item.src}
              alt={item.alt || item.title || "Gallery preview"}
              width={item.width ?? 1200}
              height={item.height ?? 900}
              sizes="92vw"
              className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain"
            />
          )}
        </div>

        {/* Caption beneath media */}
        {(item.title || item.caption) && (
          <div className="mt-4 text-center">
            {item.title && (
              <h3 className="text-base font-semibold text-white tracking-wide sm:text-lg">
                {item.title}
              </h3>
            )}
            {item.caption && item.caption !== item.title && (
              <p className="mt-1 max-w-xl text-xs sm:text-sm text-white/60">
                {item.caption}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
