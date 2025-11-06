/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/**
 * Seller Level Criteria
 *
 * Defines the requirements for each seller level in the system.
 * These are business rules that determine seller progression.
 *
 * Level progression: NEW_SELLER → LEVEL_1 → LEVEL_2 → TOP_RATED → ACE
 */

export interface LevelCriteria {
  totalActiveTimeInDays: number
  minCompletedOrdersInLast60Days: number
  avgRatingInLast60Days: number
  reportsInLast60Days: number
}

export interface SellerLevelCriteria {
  LEVEL_1: LevelCriteria
  LEVEL_2: LevelCriteria
  TOP_RATED: LevelCriteria
  ACE: LevelCriteria
}

/**
 * Seller level criteria requirements
 * Based on documentation: documentation/project/SELLER_LEVEL_SYSTEM.md
 */
export const SELLER_LEVEL_CRITERIA: SellerLevelCriteria = {
  LEVEL_1: {
    totalActiveTimeInDays: 60,
    minCompletedOrdersInLast60Days: 10,
    avgRatingInLast60Days: 4.0,
    reportsInLast60Days: 2,
  },
  LEVEL_2: {
    totalActiveTimeInDays: 120,
    minCompletedOrdersInLast60Days: 20,
    avgRatingInLast60Days: 4.5,
    reportsInLast60Days: 1,
  },
  TOP_RATED: {
    totalActiveTimeInDays: 180,
    minCompletedOrdersInLast60Days: 30,
    avgRatingInLast60Days: 4.5,
    reportsInLast60Days: 1,
  },
  ACE: {
    totalActiveTimeInDays: 360,
    minCompletedOrdersInLast60Days: 50,
    avgRatingInLast60Days: 4.7,
    reportsInLast60Days: 0,
  },
}

/**
 * Level information for analytics display
 */
export interface LevelInfo {
  name: string
  color: string
  badge: string
  nextLevel: "LEVEL_1" | "LEVEL_2" | "TOP_RATED" | "ACE" | null
  requirements: {
    totalActiveDays: number
    ordersCompleted60d: number
    averageRating60d: number
    maxReports60d: number
  }
}

export interface LevelRequirementsForAnalytics {
  LEVEL_1: LevelInfo
  LEVEL_2: LevelInfo
  TOP_RATED: LevelInfo
  ACE: LevelInfo
}

/**
 * Centralized display metadata for seller levels
 * Icons are expressed as string keys to avoid coupling utils to React
 */
export type SellerLevelKey =
  | "NEW_SELLER"
  | "LEVEL_1"
  | "LEVEL_2"
  | "TOP_RATED"
  | "ACE"

export interface SellerLevelDisplayMeta {
  displayName: string
  badge: string
  color: string
  accent: string
  icon: "sparkles" | "star" | "stars" | "crown" | "diamond"
}

export const SELLER_LEVEL_DISPLAY: Record<
  SellerLevelKey,
  SellerLevelDisplayMeta
> = {
  NEW_SELLER: {
    displayName: "New Seller",
    badge: "🆕",
    color: "bg-blue-500",
    accent: "from-blue-400/20 to-indigo-500/30",
    icon: "sparkles",
  },
  LEVEL_1: {
    displayName: "Level 1 Seller",
    badge: "⭐",
    color: "bg-orange-500",
    accent: "from-orange-400/20 to-amber-500/30",
    icon: "star",
  },
  LEVEL_2: {
    displayName: "Level 2 Seller",
    badge: "⭐⭐",
    color: "bg-violet-500",
    accent: "from-violet-400/20 to-purple-500/30",
    icon: "stars",
  },
  TOP_RATED: {
    displayName: "Top Rated Seller",
    badge: "👑",
    color: "bg-amber-500",
    accent: "from-amber-300/25 to-yellow-500/30",
    icon: "crown",
  },
  ACE: {
    displayName: "Ace Seller",
    badge: "💎",
    color: "bg-emerald-600",
    accent: "from-emerald-400/20 to-teal-500/30",
    icon: "diamond",
  },
}

export function getLevelDisplay(level: string): SellerLevelDisplayMeta {
  const key = level.replace(/\s+/g, "_").toUpperCase() as SellerLevelKey
  return SELLER_LEVEL_DISPLAY[key] ?? SELLER_LEVEL_DISPLAY.NEW_SELLER
}

/**
 * Centralized requirement icon keys (string identifiers)
 */
export type RequirementKey = "orders" | "activeDays" | "rating" | "reports"

export const REQUIREMENT_ICON_KEYS: Record<RequirementKey, string> = {
  orders: "package",
  activeDays: "calendar",
  rating: "star",
  reports: "alert",
}

/**
 * Get level requirements formatted for analytics display
 */
export function getLevelRequirementsForAnalytics(): LevelRequirementsForAnalytics {
  const criteria = SELLER_LEVEL_CRITERIA

  return {
    LEVEL_1: {
      name: "Level 1 Seller",
      color: "bg-blue-500",
      badge: "⭐",
      nextLevel: "LEVEL_2",
      requirements: {
        totalActiveDays: criteria.LEVEL_1.totalActiveTimeInDays,
        ordersCompleted60d: criteria.LEVEL_1.minCompletedOrdersInLast60Days,
        averageRating60d: criteria.LEVEL_1.avgRatingInLast60Days,
        maxReports60d: criteria.LEVEL_1.reportsInLast60Days,
      },
    },
    LEVEL_2: {
      name: "Level 2 Seller",
      color: "bg-purple-500",
      badge: "⭐⭐",
      nextLevel: "TOP_RATED",
      requirements: {
        totalActiveDays: criteria.LEVEL_2.totalActiveTimeInDays,
        ordersCompleted60d: criteria.LEVEL_2.minCompletedOrdersInLast60Days,
        averageRating60d: criteria.LEVEL_2.avgRatingInLast60Days,
        maxReports60d: criteria.LEVEL_2.reportsInLast60Days,
      },
    },
    TOP_RATED: {
      name: "Top Rated Seller",
      color: "bg-amber-500",
      badge: "👑",
      nextLevel: "ACE",
      requirements: {
        totalActiveDays: criteria.TOP_RATED.totalActiveTimeInDays,
        ordersCompleted60d: criteria.TOP_RATED.minCompletedOrdersInLast60Days,
        averageRating60d: criteria.TOP_RATED.avgRatingInLast60Days,
        maxReports60d: criteria.TOP_RATED.reportsInLast60Days,
      },
    },
    ACE: {
      name: "Ace Seller",
      color: "bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600",
      badge: "💎",
      nextLevel: null,
      requirements: {
        totalActiveDays: criteria.ACE.totalActiveTimeInDays,
        ordersCompleted60d: criteria.ACE.minCompletedOrdersInLast60Days,
        averageRating60d: criteria.ACE.avgRatingInLast60Days,
        maxReports60d: criteria.ACE.reportsInLast60Days,
      },
    },
  }
}

/**
 * Format PKR currency
 */
export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}
