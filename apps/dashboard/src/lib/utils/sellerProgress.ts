/**
 * Utility functions for calculating seller level progress
 */

import { getLevelRequirementsForAnalytics } from "@package/utils"

import type { SellerMetrics } from "@/lib/types/seller"
import type { $Enums } from "@prisma/client"

type CalculateProgressOptions = {
  averageRatingSinceLastAnalysis: number
  ordersCompletedSinceLastAnalysis: number
  reportsCountSinceLastAnalysis: number
  sellerLevel: $Enums.SellerLevel | null
  totalActiveDays: number
}

/**
 * Calculate progress toward next level from API analytics data
 */
export function calculateProgressFromAnalytics(
  options: CalculateProgressOptions
): SellerMetrics["progressToNextLevel"] {
  const {
    averageRatingSinceLastAnalysis,
    ordersCompletedSinceLastAnalysis,
    reportsCountSinceLastAnalysis,
    sellerLevel,
    totalActiveDays,
  } = options
  const levelRequirements = getLevelRequirementsForAnalytics()

  // Determine current and next level - ensure it's properly typed as enum
  // Normalize the sellerLevel string to match enum format
  const normalizedLevel = (sellerLevel || "NEW_SELLER")
    .toString()
    .toUpperCase()
    .replace(/\s+/g, "_") as $Enums.SellerLevel
  const currentLevel: $Enums.SellerLevel = normalizedLevel

  // If explicitly at ACE, return max-level state
  if (currentLevel === "ACE") {
    return {
      currentLevel,
      nextLevel: null,
      requirements: {
        totalActiveDays: { current: totalActiveDays, required: 0, met: true },
        ordersCompleted: { current: 0, required: 0, met: true },
        rating: { current: 0, required: 0, met: true },
        reports: { current: 0, maxAllowed: 0, met: true },
      },
      overallProgress: 100,
    }
  }

  // Minimal deterministic mapping for next level (ACE handled above)
  const NEXT_LEVEL_MAP = {
    NEW_SELLER: "LEVEL_1",
    LEVEL_1: "LEVEL_2",
    LEVEL_2: "TOP_RATED",
    TOP_RATED: "ACE",
  } as const

  const nextLevel = NEXT_LEVEL_MAP[
    currentLevel as keyof typeof NEXT_LEVEL_MAP
  ] as $Enums.SellerLevel

  // Lookup requirements for computed next level
  const nextLevelReq =
    levelRequirements[nextLevel as "LEVEL_1" | "LEVEL_2" | "TOP_RATED" | "ACE"]

  const requirements = {
    totalActiveDays: {
      current: totalActiveDays,
      required: nextLevelReq.requirements.totalActiveDays,
      met: totalActiveDays >= nextLevelReq.requirements.totalActiveDays,
    },
    ordersCompleted: {
      current: ordersCompletedSinceLastAnalysis,
      required: nextLevelReq.requirements.ordersCompleted60d,
      met:
        ordersCompletedSinceLastAnalysis >=
        nextLevelReq.requirements.ordersCompleted60d,
    },
    rating: {
      current: averageRatingSinceLastAnalysis,
      required: nextLevelReq.requirements.averageRating60d,
      met:
        averageRatingSinceLastAnalysis >=
        nextLevelReq.requirements.averageRating60d,
    },
    reports: {
      current: reportsCountSinceLastAnalysis,
      maxAllowed: nextLevelReq.requirements.maxReports60d,
      met:
        reportsCountSinceLastAnalysis <=
        nextLevelReq.requirements.maxReports60d,
    },
  }

  // Calculate overall progress (percentage of requirements met)
  const metCount = Object.values({
    totalActiveDays: requirements.totalActiveDays.met,
    ordersCompleted: requirements.ordersCompleted.met,
    rating: requirements.rating.met,
    reports: requirements.reports.met,
  }).filter(Boolean).length

  const overallProgress = Math.round((metCount / 4) * 100)

  return {
    currentLevel,
    nextLevel,
    requirements,
    overallProgress,
  }
}
