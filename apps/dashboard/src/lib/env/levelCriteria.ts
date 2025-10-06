/**
 * Environment variables for seller level criteria
 * Reads level requirements from environment variables
 */

export interface LevelCriteria {
  totalActiveTimeInDays: number
  lifeTimeOrders: number
  lifeTimeEarningsInPkr: number
  minCompletedOrdersInLast60Days: number
  avgRatingInLast60Days: number
  onTimeDeliveryInLast60DaysInPercentage: number
  reportsInLast30Days: number
}

export interface SellerLevelCriteria {
  LEVEL_1: LevelCriteria
  LEVEL_2: LevelCriteria
  TOP_RATED: LevelCriteria
  ACE: LevelCriteria
}

/**
 * Get seller level criteria from environment variables
 */
export function getSellerLevelCriteria(): SellerLevelCriteria {
  return {
    LEVEL_1: {
      totalActiveTimeInDays: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_1_TOTAL_ACTIVE_TIME_IN_DAYS || "0"
      ),
      lifeTimeOrders: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_1_LIFE_TIME_ORDERS || "0"
      ),
      lifeTimeEarningsInPkr: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_1_LIFE_TIME_EARNINGS_IN_PKR || "0"
      ),
      minCompletedOrdersInLast60Days: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_1_MIN_COMLETED_ORDERS_IN_LAST_60_DAYS ||
          "0"
      ),
      avgRatingInLast60Days: parseFloat(
        process.env.NEXT_PUBLIC_LEVEL_1_AVG_RATING_IN_LAST_60_DAYS || "0"
      ),
      onTimeDeliveryInLast60DaysInPercentage: parseFloat(
        process.env
          .NEXT_PUBLIC_LEVEL_1_ON_TIME_DELIVERY_IN_LAST_60_DAYS_IN_PERCENTAGE ||
          "0"
      ),
      reportsInLast30Days: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_1_REPORTS_IN_LAST_60_DAYS || "0"
      ),
    },
    LEVEL_2: {
      totalActiveTimeInDays: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_2_TOTAL_ACTIVE_TIME_IN_DAYS || "0"
      ),
      lifeTimeOrders: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_2_LIFE_TIME_ORDERS || "0"
      ),
      lifeTimeEarningsInPkr: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_2_LIFE_TIME_EARNINGS_IN_PKR || "0"
      ),
      minCompletedOrdersInLast60Days: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_2_MIN_COMLETED_ORDERS_IN_LAST_60_DAYS ||
          "0"
      ),
      avgRatingInLast60Days: parseFloat(
        process.env.NEXT_PUBLIC_LEVEL_2_AVG_RATING_IN_LAST_60_DAYS || "0"
      ),
      onTimeDeliveryInLast60DaysInPercentage: parseFloat(
        process.env
          .NEXT_PUBLIC_LEVEL_2_ON_TIME_DELIVERY_IN_LAST_60_DAYS_IN_PERCENTAGE ||
          "0"
      ),
      reportsInLast30Days: parseInt(
        process.env.NEXT_PUBLIC_LEVEL_2_REPORTS_IN_LAST_60_DAYS || "0"
      ),
    },
    TOP_RATED: {
      totalActiveTimeInDays: parseInt(
        process.env.NEXT_PUBLIC_TOP_RATED_TOTAL_ACTIVE_TIME_IN_DAYS || "0"
      ),
      lifeTimeOrders: parseInt(
        process.env.NEXT_PUBLIC_TOP_RATED_LIFE_TIME_ORDERS || "0"
      ),
      lifeTimeEarningsInPkr: parseInt(
        process.env.NEXT_PUBLIC_TOP_RATED_LIFE_TIME_EARNINGS_IN_PKR || "0"
      ),
      minCompletedOrdersInLast60Days: parseInt(
        process.env
          .NEXT_PUBLIC_TOP_RATED_MIN_COMLETED_ORDERS_IN_LAST_SIXTY_DAYS || "0"
      ),
      avgRatingInLast60Days: parseFloat(
        process.env.NEXT_PUBLIC_TOP_RATED_AVG_RATING_IN_LAST_60_DAYS || "0"
      ),
      onTimeDeliveryInLast60DaysInPercentage: parseFloat(
        process.env
          .NEXT_PUBLIC_TOP_RATED_ON_TIME_DELIVERY_IN_LAST_60_DAYS_IN_PERCENTAGE ||
          "0"
      ),
      reportsInLast30Days: parseInt(
        process.env.NEXT_PUBLIC_TOP_RATED_REPORTS_IN_LAST_60_DAYS || "0"
      ),
    },
    ACE: {
      totalActiveTimeInDays: parseInt(
        process.env.NEXT_PUBLIC_ACE_TOTAL_ACTIVE_TIME_IN_DAYS || "0"
      ),
      lifeTimeOrders: parseInt(
        process.env.NEXT_PUBLIC_ACE_LIFE_TIME_ORDERS || "0"
      ),
      lifeTimeEarningsInPkr: parseInt(
        process.env.NEXT_PUBLIC_ACE_LIFE_TIME_EARNINGS_IN_PKR || "0"
      ),
      minCompletedOrdersInLast60Days: parseInt(
        process.env.NEXT_PUBLIC_ACE_MIN_COMLETED_ORDERS_IN_LAST_SIXTY_DAYS ||
          "0"
      ),
      avgRatingInLast60Days: parseFloat(
        process.env.NEXT_PUBLIC_ACE_AVG_RATING_IN_LAST_60_DAYS || "0"
      ),
      onTimeDeliveryInLast60DaysInPercentage: parseFloat(
        process.env
          .NEXT_PUBLIC_ACE_ON_TIME_DELIVERY_IN_LAST_60_DAYS_IN_PERCENTAGE || "0"
      ),
      reportsInLast30Days: parseInt(
        process.env.NEXT_PUBLIC_ACE_REPORTS_IN_LAST_60_DAYS || "0"
      ),
    },
  }
}

/**
 * Format PKR currency
 */
export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString()}`
}

/**
 * Get level requirements for analytics display
 */
export function getLevelRequirementsForAnalytics() {
  const criteria = getSellerLevelCriteria()

  return {
    LEVEL_1: {
      name: "Level 1 Seller",
      color: "bg-blue-500",
      badge: "⭐",
      nextLevel: "LEVEL_2" as const,
      requirements: {
        ordersCompleted60d: criteria.LEVEL_1.minCompletedOrdersInLast60Days,
        earnings60d: criteria.LEVEL_1.lifeTimeEarningsInPkr,
        averageRating60d: criteria.LEVEL_1.avgRatingInLast60Days,
        completionRate60d: 90, // Default completion rate
        onTimeDeliveryRate60d:
          criteria.LEVEL_1.onTimeDeliveryInLast60DaysInPercentage,
        maxReports30d: criteria.LEVEL_1.reportsInLast30Days,
      },
    },
    LEVEL_2: {
      name: "Level 2 Seller",
      color: "bg-purple-500",
      badge: "⭐⭐",
      nextLevel: "TOP_RATED" as const,
      requirements: {
        ordersCompleted60d: criteria.LEVEL_2.minCompletedOrdersInLast60Days,
        earnings60d: criteria.LEVEL_2.lifeTimeEarningsInPkr,
        averageRating60d: criteria.LEVEL_2.avgRatingInLast60Days,
        completionRate60d: 95, // Default completion rate
        onTimeDeliveryRate60d:
          criteria.LEVEL_2.onTimeDeliveryInLast60DaysInPercentage,
        maxReports30d: criteria.LEVEL_2.reportsInLast30Days,
      },
    },
    TOP_RATED: {
      name: "Top Rated Seller",
      color: "bg-amber-500",
      badge: "👑",
      nextLevel: "ACE" as const,
      requirements: {
        ordersCompleted60d: criteria.TOP_RATED.minCompletedOrdersInLast60Days,
        earnings60d: criteria.TOP_RATED.lifeTimeEarningsInPkr,
        averageRating60d: criteria.TOP_RATED.avgRatingInLast60Days,
        completionRate60d: 97, // Default completion rate
        onTimeDeliveryRate60d:
          criteria.TOP_RATED.onTimeDeliveryInLast60DaysInPercentage,
        maxReports30d: criteria.TOP_RATED.reportsInLast30Days,
      },
    },
    ACE: {
      name: "Ace Seller",
      color: "bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600",
      badge: "💎",
      nextLevel: null,
      requirements: {
        ordersCompleted60d: criteria.ACE.minCompletedOrdersInLast60Days,
        earnings60d: criteria.ACE.lifeTimeEarningsInPkr,
        averageRating60d: criteria.ACE.avgRatingInLast60Days,
        completionRate60d: 98, // Default completion rate
        onTimeDeliveryRate60d:
          criteria.ACE.onTimeDeliveryInLast60DaysInPercentage,
        maxReports30d: criteria.ACE.reportsInLast30Days,
      },
    },
  }
}
