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

  // Determine current and next level
  const currentLevel = sellerLevel || "NEW_SELLER"

  // Map current level to next level
  const levelMap: Record<$Enums.SellerLevel, $Enums.SellerLevel | null> = {
    NEW_SELLER: "LEVEL_1",
    LEVEL_1: "LEVEL_2",
    LEVEL_2: "TOP_RATED",
    TOP_RATED: "ACE",
    ACE: null,
  }

  const nextLevel = levelMap[currentLevel]

  if (!nextLevel) {
    // Already at max level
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

  // Type assertion: nextLevel can only be LEVEL_1, LEVEL_2, TOP_RATED, or ACE here
  // (never NEW_SELLER, since NEW_SELLER maps to LEVEL_1 in the levelMap)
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
