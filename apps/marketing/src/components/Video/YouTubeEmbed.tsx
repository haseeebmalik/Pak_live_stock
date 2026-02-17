/* eslint-disable react/jsx-sort-props, no-nested-ternary */
"use client"

import { cn } from "@package/utils"

interface YouTubeEmbedProps {
  videoId: string
  title?: string
  className?: string
  aspectRatio?: "16/9" | "4/3" | "1/1"
}

/**
 * YouTube video embed component using iframe
 * @param videoId - YouTube video ID (e.g., "dQw4w9WgXcQ")
 * @param title - Optional title for accessibility
 * @param className - Additional CSS classes
 * @param aspectRatio - Video aspect ratio (default: 16/9)
 */
export function YouTubeEmbed({
  videoId,
  title = "YouTube video player",
  className,
  aspectRatio = "16/9",
}: YouTubeEmbedProps) {
  const aspectRatioClass =
    aspectRatio === "16/9"
      ? "aspect-video"
      : aspectRatio === "4/3"
        ? "aspect-[4/3]"
        : "aspect-square"

  const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`

  return (
    <div className={cn("w-full overflow-hidden rounded-lg", className)}>
      <div className={cn("relative w-full", aspectRatioClass)}>
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
        />
      </div>
    </div>
  )
}
