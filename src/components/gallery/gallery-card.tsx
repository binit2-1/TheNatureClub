"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { GalleryItemInstance } from "@/types/gallery";
import { Play, Pause, Volume2, VolumeX, Maximize2 } from "lucide-react";
import { TwigFrame, twigButton } from "@/components/ui/twig-frame";
import { cn } from "@/lib/utils";

interface GalleryCardProps {
  item: GalleryItemInstance;
  onOpenLightbox: (item: GalleryItemInstance) => void;
}

export function GalleryCard({ item, onOpenLightbox }: GalleryCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const isVideo = item.mediaType === "video";

  // IntersectionObserver to auto-play/pause video when scrolled into view
  useEffect(() => {
    if (!isVideo || !videoRef.current || !cardRef.current) return;

    const currentVideo = videoRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          currentVideo.play().catch(() => {
            // Autoplay with audio might fail; muted is safe
          });
          setIsPlaying(true);
        } else {
          currentVideo.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [isVideo]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  return (
    <div
      ref={cardRef}
      className="group relative w-full overflow-hidden rounded-sm border border-white/5 bg-white/5 transition-[border-color,box-shadow] duration-300 hover:border-white/25 hover:shadow-2xl hover:shadow-black/60"
      style={{
        aspectRatio: item.aspectRatio || 1,
      }}
    >
      {/* Background LQIP or Shimmer */}
      <div
        className={`absolute inset-0 bg-white/5 transition-opacity duration-700 ${
          isLoaded ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
        style={
          item.lqip
            ? {
                backgroundImage: `url(${item.lqip})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                filter: "blur(20px)",
              }
            : undefined
        }
      >
        <div className="absolute inset-0 animate-pulse bg-linear-to-r from-transparent via-white/4 to-transparent" />
      </div>

      {/* Opens the lightbox; sits under the video controls so those stay clickable. */}
      <button
        type="button"
        onClick={() => onOpenLightbox(item)}
        aria-label={`View ${item.title || (isVideo ? "video" : "photo")} full size`}
        className="absolute inset-0 z-5 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
      />

      {/* Video Element */}
      {isVideo ? (
        <>
          <video
            ref={videoRef}
            src={item.src}
            poster={item.poster}
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
            onLoadedData={() => setIsLoaded(true)}
            className="size-full object-cover transition-transform duration-700 ease-out-strong motion-safe:group-hover:scale-[1.03]"
          />

          {/* Quick Video Controls on Card: revealed on hover with a mouse, always shown on touch (no hover there). */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-3 transition-opacity duration-200 pointer-fine:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause video" : "Play video"}
              className={cn(
                twigButton,
                "flex size-7 items-center justify-center text-[0.7rem] text-white/90 transition-[scale] duration-150 ease-out [--leaf:#8be06f] [--twig-fill:rgb(0_0_0/0.7)] [--twig:var(--color-bark-light)] active:scale-95"
              )}
            >
              <TwigFrame round arrangement={0} />
              {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5 fill-current ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute audio" : "Mute audio"}
              className={cn(
                twigButton,
                "flex size-7 items-center justify-center text-[0.7rem] text-white/90 transition-[scale] duration-150 ease-out [--leaf:#8be06f] [--twig-fill:rgb(0_0_0/0.7)] [--twig:var(--color-bark-light)] active:scale-95"
              )}
            >
              <TwigFrame round arrangement={1} />
              {isMuted ? <VolumeX className="size-3.5 text-white/70" /> : <Volume2 className="size-3.5 text-gold" />}
            </button>
          </div>
        </>
      ) : (
        /* Image Element */
        <Image
          src={item.src}
          alt={item.alt || item.title || "Gallery image"}
          fill
          sizes="(max-width: 519px) 100vw, (max-width: 859px) 50vw, (max-width: 1399px) 33vw, 25vw"
          onLoad={() => setIsLoaded(true)}
          className={`size-full object-cover transition-[opacity,scale] duration-700 ease-out-strong motion-safe:group-hover:scale-[1.03] ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {/* Hover Overlay with Caption & Title */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/85 via-black/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute inset-x-0 bottom-0 p-4 transition-transform duration-300 ease-out-strong translate-y-2 group-hover:translate-y-0">
          {item.title && (
            <h2 className="text-sm font-semibold tracking-wide text-white drop-shadow-md sm:text-base">
              {item.title}
            </h2>
          )}
          {item.caption && item.caption !== item.title && (
            <p className="mt-1 line-clamp-2 text-xs text-white/70 drop-shadow">
              {item.caption}
            </p>
          )}
        </div>

        {/* Expand icon in the top right; on videos the play and sound buttons sit there instead. */}
        {!isVideo && (
          <div className="absolute top-4 right-4 scale-90 text-xs opacity-0 transition-[opacity,scale] duration-200 ease-out-strong group-hover:scale-100 group-hover:opacity-100">
            <div
              data-grow-with-group
              className={cn(
                twigButton,
                "flex size-8 items-center justify-center text-white/90 [--leaf:#8be06f] [--twig-fill:rgb(0_0_0/0.6)] [--twig:var(--color-bark-light)]"
              )}
            >
              <TwigFrame round arrangement={2} />
              <Maximize2 className="size-4" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
