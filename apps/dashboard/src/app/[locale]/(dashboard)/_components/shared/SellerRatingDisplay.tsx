"use client"

import { Star } from "lucide-react"

interface SellerRatingDisplayProps {
  rating: number | null
  reviewCount: number
  /**
   * Size variant for different contexts
   * - "sm": Small (for cards, compact spaces)
   * - "md": Medium (default, for most uses)
   * - "lg": Large (for headers, prominent displays)
   */
  size?: "sm" | "md" | "lg"
  /**
   * Color variant
   * - "yellow": Default yellow stars (for most contexts)
   * - "white": White stars (for dark backgrounds like headers)
   */
  variant?: "yellow" | "white"
  /**
   * Show review count
   */
  showReviewCount?: boolean
  /**
   * Show "No reviews yet" when there are no reviews
   */
  showNoReviews?: boolean
  /**
   * Optional translated label for "No reviews yet" (e.g. from orderDetail.sellerInfo.noReviewsYet)
   */
  noReviewsYetLabel?: string
}

export function SellerRatingDisplay({
  rating,
  reviewCount,
  size = "md",
  variant = "yellow",
  showReviewCount = true,
  showNoReviews = true,
  noReviewsYetLabel,
}: SellerRatingDisplayProps): JSX.Element | null {
  // If no reviews and showNoReviews is false, return null
  if (reviewCount === 0 && !showNoReviews) {
    return null
  }

  const hasReviews = reviewCount > 0 && rating !== null
  const ratingValue = typeof rating === "number" ? rating : 0

  // Size configurations
  const sizeConfig = {
    sm: {
      starSize: "size-3",
      textSize: "text-xs",
      gap: "gap-0.5",
      padding: "px-2 py-0.5",
    },
    md: {
      starSize: "size-4",
      textSize: "text-sm",
      gap: "gap-1",
      padding: "px-2.5 py-1",
    },
    lg: {
      starSize: "size-5",
      textSize: "text-base",
      gap: "gap-1.5",
      padding: "px-3 py-1.5",
    },
  }

  const config = sizeConfig[size]

  // Color configurations
  const colorConfig = {
    yellow: {
      bg: "bg-yellow-50",
      text: "text-yellow-700",
      starFilled: "fill-yellow-400 text-yellow-400",
      starEmpty: "text-yellow-200",
      noReviewsBg: "bg-gray-100",
      noReviewsText: "text-gray-600",
    },
    white: {
      bg: "bg-white/10",
      text: "text-white",
      starFilled: "fill-white text-white",
      starEmpty: "text-white/30",
      noReviewsBg: "bg-white/10",
      noReviewsText: "text-orange-100",
    },
  }

  const colors = colorConfig[variant]

  if (!hasReviews) {
    if (!showNoReviews) return null
    return (
      <div
        className={`flex shrink-0 items-center ${config.gap} whitespace-nowrap rounded-full ${colors.noReviewsBg} ${config.padding}`}
      >
        <Star className={`${config.starSize} ${colors.noReviewsText}`} />
        <span
          className={`${config.textSize} font-semibold ${colors.noReviewsText}`}
        >
          {noReviewsYetLabel ?? "No reviews yet"}
        </span>
      </div>
    )
  }

  // Calculate which stars to show
  const fullStars = Math.floor(ratingValue)
  const hasHalfStar = ratingValue % 1 >= 0.5 && ratingValue < 5
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0)

  return (
    <div
      className={`flex shrink-0 items-center ${config.gap} whitespace-nowrap rounded-full ${colors.bg} ${config.padding}`}
    >
      {/* Star icons */}
      <div className={`flex items-center ${config.gap}`}>
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, index) => (
          <Star
            key={`full-${index}`}
            className={`${config.starSize} ${colors.starFilled}`}
          />
        ))}
        {/* Half star (if needed) */}
        {hasHalfStar && (
          <div className="relative inline-block">
            {/* Empty star as background */}
            <Star className={`${config.starSize} ${colors.starEmpty}`} />
            {/* Filled half using clip-path */}
            <Star
              className={`${config.starSize} ${colors.starFilled} absolute left-0 top-0`}
              style={{
                clipPath: "inset(0 50% 0 0)",
              }}
            />
          </div>
        )}
        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, index) => (
          <Star
            key={`empty-${index}`}
            className={`${config.starSize} ${colors.starEmpty}`}
          />
        ))}
      </div>
      {/* Review count */}
      {showReviewCount && (
        <span
          className={`${size === "sm" ? "text-[10px]" : "text-xs"} font-semibold ${colors.text}`}
        >
          ({reviewCount})
        </span>
      )}
    </div>
  )
}
