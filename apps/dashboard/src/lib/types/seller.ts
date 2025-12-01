import type { $Enums } from "@prisma/client"

/**
 * Seller metrics type used for analytics and dashboard display
 */
export type SellerMetrics = {
  userId: string
  sellerName?: string | null
  sellerLevel: $Enums.SellerLevel
  createdAt: string
  lastEvaluatedAt: string | null
  nextEvaluationDate: string

  // 60-day metrics
  ordersCompleted60d: number
  averageRating60d: number

  // Lifetime metrics
  lifetimeOrders: number
  lifetimeEarnings: string
  lifetimeContractsCompleted: number

  // Report tracking
  reportedOrdersLast60Days: number
  lastReportedAt: string | null

  // Progress toward next level (calculated)
  progressToNextLevel: {
    currentLevel: $Enums.SellerLevel
    nextLevel: $Enums.SellerLevel | null
    requirements: {
      totalActiveDays: { current: number; required: number; met: boolean }
      ordersCompleted: { current: number; required: number; met: boolean }
      rating: { current: number; required: number; met: boolean }
      reports: { current: number; maxAllowed: number; met: boolean }
    }
    overallProgress: number // 0-100
  }
}
