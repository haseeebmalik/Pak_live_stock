/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable max-params */
import {
  type $Enums,
  ActivitySubjectType,
  ActivityType,
  BidStatus,
  CommissionPaymentStatus,
  db,
  OrderStatus,
  PaymentStatus,
  type Prisma,
  ReferralEarningStatus,
  ReferralType,
  ReferralWithdrawalStatus,
} from "@package/db"
import { getUnitFor } from "@package/utils"

import type {
  PlaceBidData,
  PlaceBidResponse,
  SellerBidData,
  SellerOrderDetailData,
  SellerOrderDetailForNegotiationData,
  SellerRecentOrderData,
  SellerReferralData,
  WithdrawBidData,
  WithdrawBidResponse,
} from "./seller.repository.types"

import {
  parseOrderQuantity,
  validateCapacity,
} from "../../../utils/quantity-parser"
import { orderRepository } from "../../order/repository/order.repository"

export class SellerRepository {
  /**
   * CRITICAL FINANCIAL FUNCTION: Create ReferralEarning records for a delivered order
   *
   * Security measures:
   * 1. Uses unique constraint (orderId + referrerId + referralType) to prevent duplicates
   * 2. Only creates earnings if referral exists
   * 3. Uses transaction client to ensure atomicity
   * 4. Handles errors gracefully (doesn't fail order delivery if referral creation fails)
   *
   * Commission amounts:
   * - Seller referral: 100 per delivered order
   * - Buyer referral: 200 per delivered order
   * - If same user referred both: earns both (100 + 200 = 300)
   */
  private async createReferralEarningsForDeliveredOrder(
    tx: Prisma.TransactionClient,
    orderId: string,
    buyerId: string,
    sellerId: string
  ): Promise<void> {
    try {
      // Find referrals for buyer and seller
      const [buyerReferral, sellerReferral] = await Promise.all([
        // Find referral where buyer was referred (refereeId = buyerId)
        tx.referral.findUnique({
          where: { refereeId: buyerId },
          select: {
            id: true,
            referrerId: true,
            referralType: true,
          },
        }),
        // Find referral where seller was referred (refereeId = sellerId)
        tx.referral.findUnique({
          where: { refereeId: sellerId },
          select: {
            id: true,
            referrerId: true,
            referralType: true,
          },
        }),
      ])

      // Create earnings array to process
      // IMPORTANT: This array can contain 0, 1, or 2 records:
      // - 0 records: Neither buyer nor seller was referred
      // - 1 record: Either buyer OR seller was referred, OR both referred by SAME user (combined 300)
      // - 2 records: Both buyer AND seller were referred by DIFFERENT users (separate records)
      const earningsToCreate: Array<{
        referrerId: string
        referralId: string
        referralType: ReferralType
        amount: number
      }> = []

      // Check if both buyer and seller were referred by the SAME user
      const sameUserReferredBoth =
        buyerReferral &&
        sellerReferral &&
        buyerReferral.referralType === ReferralType.BUYER &&
        sellerReferral.referralType === ReferralType.SELLER &&
        buyerReferral.referrerId === sellerReferral.referrerId

      if (sameUserReferredBoth) {
        // SPECIAL CASE: Same user referred both buyer and seller
        // Create ONE combined record with amount 300 (100 + 200)
        // Use SELLER referralType (we need to pick one, using seller's referral)
        earningsToCreate.push({
          referrerId: sellerReferral.referrerId, // Same as buyerReferral.referrerId
          referralId: sellerReferral.id, // Using seller's referralId
          referralType: ReferralType.SELLER, // Using SELLER type for the combined record
          amount: 300, // Combined: 100 (seller) + 200 (buyer)
        })
      } else {
        // DIFFERENT users referred buyer and seller (or only one was referred)
        // Create separate records for each

        // Add seller referral earning (100) - only if seller was referred
        if (
          sellerReferral &&
          sellerReferral.referralType === ReferralType.SELLER
        ) {
          earningsToCreate.push({
            referrerId: sellerReferral.referrerId,
            referralId: sellerReferral.id,
            referralType: ReferralType.SELLER,
            amount: 100,
          })
        }

        // Add buyer referral earning (200) - only if buyer was referred
        if (
          buyerReferral &&
          buyerReferral.referralType === ReferralType.BUYER
        ) {
          earningsToCreate.push({
            referrerId: buyerReferral.referrerId,
            referralId: buyerReferral.id,
            referralType: ReferralType.BUYER,
            amount: 200,
          })
        }
      }

      // Create earnings with duplicate prevention using unique constraint
      // The unique constraint on (orderId, referrerId, referralType) prevents duplicates
      // We use createMany with skipDuplicates to handle race conditions gracefully
      if (earningsToCreate.length > 0) {
        await tx.referralEarning.createMany({
          data: earningsToCreate.map((earning) => ({
            referrerId: earning.referrerId,
            referralId: earning.referralId,
            orderId,
            referralType: earning.referralType,
            amount: earning.amount,
            status: ReferralEarningStatus.EARNED,
          })),
          skipDuplicates: true, // CRITICAL: Prevents duplicate creation if already exists
        })
      }
    } catch (error) {
      // Log error but don't fail order delivery
      // Referral earnings are important but shouldn't block order completion
      // console.error(
      //   `[ReferralEarning] Failed to create referral earnings for order ${orderId}:`,
      //   error instanceof Error ? error.message : String(error)
      // )
      // Don't throw - allow order delivery to complete even if referral creation fails
    }
  }

  /**
   * CRITICAL FINANCIAL FUNCTION: Create Payment record and manage CommissionPaymentCycle
   *
   * When an order is delivered:
   * 1. Create a Payment record with status NOT_PAYABLE (commission = 498)
   * 2. Check if seller has an active payment cycle
   * 3. If no active cycle and total unpaid commission >= 2000:
   *    - Create a new CommissionPaymentCycle
   *    - Mark all NOT_PAYABLE payments as PAYABLE and link them to the cycle
   *
   * Security measures:
   * 1. Uses transaction to ensure atomicity
   * 2. Prevents duplicate Payment records (check if Payment already exists for order)
   * 3. Only ONE active cycle per seller (enforced by unique constraint)
   * 4. All available commissions (>= 2000) are included in the cycle when created
   *
   * @param tx - Transaction client
   * @param orderId - Order ID
   * @param sellerId - Seller ID
   */
  public async createPaymentAndManageCycle(
    tx: Prisma.TransactionClient,
    orderId: string,
    sellerId: string
  ): Promise<void> {
    try {
      // Check if Payment already exists for this order (prevent duplicates)
      const existingPayment = await tx.payment.findFirst({
        where: { orderId },
        select: { id: true },
      })

      // If payment already exists, skip creation (idempotent)
      if (existingPayment) {
        return
      }

      // Create Payment record with NOT_PAYABLE status
      // Commission amount is 498 per order (as per schema default)
      const COMMISSION_AMOUNT = 498
      await tx.payment.create({
        data: {
          orderId,
          sellerId,
          commission: COMMISSION_AMOUNT,
          status: PaymentStatus.NOT_PAYABLE,
        },
      })

      // Check if seller has an active payment cycle
      const activeCycle = await tx.commissionPaymentCycle.findUnique({
        where: {
          sellerId_status: {
            sellerId,
            status: CommissionPaymentStatus.ACTIVE,
          },
        },
        select: { id: true },
      })

      // If there's an active cycle, new commissions remain NOT_PAYABLE
      // (They won't be added to the active cycle - per schema rules)
      if (activeCycle) {
        return
      }

      // No active cycle - check if total unpaid commission >= 2000
      const unpaidPayments = await tx.payment.findMany({
        where: {
          sellerId,
          status: PaymentStatus.NOT_PAYABLE,
        },
        select: {
          id: true,
          commission: true,
        },
      })

      const totalUnpaid = unpaidPayments.reduce(
        (sum, payment) => sum + Number(payment.commission),
        0
      )

      const COMMISSION_THRESHOLD = 2000

      // If total unpaid >= 2000, create a new payment cycle
      if (totalUnpaid >= COMMISSION_THRESHOLD) {
        // Create new payment cycle with 3-day due date
        const dueDate = new Date()
        dueDate.setDate(dueDate.getDate() + 3)

        const newCycle = await tx.commissionPaymentCycle.create({
          data: {
            sellerId,
            payableAmount: totalUnpaid,
            status: CommissionPaymentStatus.ACTIVE,
            dueDate,
          },
        })

        // Mark all NOT_PAYABLE payments as PAYABLE and link them to the cycle
        await tx.payment.updateMany({
          where: {
            sellerId,
            status: PaymentStatus.NOT_PAYABLE,
          },
          data: {
            status: PaymentStatus.PAYABLE,
            cycleId: newCycle.id,
          },
        })
      }
    } catch (error) {
      // Log error but don't fail order delivery
      // Payment creation is important but shouldn't block order completion
      // In production, you might want to log this to a monitoring service
      // console.error(
      //   `[Payment] Failed to create payment for order ${orderId}:`,
      //   error instanceof Error ? error.message : String(error)
      // )
      // Don't throw - allow order delivery to complete even if payment creation fails
    }
  }

  /**
   * Seller dashboard analytics helpers
   */
  public async getUserCreatedAt(userId: string): Promise<Date> {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { createdAt: true },
    })
    if (!user) throw new Error("User not found")
    return user.createdAt
  }

  public async getNextEvaluationDateForSeller(
    userId: string
  ): Promise<Date | null> {
    const metrics = await db.sellerMetrics.findUnique({
      where: { userId },
      select: { nextEvaluationDate: true },
    })
    if (!metrics?.nextEvaluationDate) return null
    return metrics.nextEvaluationDate
  }

  public async getLifetimeCompletedOrdersCount(
    sellerId: string
  ): Promise<number> {
    return db.order.count({
      where: {
        status: OrderStatus.ORDER_DELIVERED,
        farm: { ownerId: sellerId },
      },
    })
  }

  // Note: Contract-level analytics intentionally excluded from dashboard for now

  /**
   * Calculate lifetime earnings from order sales (excluding referral earnings)
   *
   * IMPORTANT: This method ONLY calculates earnings from actual order sales.
   * Referral earnings are calculated separately in getReferralData() and displayed
   * separately in the seller dashboard. This ensures clear separation between:
   * - Order-based earnings (totalAmount - commission) - shown in analytics card
   * - Referral earnings (from ReferralEarning table) - shown in referral section below
   *
   * @param sellerId - The seller's user ID
   * @returns Total earnings from delivered orders (order totalAmount - paid commission)
   */
  public async getLifetimeEarningsForSeller(sellerId: string): Promise<number> {
    // Sum seller earnings = order total amount - commission for paid commissions
    // Note: Payment model tracks commissions sellers owe, not their earnings
    // We need to calculate from orders instead
    // CRITICAL: This does NOT include referral earnings - those are separate
    const result = await db.order.aggregate({
      _sum: { totalAmount: true },
      where: {
        status: OrderStatus.ORDER_DELIVERED,
        farm: { ownerId: sellerId },
      },
    })

    const totalOrderAmount = Number(result._sum?.totalAmount || 0)

    // Get total commission paid by seller
    const commissionResult = await db.payment.aggregate({
      _sum: { commission: true },
      where: {
        sellerId,
        status: PaymentStatus.PAID,
        order: {
          status: OrderStatus.ORDER_DELIVERED,
        },
      },
    })

    const totalCommission = Number(commissionResult._sum?.commission || 0)
    return Math.max(0, totalOrderAmount - totalCommission)
  }

  /**
   * Get the date when seller's level was last analyzed/updated
   * Returns the last evaluation date from SellerMetrics, or user creation date if never evaluated
   */
  public async getLastLevelAnalysisDate(userId: string): Promise<Date> {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { createdAt: true },
    })

    if (!user) throw new Error("User not found")

    // Try to get from SellerMetrics if it exists
    const metrics = await db.sellerMetrics.findUnique({
      where: { userId },
      select: { createdAt: true },
    })

    // If metrics exist, the createdAt is the last evaluation date
    if (metrics?.createdAt) return metrics.createdAt

    // Fallback to user creation date
    return user.createdAt
  }

  /**
   * Get total active days since user creation
   */
  public async getTotalActiveDays(userId: string): Promise<number> {
    const createdAt = await this.getUserCreatedAt(userId)
    const now = new Date()
    const diffTime = now.getTime() - createdAt.getTime()
    return Math.floor(diffTime / (1000 * 60 * 60 * 24))
  }

  /**
   * Get count of completed orders from last level analysis onward
   * Uses Activity records to accurately determine when orders were delivered
   */
  public async getCompletedOrdersSinceLastAnalysis(
    sellerId: string
  ): Promise<number> {
    const lastAnalysisDate = await this.getLastLevelAnalysisDate(sellerId)

    // Find all orders that were marked as DELIVERED after last analysis date
    // Using Activity records to get the exact delivery timestamp
    const deliveredActivities = await db.activity.findMany({
      where: {
        activityType: ActivityType.ORDER_DELIVERED,
        subjectType: ActivitySubjectType.ORDER,
        createdAt: { gte: lastAnalysisDate },
        order: {
          status: OrderStatus.ORDER_DELIVERED,
          farm: { ownerId: sellerId },
        },
      },
      select: {
        orderId: true,
      },
    })

    // Get unique order IDs (in case there are multiple activities for same order)
    const uniqueOrderIds = new Set(deliveredActivities.map((a) => a.orderId))
    return uniqueOrderIds.size
  }

  /**
   * Get average rating from reviews since last level analysis
   */
  public async getAverageRatingSinceLastAnalysis(
    sellerId: string
  ): Promise<number> {
    const lastAnalysisDate = await this.getLastLevelAnalysisDate(sellerId)

    const result = await db.review.aggregate({
      _avg: { rating: true },
      where: {
        sellerId,
        createdAt: { gte: lastAnalysisDate },
      },
    })

    return Number(result._avg.rating || 0)
  }

  /**
   * Get count of reports against seller since last level analysis
   */
  public async getReportsCountSinceLastAnalysis(
    sellerId: string
  ): Promise<number> {
    const lastAnalysisDate = await this.getLastLevelAnalysisDate(sellerId)

    return db.orderReport.count({
      where: {
        reportedAgainstId: sellerId,
        createdAt: { gte: lastAnalysisDate },
      },
    })
  }

  /**
   * Get referral data for seller analytics
   * Returns referral statistics, earnings, and withdrawal information
   */
  public async getReferralData(userId: string): Promise<SellerReferralData> {
    // Get user refKey
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { refKey: true },
    })

    // Fetch referral data
    const [sellerReferrals, buyerReferrals, referralEarnings, lastWithdrawal] =
      await Promise.all([
        // Count seller referrals
        db.referral.count({
          where: {
            referrerId: userId,
            referralType: ReferralType.SELLER,
          },
        }),
        // Count buyer referrals
        db.referral.count({
          where: {
            referrerId: userId,
            referralType: ReferralType.BUYER,
          },
        }),
        // Get all earnings available to withdraw
        // CRITICAL FINANCIAL SAFETY: Only earnings that meet ALL criteria:
        // 1. status = EARNED (explicitly excludes PROCESSED and CANCELLED)
        // 2. withdrawalId IS NULL (not yet included in any withdrawal - regardless of withdrawal status)
        db.referralEarning.findMany({
          where: {
            referrerId: userId,
            status: ReferralEarningStatus.EARNED, // Only EARNED status - CANCELLED and PROCESSED are excluded
            withdrawalId: null, // CRITICAL: Must be null - if set, earning is in a withdrawal
          },
          select: {
            amount: true,
            earnedAt: true,
          },
        }),
        // Get last completed withdrawal
        db.referralWithdrawal.findFirst({
          where: {
            referrerId: userId,
            status: ReferralWithdrawalStatus.COMPLETED,
          },
          orderBy: {
            completedAt: "desc",
          },
          select: {
            completedAt: true,
            amount: true,
          },
        }),
      ])

    // Calculate total earned (lifetime earnings)
    // INCLUDES: EARNED and PROCESSED earnings (all valid earnings)
    // EXCLUDES: CANCELLED earnings (these were refunded/revoked, so never actually earned)
    const totalEarnedResult = await db.referralEarning.aggregate({
      where: {
        referrerId: userId,
        // Explicitly exclude CANCELLED earnings - they were revoked/refunded and should never count
        status: {
          not: ReferralEarningStatus.CANCELLED,
        },
      },
      _sum: {
        amount: true,
      },
    })

    const totalEarned = totalEarnedResult._sum.amount
      ? Number(totalEarnedResult._sum.amount)
      : 0

    // Calculate available to withdraw
    // CRITICAL: Only sum earnings that passed the strict filter above:
    // - status = EARNED
    // - withdrawalId IS NULL
    const availableToWithdraw = referralEarnings.reduce(
      (sum, earning) => sum + Number(earning.amount),
      0
    )

    return {
      refKey: user?.refKey ?? null,
      totalReferrals: {
        sellers: sellerReferrals,
        buyers: buyerReferrals,
        total: sellerReferrals + buyerReferrals,
      },
      lastWithdrawal: lastWithdrawal
        ? {
            date: lastWithdrawal.completedAt || null,
            amount: Number(lastWithdrawal.amount),
          }
        : null,
      totalEarned,
      availableToWithdraw,
    }
  }

  /**
   * Get commission/service fee data for seller dashboard
   * Returns unpaid commission, active payment cycle, and total paid
   *
   * PAYMENT FLEXIBILITY:
   * - totalPending: All NOT_PAYABLE commissions (can be < 2000 for optional payment)
   * - activeCycle: Only exists when >= 2000 (required payment with 3-day deadline)
   * - Sellers can optionally pay any amount < 2000 anytime
   * - When >= 2000, cycle is created and payment becomes required
   */
  public async getCommissionData(sellerId: string): Promise<{
    totalPending: number // Total NOT_PAYABLE commissions (can be < 2000 for optional payment)
    activeCycle: {
      id: string
      payableAmount: number
      dueDate: Date
      daysRemaining: number // Negative if overdue
      daysOverdue: number
      lateFee: number // Rs 20 per day overdue
      totalAmount: number
      status: "ACTIVE" | "OVERDUE"
      ordersCount: number
    } | null // Only exists when totalPending >= 2000 (required payment)
    nextCycleAmount: number // Amount that will trigger next cycle (NOT_PAYABLE if no active cycle)
    totalPaid: number // Total commission paid
  }> {
    const LATE_FEE_PER_DAY = 20

    // Fetch all data in parallel
    const [notPayablePayments, activeCycle, paidPayments] = await Promise.all([
      // Get all NOT_PAYABLE payments (below threshold or waiting for cycle to be paid)
      db.payment.findMany({
        where: {
          sellerId,
          status: PaymentStatus.NOT_PAYABLE,
        },
        select: {
          commission: true,
        },
      }),
      // Get active payment cycle
      db.commissionPaymentCycle.findUnique({
        where: {
          sellerId_status: {
            sellerId,
            status: CommissionPaymentStatus.ACTIVE,
          },
        },
        include: {
          payments: {
            select: {
              id: true,
            },
          },
        },
      }),
      // Get total paid commissions
      db.payment.aggregate({
        where: {
          sellerId,
          status: PaymentStatus.PAID,
        },
        _sum: {
          commission: true,
        },
      }),
    ])

    // Calculate total pending (NOT_PAYABLE)
    const totalPending = notPayablePayments.reduce(
      (sum, payment) => sum + Number(payment.commission),
      0
    )

    // Calculate total paid
    const totalPaid = Number(paidPayments._sum?.commission || 0)

    // Process active cycle if it exists
    let activeCycleData: {
      id: string
      payableAmount: number
      dueDate: Date
      daysRemaining: number
      daysOverdue: number
      lateFee: number
      totalAmount: number
      status: "ACTIVE" | "OVERDUE"
      ordersCount: number
    } | null = null

    if (activeCycle) {
      const now = new Date()
      const dueDate = activeCycle.dueDate
      const daysDiff = Math.floor(
        (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      )
      const daysRemaining = daysDiff
      const daysOverdue = daysDiff < 0 ? Math.abs(daysDiff) : 0
      const lateFee = daysOverdue * LATE_FEE_PER_DAY
      const totalAmount = Number(activeCycle.payableAmount) + lateFee
      const status: "ACTIVE" | "OVERDUE" =
        daysOverdue > 0 ? "OVERDUE" : "ACTIVE"

      activeCycleData = {
        id: activeCycle.id,
        payableAmount: Number(activeCycle.payableAmount),
        dueDate: activeCycle.dueDate,
        daysRemaining,
        daysOverdue,
        lateFee,
        totalAmount,
        status,
        ordersCount: activeCycle.payments.length,
      }
    }

    // Calculate next cycle amount
    // If there's an active cycle, this is the amount that will trigger next cycle after current one is paid
    // If no active cycle, this is the current NOT_PAYABLE amount
    const nextCycleAmount = activeCycle ? totalPending : totalPending

    return {
      totalPending,
      activeCycle: activeCycleData,
      nextCycleAmount,
      totalPaid,
    }
  }

  /**
   * Get order detail for seller negotiation/bid placement
   * Sellers can view any pending order that hasn't been confirmed yet
   * This returns the data needed for the negotiation panel
   */
  public async getOrderDetailForNegotiation(
    orderId: string,
    sellerId: string
  ): Promise<SellerOrderDetailForNegotiationData | null> {
    // First, get seller's farms to check if they have an accepted bid
    const allSellerFarms = await db.farm.findMany({
      where: { ownerId: sellerId },
      select: { id: true },
    })
    const sellerFarmIds = allSellerFarms.map((f) => f.id)

    const order = await db.order.findFirst({
      where: {
        id: orderId,
        // Allow viewing:
        // 1. Pending/scheduled orders (for negotiation)
        // 2. Confirmed orders where seller's farm was accepted (to show confirmation message)
        OR: [
          {
            status: {
              in: [
                OrderStatus.ORDER_PENDING,
                OrderStatus.ORDER_SCHEDULED, // For recurring orders
              ],
            },
          },
          {
            status: OrderStatus.ORDER_CONFIRMED,
            farmId: {
              in: sellerFarmIds.length > 0 ? sellerFarmIds : ["dummy"], // If no farms, use dummy to prevent match
            },
          },
        ],
      },
      include: {
        // Include buyer information (phone excluded for privacy during negotiation)
        buyer: {
          select: {
            id: true,
            name: true,
            // phone excluded - sellers should not see buyer phone during negotiation
          },
        },
        // Include farm information (only if order is already confirmed - but we're showing pending orders)
        farm: {
          select: {
            id: true,
            name: true,
            type: true,
            subType: true,
          },
        },
      },
    })

    if (!order) {
      return null
    }

    // Parse delivery location (stored as JSON string)
    let deliveryLocationString = ""
    try {
      if (order.deliveryLocation) {
        const locationData =
          typeof order.deliveryLocation === "string"
            ? JSON.parse(order.deliveryLocation)
            : order.deliveryLocation
        deliveryLocationString =
          typeof locationData === "object" && locationData !== null
            ? locationData.fullAddress || JSON.stringify(locationData)
            : String(order.deliveryLocation)
      }
    } catch {
      deliveryLocationString = String(order.deliveryLocation || "")
    }

    // Parse quantity (stored as String - can be JSON or plain number)
    // Unit is determined by product type, not from quantity string
    let quantityValue = 0
    if (order.quantity) {
      const qtyStr = String(order.quantity).trim()

      // Try parsing as JSON first (e.g., '{"value": 100, "unit": "kg"}')
      let isJson = false
      try {
        const quantityData = JSON.parse(qtyStr)
        if (
          typeof quantityData === "object" &&
          quantityData !== null &&
          "value" in quantityData
        ) {
          quantityValue = Number(quantityData.value) || 0
          isJson = true
        }
      } catch {
        // Not JSON, continue to parse as string
      }

      // If not JSON, parse as plain string (e.g., "100", "100 kg", "1,200 liters")
      // We only extract the numeric value, unit comes from product type
      if (!isJson && qtyStr) {
        // Try to extract number from string
        // Pattern: number (with optional commas and decimals) followed by optional unit text
        const numberMatch = qtyStr.match(/^(\d+(?:[\d,]*\.?\d+)?)/)
        if (numberMatch && numberMatch[1]) {
          // Extract the numeric value only
          quantityValue = parseFloat(numberMatch[1].replace(/,/g, "")) || 0
        } else {
          // Fallback: try parsing entire string as number
          const numValue = parseFloat(qtyStr.replace(/,/g, ""))
          if (!isNaN(numValue)) {
            quantityValue = numValue
          }
        }
      }
    }

    // Get unit from product type (not from quantity string)
    const quantityUnit = getUnitFor(order.productType)

    // Fetch seller's farms that match the order product type and are active
    const sellerFarms = await db.farm.findMany({
      where: {
        ownerId: sellerId,
        type: order.productType,
        farmStatus: "ACTIVE", // Only show active farms
      },
      select: {
        id: true,
        name: true,
        province: true,
        district: true,
        tehsil: true,
        capacityMode: true,
        capacityUnit: true,
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Transform farms to the required format
    const transformedFarms = sellerFarms.map((farm) => ({
      id: farm.id,
      name: farm.name,
      province: farm.province,
      district: farm.district,
      tehsil: farm.tehsil,
      capacityMode: farm.capacityMode,
      capacityUnit: farm.capacityUnit,
      availableSellingCapacity: Number(farm.availableSellingCapacity),
      availableDailyCapacity: Number(farm.availableDailyCapacity),
      totalDailyCapacity: farm.totalDailyCapacity
        ? Number(farm.totalDailyCapacity)
        : null,
    }))

    // Base order data
    const orderData: SellerOrderDetailForNegotiationData = {
      // Basic order information
      id: order.id,
      buyerId: order.buyerId,
      farmId: order.farmId || "",
      productType: order.productType,
      productSubType: order.productSubType || "",
      quantity: quantityValue,
      quantityUnit,
      status: order.status,
      deliveryDate: order.deliveryDate,
      deliveryTimeSlot: {
        startTime: order.deliveryTimeSlotStart,
        endTime: order.deliveryTimeSlotEnd,
        timezone: "PKT", // Default timezone
      },
      hasOwnVehicle: order.hasOwnVehicle,
      expiresAt: order.expiresAt || undefined,
      deliveryLocation: deliveryLocationString,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,

      // Buyer information (phone excluded for privacy during negotiation)
      buyerName: order.buyer?.name || "Unknown Buyer",

      // Seller's farms that match the order product type
      sellerFarms: transformedFarms,
    }

    // Only include egg-specific fields when productType is EGG
    if (order.productType === "EGG") {
      orderData.eggSize = order.eggSize || undefined
      orderData.eggCategory = order.eggCategory || undefined
    }

    if (order.productType === "CHICKEN") {
      orderData.weightRangeInKgPerUnit =
        order.weightRangeInKgPerUnit || undefined
    }

    return orderData
  }

  /**
   * Get seller's bid for a specific order
   * Returns the bid data if the seller has placed a bid on this order
   */
  public async getMyBidForOrder(
    sellerId: string,
    orderId: string
  ): Promise<SellerBidData | null> {
    // Get all farms owned by the seller
    const sellerFarms = await db.farm.findMany({
      where: {
        ownerId: sellerId,
      },
      select: {
        id: true,
      },
    })

    if (sellerFarms.length === 0) {
      return null
    }

    const farmIds = sellerFarms.map((farm) => farm.id)

    // Find active bid (pending or countered) from any of seller's farms for this order that hasn't expired
    const now = new Date()
    const bid = await db.bid.findFirst({
      where: {
        orderId,
        farmId: {
          in: farmIds,
        },
        status: {
          in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED],
        },
        expiresAt: { gt: now },
      },
      include: {
        // Include counter offer (each bid can only have one counter offer)
        bidResponses: {
          where: {
            action: "COUNTER",
          },
          select: {
            id: true,
            counterPricePerUnit: true,
            counterTransportOffer: true,
            counterOfferAccepted: true,
            counterOfferRejected: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" }, // Get most recent counter offer first
          take: 1, // Business logic expects only one counter offer per bid, but take 1 as defensive measure
        },
      },
    })

    if (!bid) {
      return null
    }

    // Get counter offer if exists (each bid can only have one counter offer)
    // Type assertion needed because Prisma's include type inference isn't working properly here
    const bidWithResponses = bid as Prisma.BidGetPayload<{
      include: { bidResponses: true }
    }>
    const counterOffer = bidWithResponses.bidResponses?.[0] ?? null
    const hasCounterOffer =
      counterOffer !== null &&
      !counterOffer.counterOfferAccepted &&
      !counterOffer.counterOfferRejected

    // Calculate counter total amount if we have counter price and quantity
    // Note: We need to get order quantity to calculate total, but we'll let the service layer handle this
    // For now, we'll return the counter price per unit and let frontend calculate if needed

    return {
      id: bid.id,
      orderId: bid.orderId,
      farmId: bid.farmId,
      pricePerUnit: Number(bid.pricePerUnit),
      totalAmount: Number(bid.totalAmount),
      offersTransport: bid.offersTransport,
      status: bid.status,
      bidAttemptNumber: bid.bidAttemptNumber,
      createdAt: bid.createdAt.toISOString(),
      expiresAt: bid.expiresAt.toISOString(),
      hasCounterOffer,
      counterPricePerUnit: counterOffer?.counterPricePerUnit
        ? Number(counterOffer.counterPricePerUnit)
        : undefined,
      counterTotalAmount: undefined, // Will be calculated in service layer if needed
      counterTransportOffer: counterOffer?.counterTransportOffer ?? undefined,
      counterOfferCreatedAt: counterOffer?.createdAt.toISOString(),
      counterOfferExpiresAt: undefined, // BidResponse doesn't have expiresAt, bid expiry is handled at bid level
      counterOfferAccepted: counterOffer
        ? counterOffer.counterOfferAccepted
        : false,
      bidResponseId: counterOffer?.id, // Include bidResponseId for accepting/rejecting counter offers
    }
  }

  /**
   * Get detailed order information for a specific order (seller side)
   * This includes all the data needed for the order detail page
   * Returns conditional data based on order status:
   * - Buyer info: always included, but phone number only when order is confirmed or later
   * - Driver info: only when order is dispatched, arrived, delivered, or buyer is on way/arrived
   */
  public async getOrderDetail(
    sellerId: string,
    orderId: string
  ): Promise<SellerOrderDetailData | null> {
    const now = new Date()

    const order = await db.order.findFirst({
      where: {
        id: orderId,
        // Only return orders where seller has placed a bid
        bids: {
          some: {
            farm: {
              ownerId: sellerId,
            },
          },
        },
      },
      include: {
        // Include buyer information
        buyer: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        // Include farm and seller information
        farm: {
          include: {
            owner: {
              select: {
                id: true,
                name: true,
                sellerLevel: true,
                createdAt: true,
              },
            },
          },
        },
        // Include transport assignment
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
            driverCode: true,
            codeGeneratedAt: true,
            codeExpiresAt: true,
            isCodeVerified: true,
          },
        },
        // Include cancellation information
        cancellation: {
          select: {
            reasonCategory: true,
            cancelledByID: true,
            cancelledAt: true,
          },
        },
        // Include activities to infer cancellation stage and build timeline
        activities: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            activityType: true,
            createdAt: true,
          },
        },
        // Include bids for counting and seller's bid status
        bids: {
          where: {
            farm: {
              ownerId: sellerId,
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            status: true,
            expiresAt: true,
            bidResponses: {
              where: {
                action: "COUNTER",
              },
              select: {
                counterOfferRejected: true,
                counterOfferAccepted: true,
              },
              take: 1,
            },
          },
        },
        // Include reviews to check if order has been reviewed
        reviews: {
          where: {
            sellerId: sellerId,
          },
          select: {
            id: true,
          },
        },
        // Include contract information if it's a recurring order
        contract: {
          select: {
            id: true,
          },
        },
      },
    })

    if (!order) {
      return null
    }

    // Get seller's bid information
    const sellerBids = order.bids || []
    const latestBid = sellerBids[0] || null
    const hasMyBid = sellerBids.length > 0

    // Determine bid status
    let myBidStatus: SellerOrderDetailData["myBidStatus"] = "NO_BID"
    let bidExpiresAt: Date | undefined = undefined
    let hasCounterOffer = false

    if (latestBid) {
      bidExpiresAt = latestBid.expiresAt
      const counterResponse = latestBid.bidResponses?.[0]
      const hasRejectedCounter = counterResponse?.counterOfferRejected === true
      const hasAcceptedCounter = counterResponse?.counterOfferAccepted === true

      if (latestBid.status === BidStatus.BID_PENDING) {
        if (counterResponse && !hasRejectedCounter && !hasAcceptedCounter) {
          myBidStatus = "BID_COUNTERED"
          hasCounterOffer = true
        } else {
          myBidStatus = "BID_PENDING"
        }
      } else if (latestBid.status === BidStatus.BID_ACCEPTED) {
        myBidStatus = "BID_ACCEPTED"
      } else if (latestBid.status === BidStatus.BID_REJECTED) {
        myBidStatus = "BID_REJECTED"
      } else if (latestBid.status === BidStatus.BID_WITHDRAWN) {
        myBidStatus = "BID_WITHDRAWN"
      } else if (latestBid.status === BidStatus.BID_EXPIRED) {
        myBidStatus = "BID_EXPIRED"
      } else if (latestBid.status === BidStatus.BID_COUNTERED) {
        myBidStatus = "BID_COUNTERED"
        hasCounterOffer = true
      }
    }

    // Count active bids (not expired) - includes both pending and countered bids
    // Need to fetch all bids on the order, not just seller's bids
    const allBids = await db.bid.findMany({
      where: {
        orderId: order.id,
        status: {
          in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED],
        },
        expiresAt: { gt: now },
      },
      select: {
        id: true,
      },
    })
    const activeBidsCount = allBids.length

    // Determine buyer info - always include buyer info, but phone only when confirmed or later
    // IMPORTANT: Buyer phone number is ONLY included when order is confirmed or later
    // During bidding stage (ORDER_PENDING), buyerInfo.phone will be undefined
    const buyerInfo: SellerOrderDetailData["buyerInfo"] = {
      id: order.buyer?.id || order.buyerId,
      name: order.buyer?.name || "Unknown",
      // Phone number only included when order is confirmed or later
      ...(order.status === OrderStatus.ORDER_CONFIRMED ||
      order.status === OrderStatus.ORDER_DISPATCHED ||
      order.status === OrderStatus.ORDER_ARRIVED ||
      order.status === OrderStatus.ORDER_DELIVERED ||
      order.status === OrderStatus.BUYER_ON_WAY ||
      order.status === OrderStatus.BUYER_ARRIVED
        ? {
            phone: order.buyerPhone || order.buyer?.phone || "",
          }
        : {}),
    }

    // Determine transport info - include code fields when order is confirmed and seller is offering transport
    let driverName: string | undefined = undefined
    let driverPhone: string | undefined = undefined
    let vehicleNumber: string | undefined = undefined
    let driverCode: string | undefined = undefined
    let codeGeneratedAt: Date | undefined = undefined
    let codeExpiresAt: Date | undefined = undefined
    let isCodeVerified: boolean = false
    let isSellerSelfDispatching = false
    if (order.transportAssignment) {
      // Always include driver details if transport assignment exists
      driverName = order.transportAssignment.driverName || undefined
      driverPhone = order.transportAssignment.driverPhone || undefined
      vehicleNumber = order.transportAssignment.vehicleNumber || undefined

      // Include code fields when order is confirmed and seller is offering transport (hasOwnVehicle is false)
      if (
        order.status === OrderStatus.ORDER_CONFIRMED &&
        !order.hasOwnVehicle
      ) {
        driverCode = order.transportAssignment.driverCode || undefined
        codeGeneratedAt = order.transportAssignment.codeGeneratedAt || undefined
        codeExpiresAt = order.transportAssignment.codeExpiresAt || undefined
        isCodeVerified = order.transportAssignment.isCodeVerified || false
      }

      const sellerSelfDispatchStatuses = new Set<$Enums.OrderStatus>([
        OrderStatus.ORDER_DISPATCHED,
        OrderStatus.ORDER_ARRIVED,
        OrderStatus.ORDER_DELIVERED,
      ])
      if (
        !order.hasOwnVehicle &&
        sellerSelfDispatchStatuses.has(order.status) &&
        order.transportAssignment.isCodeVerified !== true
      ) {
        isSellerSelfDispatching = true
      }
    }

    // Determine cancellation details
    let cancelledBy: "BUYER" | "SELLER" | "SYSTEM" | undefined
    if (order.cancellation) {
      if (order.cancellation.cancelledByID === order.buyerId) {
        cancelledBy = "BUYER"
      } else if (order.cancellation.cancelledByID === sellerId) {
        cancelledBy = "SELLER"
      } else {
        cancelledBy = "SYSTEM"
      }
    }

    // Infer the stage at which the order was cancelled
    let lastStage: $Enums.OrderStatus = order.isRecurringOrder
      ? OrderStatus.ORDER_SCHEDULED
      : OrderStatus.ORDER_PENDING

    let cancelledAtStage: $Enums.OrderStatus | undefined

    // Build timeline from activities
    const timeline = {
      placedAt: order.createdAt,
      confirmedAt: undefined as Date | undefined,
      dispatchedAt: undefined as Date | undefined,
      buyerOnWayAt: undefined as Date | undefined,
      arrivedAt: undefined as Date | undefined,
      buyerArrivedAt: undefined as Date | undefined,
      deliveredAt: undefined as Date | undefined,
      cancelledAt: undefined as Date | undefined,
      scheduledFor: order.isRecurringOrder ? order.deliveryDate : undefined,
      scheduledWindow: order.isRecurringOrder
        ? `${order.deliveryTimeSlotStart}–${order.deliveryTimeSlotEnd} PKT`
        : undefined,
      pendingAt: order.isRecurringOrder ? undefined : order.createdAt,
    }

    for (const activity of order.activities) {
      switch (activity.activityType) {
        case ActivityType.BID_ACCEPTED:
          // Treat bid accepted as the order being confirmed
          if (!timeline.confirmedAt) {
            timeline.confirmedAt = activity.createdAt
          }
          lastStage = OrderStatus.ORDER_CONFIRMED
          break
        case ActivityType.ORDER_CONFIRMED:
          timeline.confirmedAt = activity.createdAt
          lastStage = OrderStatus.ORDER_CONFIRMED
          break
        case ActivityType.ORDER_DISPATCHED:
          timeline.dispatchedAt = activity.createdAt
          lastStage = OrderStatus.ORDER_DISPATCHED
          break
        case ActivityType.BUYER_ON_WAY:
          timeline.buyerOnWayAt = activity.createdAt
          // Map to dispatched for unified UI when buyer provides transport
          if (order.hasOwnVehicle && !timeline.dispatchedAt) {
            timeline.dispatchedAt = activity.createdAt
          }
          lastStage = OrderStatus.ORDER_DISPATCHED
          break
        case ActivityType.ORDER_ARRIVED:
          timeline.arrivedAt = activity.createdAt
          lastStage = OrderStatus.ORDER_ARRIVED
          break
        case ActivityType.BUYER_ARRIVED:
          timeline.buyerArrivedAt = activity.createdAt
          // Map to arrived for unified UI when buyer provides transport
          if (order.hasOwnVehicle && !timeline.arrivedAt) {
            timeline.arrivedAt = activity.createdAt
          }
          lastStage = OrderStatus.ORDER_ARRIVED
          break
        case ActivityType.ORDER_DELIVERED:
          timeline.deliveredAt = activity.createdAt
          lastStage = OrderStatus.ORDER_DELIVERED
          break
        case ActivityType.ORDER_CANCELLED:
          timeline.cancelledAt = activity.createdAt
          // Record stage at the moment of cancellation
          cancelledAtStage = lastStage
          break
      }
    }

    // Fallback: if order is cancelled but no explicit cancel activity exists
    if (order.status === OrderStatus.ORDER_CANCELLED && !cancelledAtStage) {
      cancelledAtStage = lastStage
    }

    return {
      // Basic order information
      id: order.id,
      buyerId: order.buyerId,
      farmId: order.farmId || null,
      productType: order.productType,
      productSubType: order.productSubType || null,
      quantity: order.quantity,
      totalAmount: order.totalAmount?.toString() || "0",
      pricePerUnit: order.pricePerUnit ? Number(order.pricePerUnit) : undefined,
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      deliveryDate: order.deliveryDate,
      deliveryTimeSlot: {
        startTime: order.deliveryTimeSlotStart,
        endTime: order.deliveryTimeSlotEnd,
        timezone: "PKT", // Default timezone
      },
      hasOwnVehicle: order.hasOwnVehicle,
      expiresAt: order.expiresAt || undefined,
      isRecurringOrder: order.isRecurringOrder,
      autoConfirm: order.autoConfirm,
      autoConfirmAt: order.autoConfirmAt || undefined,
      adminNotes: order.adminNotes || undefined,

      // Product-specific details
      weightRangeInKgPerUnit: order.weightRangeInKgPerUnit || undefined,
      eggSize: order.eggSize || undefined,
      eggCategory: order.eggCategory || undefined,

      // Delivery information
      deliveryLocation: order.deliveryLocation || "",
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
      specialRequirements: order.adminNotes || undefined,

      // Transport information (conditional)
      driverName,
      driverPhone,
      vehicleNumber,
      // Transport code fields (only when order is confirmed and seller is offering transport)
      driverCode,
      codeGeneratedAt,
      codeExpiresAt,
      isCodeVerified,
      isSellerSelfDispatching,

      // Buyer information (conditional)
      buyerInfo,

      // Order lifecycle - get deliveredAt from timeline (activities)
      deliveredAt: timeline.deliveredAt,
      hasReview: order.reviews.length > 0,

      // Cancellation information
      cancellationReason: order.cancellation?.reasonCategory || undefined,
      cancelledBy,
      cancelledAtStage,

      // Bid information
      activeBidsCount,
      myBidStatus,
      bidExpiresAt,
      hasMyBid,
      hasCounterOffer,

      // Contract information
      contractId: order.contractId || undefined,
      contractOrderSeq: order.contractOrderSeq || undefined,

      // Timeline data
      timeline,
    }
  }

  /**
   * Place a bid on an order
   * Validates order status, farm ownership, bid attempts, and creates bid with activity
   */
  public async placeBid(data: PlaceBidData): Promise<PlaceBidResponse> {
    const MAX_BID_ATTEMPTS_ON_AN_ORDER =
      Number(process.env.MAX_BID_ATTEMPTS_ON_AN_ORDER) || 3
    // Validate BID_EXPIRY_HOURS with default fallback to 10 hours if missing or invalid
    const BID_EXPIRY_HOURS_RAW = Number(process.env.BID_EXPIRY_HOURS)
    const BID_EXPIRY_HOURS =
      isNaN(BID_EXPIRY_HOURS_RAW) || BID_EXPIRY_HOURS_RAW <= 0
        ? 10
        : BID_EXPIRY_HOURS_RAW

    // Pre-validate inputs outside transaction for better performance
    if (data.pricePerUnit <= 0 || data.totalAmount <= 0) {
      throw new Error("Invalid price values")
    }

    // Use transaction to ensure data consistency
    // Add timeout and maxWait to prevent "Transaction already closed" errors
    return db.$transaction(
      async (tx) => {
        // OPTIMIZATION: Run parallel queries instead of sequential
        const [order, farm, existingBids] = await Promise.all([
          // 1. Get order details
          tx.order.findUnique({
            where: { id: data.orderId },
            select: {
              id: true,
              status: true,
              expiresAt: true,
              buyerId: true,
              quantity: true,
              productType: true,
              hasOwnVehicle: true,
            },
          }),

          // 2. Get farm details
          tx.farm.findUnique({
            where: { id: data.farmId },
            select: {
              id: true,
              ownerId: true,
              name: true,
              farmStatus: true,
              capacityMode: true,
              availableSellingCapacity: true,
              availableDailyCapacity: true,
              capacityUnit: true,
            },
          }),

          // 3. Get existing bids (combined query for both checks)
          tx.bid.findMany({
            where: {
              orderId: data.orderId,
              farmId: data.farmId,
            },
            select: {
              id: true,
              status: true,
              bidAttemptNumber: true,
            },
            orderBy: {
              bidAttemptNumber: "desc",
            },
          }),
        ])

        // Quick validations
        if (!order) {
          throw new Error("Order not found")
        }

        if (!farm) {
          throw new Error("Farm not found")
        }

        if (farm.ownerId !== data.sellerId) {
          throw new Error("You do not own this farm")
        }

        if (farm.farmStatus !== "ACTIVE") {
          throw new Error(
            "Farm is not active. Cannot place bids with inactive farms."
          )
        }

        // Check if order is still pending
        if (order.status !== OrderStatus.ORDER_PENDING) {
          throw new Error(
            `Cannot place bid on order with status: ${order.status}. Order must be in ORDER_PENDING status.`
          )
        }

        // Check if order has expired
        if (order.expiresAt && order.expiresAt < new Date()) {
          throw new Error(
            "Order has expired. Cannot place bid on expired orders."
          )
        }

        // Validate transport offer: if buyer provides transport (hasOwnVehicle = true),
        // seller cannot offer transport
        if (order.hasOwnVehicle && data.offersTransport) {
          throw new Error(
            "Cannot offer transport. This order requires the buyer to provide their own vehicle."
          )
        }

        // OPTIMIZATION: Use utility function for quantity parsing
        const orderQuantityValue = parseOrderQuantity(order.quantity)

        // OPTIMIZATION: Use utility function for capacity validation
        validateCapacity(
          {
            capacityMode: farm.capacityMode,
            availableSellingCapacity: Number(farm.availableSellingCapacity),
            availableDailyCapacity: Number(farm.availableDailyCapacity),
            capacityUnit: farm.capacityUnit,
          },
          orderQuantityValue
        )

        // OPTIMIZATION: Process existing bids efficiently
        const acceptedBid = existingBids.find(
          (bid) => bid.status === BidStatus.BID_ACCEPTED
        )
        if (acceptedBid) {
          throw new Error(
            "You already have an accepted bid on this order. Cannot place new bids once a bid is accepted."
          )
        }

        // Calculate next bid attempt number
        const nextBidAttemptNumber =
          existingBids.length > 0 ? existingBids[0].bidAttemptNumber + 1 : 1

        // Check if max bid attempts reached
        if (nextBidAttemptNumber > MAX_BID_ATTEMPTS_ON_AN_ORDER) {
          throw new Error(
            `Maximum bid attempts (${MAX_BID_ATTEMPTS_ON_AN_ORDER}) reached for this order.`
          )
        }

        // Calculate bid expiry
        const expiresAt = new Date(
          Date.now() + BID_EXPIRY_HOURS * 60 * 60 * 1000
        )

        // OPTIMIZATION: Create bid and activity in parallel
        const [bid] = await Promise.all([
          // Create the bid
          tx.bid.create({
            data: {
              orderId: data.orderId,
              farmId: data.farmId,
              pricePerUnit: data.pricePerUnit,
              totalAmount: data.totalAmount,
              offersTransport: data.offersTransport,
              status: BidStatus.BID_PENDING,
              bidAttemptNumber: nextBidAttemptNumber,
              expiresAt,
            },
          }),

          // Create activity record in parallel
          tx.activity.create({
            data: {
              subjectType: ActivitySubjectType.ORDER,
              orderId: data.orderId,
              performedById: data.sellerId,
              activityType: ActivityType.BID_SUBMITTED,
              description: "Bid Received",
              metadata: {
                farmId: data.farmId,
                farmName: farm.name,
                pricePerUnit: data.pricePerUnit,
                totalAmount: data.totalAmount,
                offersTransport: data.offersTransport,
                bidAttemptNumber: nextBidAttemptNumber,
                productType: order.productType,
              },
            },
          }),
        ])

        return {
          id: bid.id,
          orderId: bid.orderId,
          farmId: bid.farmId,
          pricePerUnit: Number(bid.pricePerUnit),
          totalAmount: Number(bid.totalAmount),
          offersTransport: bid.offersTransport,
          status: bid.status,
          bidAttemptNumber: bid.bidAttemptNumber,
          expiresAt: bid.expiresAt,
          createdAt: bid.createdAt,
        }
      },
      {
        maxWait: 15000, // Increased slightly for better reliability
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  /**
   * Withdraw a seller bid (allowed when bid is pending or countered and not expired)
   */
  public async withdrawBid(
    data: WithdrawBidData
  ): Promise<WithdrawBidResponse> {
    return db.$transaction(
      async (tx) => {
        // Load bid with farm and order to validate ownership and state
        const bid = await tx.bid.findUnique({
          where: { id: data.bidId },
          include: {
            farm: { select: { id: true, ownerId: true } },
            order: { select: { id: true, status: true, expiresAt: true } },
          },
        })

        if (!bid) {
          throw new Error("Bid not found")
        }

        if (bid.farm.ownerId !== data.sellerId) {
          throw new Error("This bid does not belong to your farms")
        }

        // Only allow withdraw while order is pending and bid not expired
        if (bid.order.status !== OrderStatus.ORDER_PENDING) {
          throw new Error("Cannot withdraw: order is no longer pending")
        }

        if (bid.expiresAt < new Date()) {
          throw new Error("Cannot withdraw: bid has already expired")
        }

        // Only allow when bid status is pending or countered
        if (
          !(
            bid.status === BidStatus.BID_PENDING ||
            bid.status === BidStatus.BID_COUNTERED
          )
        ) {
          throw new Error("Cannot withdraw: bid is already finalized")
        }

        const updated = await tx.bid.update({
          where: { id: bid.id },
          data: { status: BidStatus.BID_WITHDRAWN },
          select: { id: true, status: true, updatedAt: true },
        })

        // ActivityType.BID_WITHDRAWN is not active in schema; skipping activity log

        return {
          id: updated.id,
          status: updated.status,
          updatedAt: updated.updatedAt,
        }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  /**
   * Accept a counter offer from buyer
   * Validates seller owns the bid and calls safelyAcceptBid with counter offer details
   */
  public async acceptCounterOffer(data: {
    sellerId: string
    bidResponseId: string
  }): Promise<{ success: true }> {
    // Get the counter offer (BidResponse) with bid and order details
    const bidResponse = await db.bidResponse.findUnique({
      where: { id: data.bidResponseId },
      include: {
        bid: {
          include: {
            farm: { select: { ownerId: true } },
            order: { select: { id: true, status: true, quantity: true } },
          },
        },
      },
    })

    if (!bidResponse) {
      throw new Error("Counter offer not found")
    }

    // Validate seller owns the bid
    if (bidResponse.bid.farm.ownerId !== data.sellerId) {
      throw new Error("This counter offer does not belong to your bid")
    }

    // Validate counter offer is still active
    if (bidResponse.counterOfferAccepted || bidResponse.counterOfferRejected) {
      throw new Error("Counter offer has already been accepted or rejected")
    }

    // Validate it's actually a counter offer
    if (bidResponse.action !== "COUNTER") {
      throw new Error("BidResponse is not a counter offer")
    }

    // Validate order is still pending
    if (bidResponse.bid.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error(
        "Cannot accept counter offer. Order is no longer pending."
      )
    }

    // Parse order quantity
    const qtyMatch = bidResponse.bid.order.quantity.match(/\d+[\d,]*/)
    const orderQuantity = qtyMatch
      ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
      : 0

    if (orderQuantity === 0) {
      throw new Error("Invalid order quantity")
    }

    // Get counter offer price
    const counterPricePerUnit = bidResponse.counterPricePerUnit
      ? Number(bidResponse.counterPricePerUnit)
      : null

    if (!counterPricePerUnit || counterPricePerUnit <= 0) {
      throw new Error("Invalid counter offer price")
    }

    // Calculate counter total amount
    const counterTotalAmount = counterPricePerUnit * orderQuantity

    // Call safelyAcceptBid with counter offer details
    await orderRepository.safelyAcceptBid({
      orderId: bidResponse.bid.orderId,
      bidId: bidResponse.bidId,
      farmId: bidResponse.bid.farmId,
      pricePerUnit: counterPricePerUnit,
      totalAmount: counterTotalAmount,
      performedById: data.sellerId,
      isCounterOffer: true,
      bidResponseId: data.bidResponseId,
      orderQuantity,
    })

    return { success: true }
  }

  /**
   * Reject a counter offer from buyer
   * Marks the BidResponse as rejected
   */
  public async rejectCounterOffer(data: {
    sellerId: string
    bidResponseId: string
  }): Promise<{ success: true }> {
    return db.$transaction(
      async (tx) => {
        // Get the counter offer with bid and farm details
        const bidResponse = await tx.bidResponse.findUnique({
          where: { id: data.bidResponseId },
          include: {
            bid: {
              include: {
                farm: { select: { ownerId: true } },
              },
            },
          },
        })

        if (!bidResponse) {
          throw new Error("Counter offer not found")
        }

        // Validate seller owns the bid
        if (bidResponse.bid.farm.ownerId !== data.sellerId) {
          throw new Error("This counter offer does not belong to your bid")
        }

        // Validate counter offer is still active
        if (
          bidResponse.counterOfferAccepted ||
          bidResponse.counterOfferRejected
        ) {
          throw new Error("Counter offer has already been accepted or rejected")
        }

        // Validate it's actually a counter offer
        if (bidResponse.action !== "COUNTER") {
          throw new Error("BidResponse is not a counter offer")
        }

        // Atomically reject the counter offer
        const updateResult = await tx.bidResponse.updateMany({
          where: {
            id: data.bidResponseId,
            counterOfferAccepted: false,
            counterOfferRejected: false,
          },
          data: {
            counterOfferRejected: true,
            counterOfferRejectedAt: new Date(),
          },
        })

        if (updateResult.count === 0) {
          throw new Error(
            "Unable to reject counter offer. It may have already been accepted or rejected."
          )
        }

        return { success: true }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  /**
   * Get orders for a seller
   * Returns orders where seller has placed a bid, with essential data only for the orders component
   *
   * FRONTEND USAGE (SellerOrderListItem component):
   * - id: Used in order title display (line 121) and navigation to order details (line 73)
   * - productType: Displayed in product info section (line 133)
   * - quantity: Parsed and normalized for display in product info (lines 62-70, 133)
   * - status: Used in shouldShowSellerPriceInfo() (line 77) and getSellerOrderDisplayStatus() (line 90)
   * - totalAmount: Displayed only if shouldShowSellerPriceInfo() returns true (lines 76-80)
   * - deliveryDate: Used in formatDeliverySchedule() or formatDateConsistent() (lines 156-157)
   * - deliveryTimeSlot: Used in formatDeliverySchedule() (line 156)
   * - expiresAt: Used in shouldShowSellerPriceInfo() (line 77) and getSellerOrderDisplayStatus() (line 102)
   * - buyerName: Displayed in buyer info section (line 152)
   * - buyerLocation: Displayed in location info section (line 138)
   * - myBidStatus: Used in getSellerOrderDisplayStatus() for badge display (lines 91-99, 124-126)
   * - bidExpiresAt: Used in getSellerOrderDisplayStatus() (line 101)
   *
   * Excludes:
   * - Expired orders (ORDER_EXPIRED status)
   * - Cancelled orders (ORDER_CANCELLED status)
   * - Scheduled orders (ORDER_SCHEDULED status - these are contract orders)
   * - Pending orders that have expired (ORDER_PENDING with expiresAt <= now)
   * - Orders where the LATEST seller's bid is rejected (BID_REJECTED status)
   * - Orders where the LATEST seller's bid is withdrawn (BID_WITHDRAWN status)
   * - Orders where the LATEST seller's bid has a rejected counter offer (counterOfferRejected = true)
   *
   */
  public async getOrders(options: {
    sellerId: string
    page?: number
    limit?: number
    orderId?: string
    productType?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
    status?: string
  }): Promise<SellerRecentOrderData[]> {
    const {
      sellerId,
      page,
      limit,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    } = options
    const now = new Date()

    // Determine if pagination is requested
    const usePagination = page !== undefined && limit !== undefined
    const defaultLimit = 6 // Default for recent orders
    const actualLimit = usePagination ? limit : defaultLimit
    const actualPage = usePagination ? page : 1
    const skip = usePagination ? (actualPage - 1) * actualLimit : 0

    // QUERY 1: Get all farms owned by the seller
    // Purpose: Find which farms belong to this seller to identify their bids
    // Used for: Filtering bids to only those from seller's farms
    const sellerFarms = await db.farm.findMany({
      where: {
        ownerId: sellerId,
      },
      select: {
        id: true,
      },
    })

    if (sellerFarms.length === 0) {
      return []
    }

    const farmIds = sellerFarms.map((farm) => farm.id)

    // QUERY 2: Find valid order IDs where seller has placed bids
    // Purpose: Identify which orders the seller has placed bids on, excluding orders where latest bid is rejected/withdrawn
    // We use a subquery approach to filter at database level
    // Step 2a: Get all bids to find order IDs
    const allBidsFromSeller = await db.bid.findMany({
      where: {
        farmId: { in: farmIds },
      },
      select: {
        orderId: true,
        id: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    })

    if (allBidsFromSeller.length === 0) {
      return []
    }

    // Step 2b: Group by orderId and find latest bid per order, then filter out invalid ones
    const orderBidMap = new Map<
      string,
      { bidId: string; status: BidStatus; createdAt: Date }[]
    >()
    for (const bid of allBidsFromSeller) {
      if (!orderBidMap.has(bid.orderId)) {
        orderBidMap.set(bid.orderId, [])
      }
      orderBidMap.get(bid.orderId)!.push({
        bidId: bid.id,
        status: bid.status,
        createdAt: bid.createdAt,
      })
    }

    // Step 2c: Filter order IDs where latest bid is NOT rejected or withdrawn
    const validOrderIds: string[] = []
    for (const [orderId, bids] of orderBidMap.entries()) {
      // Get latest bid (first one since sorted by createdAt desc)
      const latestBid = bids[0]
      if (
        latestBid.status !== BidStatus.BID_REJECTED &&
        latestBid.status !== BidStatus.BID_WITHDRAWN
      ) {
        validOrderIds.push(orderId)
      }
    }

    if (validOrderIds.length === 0) {
      return []
    }

    // Step 2d: Check for rejected counter offers on latest bids
    // Get latest bids for valid orders to check for rejected counter offers
    const latestBidsForValidOrders = await db.bid.findMany({
      where: {
        farmId: { in: farmIds },
        orderId: { in: validOrderIds },
      },
      select: {
        id: true,
        orderId: true,
        status: true,
        createdAt: true,
        bidResponses: {
          where: {
            action: "COUNTER",
            counterOfferRejected: true,
          },
          select: {
            id: true,
          },
          take: 1,
        },
      },
      orderBy: { createdAt: "desc" },
    })

    // Group by orderId and get latest bid per order
    const latestBidPerOrder = new Map<
      string,
      (typeof latestBidsForValidOrders)[0]
    >()
    for (const bid of latestBidsForValidOrders) {
      if (!latestBidPerOrder.has(bid.orderId)) {
        latestBidPerOrder.set(bid.orderId, bid)
      }
    }

    // Filter out orders where latest bid has rejected counter offer
    const finalValidOrderIds = validOrderIds.filter((orderId) => {
      const latestBid = latestBidPerOrder.get(orderId)
      if (!latestBid) return false
      // Exclude if latest bid has a rejected counter offer
      return latestBid.bidResponses.length === 0
    })

    if (finalValidOrderIds.length === 0) {
      return []
    }

    const orderIds = finalValidOrderIds

    // QUERY 3: Fetch full order data with related information
    // Purpose: Get all order details needed for the list item component
    // Note: Invalid bids (rejected/withdrawn) are already filtered at database level, so fetch exactly what's needed
    const fetchLimit = usePagination ? skip + actualLimit : defaultLimit // For non-paginated (recent orders), use default limit

    // Build where clause with filters
    const orderWhereClause: Prisma.OrderWhereInput = {
      id: { in: orderIds },
      isRecurringOrder: false, // Exclude contract-generated orders (handled separately)
      NOT: {
        OR: [
          { status: OrderStatus.ORDER_EXPIRED }, // Exclude expired orders
          { status: OrderStatus.ORDER_CANCELLED }, // Exclude cancelled orders
          { status: OrderStatus.ORDER_SCHEDULED }, // Exclude scheduled contract orders
          {
            // Exclude pending orders that have expired
            AND: [
              { status: OrderStatus.ORDER_PENDING },
              { expiresAt: { lte: now } },
            ],
          },
        ],
      },
    }

    // Order ID filter - exact match (no debouncing needed, direct query)
    if (orderId) {
      orderWhereClause.id = {
        in: orderIds.filter((id) => id === orderId), // Filter orderIds to only include matching ID
      }
    }

    // Product Type filter - exact enum match
    if (productType && productType !== "all") {
      orderWhereClause.productType = productType as $Enums.FarmType
    }

    // Status filter - exact enum match
    if (status && status !== "all") {
      orderWhereClause.status = status as OrderStatus
    }

    // Date filtering
    if (dateFilter && dateFilter !== "all") {
      const today = new Date()
      let dateCondition: Prisma.OrderWhereInput = {}

      switch (dateFilter) {
        case "today": {
          const start = new Date(
            Date.UTC(
              today.getUTCFullYear(),
              today.getUTCMonth(),
              today.getUTCDate()
            )
          )
          const end = new Date(start)
          end.setUTCHours(23, 59, 59, 999)
          dateCondition = { deliveryDate: { gte: start, lte: end } }
          break
        }
        case "week": {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
          dateCondition = { deliveryDate: { gte: weekAgo } }
          break
        }
        case "month": {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
          dateCondition = { deliveryDate: { gte: monthAgo } }
          break
        }
        case "last3months": {
          const threeMonthsAgo = new Date(
            today.getTime() - 90 * 24 * 60 * 60 * 1000
          )
          dateCondition = { deliveryDate: { gte: threeMonthsAgo } }
          break
        }
        case "custom": {
          if (startDate || endDate) {
            const range: Prisma.DateTimeFilter<"Order"> = {}
            if (startDate) {
              range.gte = new Date(startDate)
            }
            if (endDate) {
              const endDateTime = new Date(endDate)
              endDateTime.setHours(23, 59, 59, 999)
              range.lte = endDateTime
            }
            dateCondition = { deliveryDate: range }
          }
          break
        }
      }

      if (Object.keys(dateCondition).length > 0) {
        orderWhereClause.AND = ([] as Prisma.OrderWhereInput[]).concat(
          (orderWhereClause.AND as Prisma.OrderWhereInput[] | undefined) ?? [],
          [dateCondition]
        )
      }
    }

    const orders = await db.order.findMany({
      where: orderWhereClause,
      include: {
        // BUYER DATA: Only fetch buyer name (used in line 152 of component)
        buyer: {
          select: {
            name: true, // Used for: buyerName prop in component
          },
        },
        // BID DATA: Fetch seller's bids to determine bid status
        // Used for: myBidStatus and bidExpiresAt props in component
        bids: {
          where: {
            farmId: { in: farmIds }, // Only seller's bids
          },
          select: {
            id: true, // Not used in response, but needed for query
            status: true, // Used for: Determining myBidStatus (BID_PENDING, BID_ACCEPTED, etc.)
            expiresAt: true, // Used for: bidExpiresAt prop and checking if bid expired
            bidResponses: {
              where: {
                action: "COUNTER", // Only counter offers
              },
              select: {
                counterOfferAccepted: true, // Used for: Checking if counter offer is still active
                counterOfferRejected: true, // Used for: Checking if counter offer is still active
              },
              orderBy: { createdAt: "desc" }, // Get most recent counter offer first
              take: 1, // Business logic expects only one counter offer per bid, but take 1 as defensive measure
            },
          },
          orderBy: { createdAt: "desc" }, // Get most recent bid first
        },
      },
      // Simple sort by createdAt (most recent first) at database level
      orderBy: { createdAt: "desc" },
      take: fetchLimit, // Fetch exactly what's needed (filtering done at database level)
    })

    // FINAL SAFETY CHECK: Filter out orders that violate exclusion criteria
    // This ensures all exclusion conditions are met before sending response to frontend
    const filteredOrders = orders.filter((order) => {
      // Exclude expired orders (ORDER_EXPIRED status)
      if (order.status === OrderStatus.ORDER_EXPIRED) {
        return false
      }

      // Exclude cancelled orders (ORDER_CANCELLED status)
      if (order.status === OrderStatus.ORDER_CANCELLED) {
        return false
      }

      // Exclude scheduled orders (ORDER_SCHEDULED status - these are contract orders)
      if (order.status === OrderStatus.ORDER_SCHEDULED) {
        return false
      }

      // Exclude pending orders that have expired (ORDER_PENDING with expiresAt <= now)
      if (
        order.status === OrderStatus.ORDER_PENDING &&
        order.expiresAt &&
        order.expiresAt <= now
      ) {
        return false
      }

      // Get seller's bids for this order (already filtered to seller's farms)
      const sellerBids = order.bids

      if (sellerBids.length === 0) {
        // If no bids, we shouldn't have this order in the list
        return false
      }

      // Get the latest bid (first one since ordered by createdAt desc)
      const latestBid = sellerBids[0]

      // Exclude orders where the LATEST seller's bid is rejected (BID_REJECTED status)
      if (latestBid.status === BidStatus.BID_REJECTED) {
        return false
      }

      // Exclude orders where the LATEST seller's bid is withdrawn (BID_WITHDRAWN status)
      if (latestBid.status === BidStatus.BID_WITHDRAWN) {
        return false
      }

      // Exclude orders where the LATEST seller's bid has a rejected counter offer (counterOfferRejected = true)
      const latestBidCounterResponse = latestBid.bidResponses?.[0]
      if (
        latestBidCounterResponse &&
        latestBidCounterResponse.counterOfferRejected === true
      ) {
        return false
      }

      // All exclusion criteria passed
      return true
    })

    // Apply pagination after filtering
    const paginatedOrders = usePagination
      ? filteredOrders.slice(skip, skip + actualLimit)
      : filteredOrders.slice(0, defaultLimit)

    // MAP: Transform database data to API response format
    // Each field is mapped to match what the frontend component expects
    return paginatedOrders.map((order) => {
      // BID STATUS LOGIC: Determine seller's bid status for this order
      // Purpose: Calculate myBidStatus and bidExpiresAt props used in component
      // Used in component: getSellerOrderDisplayStatus() function (lines 86-107)

      // Get the most recent bid from seller (already ordered by createdAt desc in query)
      const sellerBid = order.bids[0]

      // Find active bid (pending or countered, not expired)
      // Active bid takes priority over most recent bid for status calculation
      const activeBid = order.bids.find(
        (bid) =>
          (bid.status === BidStatus.BID_PENDING ||
            bid.status === BidStatus.BID_COUNTERED) &&
          bid.expiresAt &&
          bid.expiresAt > now
      )

      // Initialize bid status variables
      // Used for: myBidStatus prop in component (line 91-99, 124-126)
      let myBidStatus:
        | "NO_BID"
        | "BID_SENT"
        | "BID_PENDING"
        | "BID_ACCEPTED"
        | "BID_REJECTED"
        | "BID_COUNTERED"
        | "BID_EXPIRED"
        | "BID_WITHDRAWN" = "NO_BID"

      // Used for: bidExpiresAt prop in component (line 101)
      let bidExpiresAt: string | undefined = undefined

      if (activeBid || sellerBid) {
        const bid = activeBid || sellerBid
        if (bid) {
          bidExpiresAt = bid.expiresAt?.toISOString()

          // Check for counter offer from buyer
          // If counter offer exists and not accepted/rejected, status becomes BID_COUNTERED
          const counterResponse = bid.bidResponses?.[0]
          const hasCounterOffer =
            counterResponse &&
            !counterResponse.counterOfferAccepted &&
            !counterResponse.counterOfferRejected

          // Map database bid status to component bid status
          switch (bid.status) {
            case BidStatus.BID_PENDING:
              // If there's a counter offer, it's actually countered, not just pending
              myBidStatus = hasCounterOffer ? "BID_COUNTERED" : "BID_PENDING"
              break
            case BidStatus.BID_COUNTERED:
              myBidStatus = "BID_COUNTERED"
              break
            case BidStatus.BID_ACCEPTED:
              myBidStatus = "BID_ACCEPTED"
              break
            case BidStatus.BID_REJECTED:
              myBidStatus = "BID_REJECTED"
              break
            case BidStatus.BID_WITHDRAWN:
              myBidStatus = "BID_WITHDRAWN"
              break
            case BidStatus.BID_EXPIRED:
              myBidStatus = "BID_EXPIRED"
              break
            default:
              myBidStatus = "BID_SENT"
          }

          // Check if bid expired by time (even if status is still PENDING)
          // This handles cases where bid status hasn't been updated but expiry time passed
          if (
            bid.expiresAt &&
            bid.expiresAt <= now &&
            myBidStatus === "BID_PENDING"
          ) {
            myBidStatus = "BID_EXPIRED"
          }
        }
      }

      // PARSE DELIVERY LOCATION: Extract full address from JSON
      // Purpose: Convert deliveryLocation JSON to readable string for buyerLocation prop
      // Used in component: Displayed in location info section (line 138)
      let deliveryLocationString = ""
      try {
        if (order.deliveryLocation) {
          const locationData =
            typeof order.deliveryLocation === "string"
              ? JSON.parse(order.deliveryLocation)
              : order.deliveryLocation
          deliveryLocationString =
            typeof locationData === "object" && locationData !== null
              ? locationData.fullAddress || JSON.stringify(locationData)
              : String(order.deliveryLocation)
        }
      } catch {
        deliveryLocationString = String(order.deliveryLocation || "")
      }

      // RETURN: Map to API response format matching SellerRecentOrderData type
      // Each field corresponds to a prop in SellerOrderListItem component
      return {
        // id: Used in component line 121 (title) and line 73 (navigation)
        id: order.id,

        // productType: Used in component line 133 (product info display)
        productType: order.productType,

        // quantity: Used in component lines 62-70 (parsed and normalized) and line 133 (display)
        quantity: order.quantity,

        // totalAmount: Used in component line 79 (only if shouldShowSellerPriceInfo returns true)
        totalAmount: order.totalAmount?.toString() || "0",

        // status: Used in component line 77 (shouldShowSellerPriceInfo) and line 90 (getSellerOrderDisplayStatus)
        status: order.status,

        // deliveryDate: Used in component lines 156-157 (formatDeliverySchedule or formatDateConsistent)
        deliveryDate: order.deliveryDate.toISOString().split("T")[0],

        // deliveryTimeSlot: Used in component line 156 (formatDeliverySchedule)
        deliveryTimeSlot: {
          startTime: order.deliveryTimeSlotStart,
          endTime: order.deliveryTimeSlotEnd,
          timezone: "PKT",
        },

        // expiresAt: Used in component line 77 (shouldShowSellerPriceInfo) and line 102 (getSellerOrderDisplayStatus)
        expiresAt: order.expiresAt?.toISOString(),

        // buyerName: Used in component line 152 (buyer info display)
        buyerName: order.buyer?.name || "Unknown Buyer",

        // buyerLocation: Used in component line 138 (location info display)
        buyerLocation: deliveryLocationString,

        // deliveryTehsil: Used in component for formatted location display
        deliveryTehsil: order.deliveryTehsil || "",

        // deliveryDistrict: Used in component for formatted location display
        deliveryDistrict: order.deliveryDistrict || "",

        // deliveryProvince: Used in component for formatted location display
        deliveryProvince: order.deliveryProvince || "",

        // myBidStatus: Used in component lines 91-99 and 124-126 (getSellerOrderDisplayStatus for badge)
        myBidStatus,

        // bidExpiresAt: Used in component line 101 (getSellerOrderDisplayStatus)
        bidExpiresAt,
      }
    })
  }

  /**
   * Get filtered count of orders for a seller with same filters as getOrders
   * This ensures the count matches the filtered results
   */
  public async getFilteredOrdersCount(options: {
    sellerId: string
    orderId?: string
    productType?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
    status?: string
  }): Promise<number> {
    const {
      sellerId,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    } = options
    const now = new Date()

    // Get all farms owned by the seller
    const sellerFarms = await db.farm.findMany({
      where: {
        ownerId: sellerId,
      },
      select: {
        id: true,
      },
    })

    if (sellerFarms.length === 0) {
      return 0
    }

    const farmIds = sellerFarms.map((farm) => farm.id)

    // Find all bids from seller's farms to get order IDs
    const bidsFromSeller = await db.bid.findMany({
      where: {
        farmId: { in: farmIds },
      },
      select: {
        orderId: true,
      },
    })

    if (bidsFromSeller.length === 0) {
      return 0
    }

    // Get unique order IDs (seller may have multiple bids on same order)
    const orderIds = [...new Set(bidsFromSeller.map((bid) => bid.orderId))]

    // Build where clause with same filters as getOrders
    const orderWhereClause: Prisma.OrderWhereInput = {
      id: { in: orderIds },
      isRecurringOrder: false,
      NOT: {
        OR: [
          { status: OrderStatus.ORDER_EXPIRED },
          { status: OrderStatus.ORDER_CANCELLED },
          { status: OrderStatus.ORDER_SCHEDULED },
          {
            AND: [
              { status: OrderStatus.ORDER_PENDING },
              { expiresAt: { lte: now } },
            ],
          },
        ],
      },
    }

    // Order ID filter - exact match
    if (orderId) {
      orderWhereClause.id = {
        in: orderIds.filter((id) => id === orderId),
      }
    }

    // Product Type filter - exact enum match
    if (productType && productType !== "all") {
      orderWhereClause.productType = productType as $Enums.FarmType
    }

    // Status filter - exact enum match
    if (status && status !== "all") {
      orderWhereClause.status = status as OrderStatus
    }

    // Date filtering (same logic as getOrders)
    if (dateFilter && dateFilter !== "all") {
      const today = new Date()
      let dateCondition: Prisma.OrderWhereInput = {}

      switch (dateFilter) {
        case "today": {
          const start = new Date(
            Date.UTC(
              today.getUTCFullYear(),
              today.getUTCMonth(),
              today.getUTCDate()
            )
          )
          const end = new Date(start)
          end.setUTCHours(23, 59, 59, 999)
          dateCondition = { deliveryDate: { gte: start, lte: end } }
          break
        }
        case "week": {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
          dateCondition = { deliveryDate: { gte: weekAgo } }
          break
        }
        case "month": {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
          dateCondition = { deliveryDate: { gte: monthAgo } }
          break
        }
        case "last3months": {
          const threeMonthsAgo = new Date(
            today.getTime() - 90 * 24 * 60 * 60 * 1000
          )
          dateCondition = { deliveryDate: { gte: threeMonthsAgo } }
          break
        }
        case "custom": {
          if (startDate || endDate) {
            const range: Prisma.DateTimeFilter<"Order"> = {}
            if (startDate) {
              range.gte = new Date(startDate)
            }
            if (endDate) {
              const endDateTime = new Date(endDate)
              endDateTime.setHours(23, 59, 59, 999)
              range.lte = endDateTime
            }
            dateCondition = { deliveryDate: range }
          }
          break
        }
      }

      if (Object.keys(dateCondition).length > 0) {
        orderWhereClause.AND = ([] as Prisma.OrderWhereInput[]).concat(
          (orderWhereClause.AND as Prisma.OrderWhereInput[] | undefined) ?? [],
          [dateCondition]
        )
      }
    }

    // Count orders with filters applied
    return db.order.count({
      where: orderWhereClause,
    })
  }

  /**
   * Get total count of orders for a seller (unfiltered)
   * This includes all orders where seller has placed a bid, except recurring orders
   * @deprecated Use getFilteredOrdersCount for filtered counts
   */
  public async getTotalOrdersCount(sellerId: string): Promise<number> {
    const now = new Date()

    // Get all farms owned by the seller
    const sellerFarms = await db.farm.findMany({
      where: {
        ownerId: sellerId,
      },
      select: {
        id: true,
      },
    })

    if (sellerFarms.length === 0) {
      return 0
    }

    const farmIds = sellerFarms.map((farm) => farm.id)

    // Count orders where seller has placed a bid
    // We need to count distinct orders that have bids from seller's farms
    const bidsFromSeller = await db.bid.findMany({
      where: {
        farmId: { in: farmIds },
      },
      select: {
        orderId: true,
      },
    })

    if (bidsFromSeller.length === 0) {
      return 0
    }

    const orderIds = [...new Set(bidsFromSeller.map((bid) => bid.orderId))]

    return db.order.count({
      where: {
        id: { in: orderIds },
        isRecurringOrder: false,
        NOT: {
          OR: [
            { status: OrderStatus.ORDER_EXPIRED },
            { status: OrderStatus.ORDER_CANCELLED },
            { status: OrderStatus.ORDER_SCHEDULED },
            {
              AND: [
                { status: OrderStatus.ORDER_PENDING },
                { expiresAt: { lte: now } },
              ],
            },
          ],
        },
      },
    })
  }

  /**
   * Get activities for a seller with filtering based on environment variable
   * Returns activities for orders where seller has placed bids
   *
   * Activities shown are determined by ALLOWED_SELLER_ORDER_ACTIVITY_TYPES env variable.
   * If the environment variable is not set or empty, no activities will be returned.
   *
   * Valid activity types include:
   * - BID_ACCEPTED - when buyer accepts seller's bid (not when seller accepts buyer's counter)
   * - BID_COUNTERED - when buyer sends counter offer on seller's bid (derived from BidResponse)
   * - ORDER_ARRIVED - when order arrives at destination
   * - ORDER_DELIVERED - when order is delivered
   * - BUYER_ON_WAY - when buyer is on the way with own vehicle
   * - BUYER_ARRIVED - when buyer has arrived at seller/farm or pickup point
   *
   * Bid activities (BID_ACCEPTED, BID_COUNTERED) are excluded if:
   * - Order is expired or cancelled
   * - Bid is expired, rejected, or withdrawn
   * - Counter offer is rejected (excludes all bid-related activities for that bid)
   *
   * This ensures no bid activities are shown for invalid orders or bids
   */
  public async getActivities(
    sellerId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    activities: Array<{
      id: string
      orderId: string
      activityType: ActivityType
      description: string
      metadata: Record<string, unknown> | null
      createdAt: Date
      performedById: string
      orderProductType: string | null
    }>
    totalCount: number
  }> {
    const now = new Date()

    // Get allowed activity types from environment variable
    const allowedActivityTypes = this.getAllowedActivityTypes()

    // Get all farms owned by the seller
    const sellerFarms = await db.farm.findMany({
      where: { ownerId: sellerId },
      select: { id: true },
    })

    if (sellerFarms.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    const farmIds = sellerFarms.map((farm) => farm.id)

    // Get all bids from seller's farms to identify relevant orders
    const sellerBids = await db.bid.findMany({
      where: {
        farmId: { in: farmIds },
      },
      select: {
        id: true,
        orderId: true,
        status: true,
        expiresAt: true,
        order: {
          select: {
            id: true,
            status: true,
            expiresAt: true,
            productType: true,
          },
        },
      },
    })

    if (sellerBids.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    // Create a map of orderId -> valid bids for that order
    const orderBidMap = new Map<
      string,
      Array<{ bidId: string; status: BidStatus; expiresAt: Date }>
    >()

    for (const bid of sellerBids) {
      // Exclude expired, rejected, or withdrawn bids
      // IMPORTANT: BID_ACCEPTED bids should always be included regardless of expiresAt
      // because once accepted, they are valid even if the original expiration date passed
      const isBidExpired =
        bid.status !== BidStatus.BID_ACCEPTED && bid.expiresAt <= now
      const isBidInvalid =
        bid.status === BidStatus.BID_EXPIRED ||
        bid.status === BidStatus.BID_REJECTED ||
        bid.status === BidStatus.BID_WITHDRAWN

      if (isBidExpired || isBidInvalid) {
        continue
      }

      // Exclude if order is expired or cancelled
      const order = bid.order
      const isOrderExpired =
        order.status === OrderStatus.ORDER_EXPIRED ||
        order.status === OrderStatus.ORDER_CANCELLED ||
        (order.status === OrderStatus.ORDER_PENDING &&
          order.expiresAt !== null &&
          order.expiresAt <= now)

      if (isOrderExpired) {
        continue
      }

      if (!orderBidMap.has(bid.orderId)) {
        orderBidMap.set(bid.orderId, [])
      }
      orderBidMap.get(bid.orderId)!.push({
        bidId: bid.id,
        status: bid.status,
        expiresAt: bid.expiresAt,
      })
    }

    const validOrderIds = Array.from(orderBidMap.keys())

    if (validOrderIds.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    // Get all valid bid IDs for filtering
    const validBidIds = new Set<string>()
    for (const bids of orderBidMap.values()) {
      for (const bid of bids) {
        validBidIds.add(bid.bidId)
      }
    }

    // Fetch farmIds for all valid orders (to check if bid was accepted)
    const ordersWithFarm = await db.order.findMany({
      where: { id: { in: validOrderIds } },
      select: { id: true, farmId: true },
    })
    const orderFarmIdMap = new Map<string, string | null>()
    for (const order of ordersWithFarm) {
      orderFarmIdMap.set(order.id, order.farmId)
    }

    // Get all rejected counter offers for seller's bids (to exclude them from activities)
    const rejectedCounterOffers = await db.bidResponse.findMany({
      where: {
        action: "COUNTER",
        counterOfferRejected: true,
        bid: {
          farmId: { in: farmIds },
          orderId: { in: validOrderIds },
        },
      },
      select: {
        bidId: true,
      },
    })
    const rejectedCounterOfferBidIds = new Set(
      rejectedCounterOffers.map((co) => co.bidId)
    )

    // Fetch activities for these orders
    // We'll filter by activity types and then validate against bid status
    const fetchLimit = page * limit * 2 // Fetch more to account for filtering

    // Only use activity types from environment variable - no defaults
    const activityTypesToFetch: ActivityType[] = allowedActivityTypes

    if (activityTypesToFetch.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    const allActivities = await db.activity.findMany({
      where: {
        orderId: { in: validOrderIds },
        activityType: {
          in: activityTypesToFetch,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: fetchLimit,
      select: {
        id: true,
        orderId: true,
        activityType: true,
        description: true,
        metadata: true,
        createdAt: true,
        performedById: true,
        order: {
          select: {
            productType: true,
            status: true,
            expiresAt: true,
            buyerId: true, // Need buyerId to verify performedById is buyer, not seller
          },
        },
      },
    })

    // Filter activities based on business rules
    const filteredActivities: typeof allActivities = []

    for (const activity of allActivities) {
      const orderId = activity.orderId
      if (!orderId) continue

      const order = activity.order
      if (!order) continue

      // Check if order is expired or cancelled (only relevant for bid activities before acceptance)
      // Post-acceptance activities (BUYER_ON_WAY, BUYER_ARRIVED, ORDER_ARRIVED, ORDER_DELIVERED, etc.)
      // should NOT be filtered by expiration since they only happen after order is accepted
      const isOrderExpired =
        order.status === OrderStatus.ORDER_EXPIRED ||
        order.status === OrderStatus.ORDER_CANCELLED ||
        (order.status === OrderStatus.ORDER_PENDING &&
          order.expiresAt !== null &&
          order.expiresAt <= now)

      // Handle different activity types
      if (activity.activityType === ActivityType.BID_ACCEPTED) {
        // CRITICAL FILTERING RULE: Exclude bid activities if order is expired or cancelled
        // This ensures no bid activities are shown for invalid orders
        if (isOrderExpired) {
          continue
        }
        // Only show BID_ACCEPTED if:
        // 1. Buyer accepted seller's bid (performedById is buyer, not seller)
        // 2. The bid belongs to seller's farm (check metadata.farmId)
        const metadata = activity.metadata as {
          farmId?: string
          isCounterOffer?: boolean
          bidId?: string
        } | null

        if (!metadata?.farmId) {
          continue
        }

        // Check if this farm belongs to seller
        if (!farmIds.includes(metadata.farmId)) {
          continue
        }

        // Only show if buyer accepted (not seller accepting buyer's counter)
        // If isCounterOffer is true, it means seller accepted buyer's counter - exclude this
        if (metadata.isCounterOffer === true) {
          continue
        }

        // Additional safeguard: Verify performedById is the buyer (not the seller)
        // When seller accepts buyer's counter, performedById = sellerId
        // When buyer accepts seller's bid, performedById = buyerId
        if (activity.performedById === sellerId) {
          continue // Exclude if seller performed the action (seller accepting counter)
        }

        // Verify performedById matches the order's buyerId
        if (order.buyerId && activity.performedById !== order.buyerId) {
          continue // Exclude if performedById is not the buyer
        }

        // CRITICAL FILTERING RULE: Verify the bid is still valid
        // Exclude if bid is expired, rejected, or withdrawn
        // This ensures no bid activities are shown for invalid bids
        const bidsForOrder = orderBidMap.get(orderId) || []
        const bidStillValid = bidsForOrder.some(
          (b) =>
            b.status !== BidStatus.BID_EXPIRED &&
            b.status !== BidStatus.BID_REJECTED &&
            b.status !== BidStatus.BID_WITHDRAWN
        )

        if (!bidStillValid) {
          continue
        }

        // CRITICAL FILTERING RULE: Exclude if counter offer was rejected
        // If counter offer was rejected, don't show any bid activities for this bid
        if (metadata.bidId && rejectedCounterOfferBidIds.has(metadata.bidId)) {
          continue // Skip this activity if bid has a rejected counter offer
        }

        filteredActivities.push(activity)
      } else if (activity.activityType === ActivityType.BID_COUNTERED) {
        // CRITICAL FILTERING RULE: Exclude bid activities if order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // For BID_COUNTERED activities (if they exist), verify the bid belongs to seller
        const metadata = activity.metadata as {
          bidId?: string
          farmId?: string
        } | null

        if (!metadata?.farmId || !farmIds.includes(metadata.farmId)) {
          continue
        }

        // CRITICAL FILTERING RULE: Verify the bid is still valid
        // Exclude if bid is expired, rejected, or withdrawn
        const bidsForOrder = orderBidMap.get(orderId) || []
        const bidStillValid = bidsForOrder.some(
          (b) =>
            b.status !== BidStatus.BID_EXPIRED &&
            b.status !== BidStatus.BID_REJECTED &&
            b.status !== BidStatus.BID_WITHDRAWN
        )

        if (!bidStillValid) {
          continue
        }

        // CRITICAL FILTERING RULE: Exclude if counter offer was rejected
        // If counter offer was rejected, don't show any bid activities for this bid
        if (metadata.bidId && rejectedCounterOfferBidIds.has(metadata.bidId)) {
          continue // Skip this activity if counter offer was rejected
        }

        filteredActivities.push(activity)
      } else if (
        activity.activityType === ActivityType.ORDER_DISPATCHED ||
        activity.activityType === ActivityType.ORDER_ARRIVED ||
        activity.activityType === ActivityType.ORDER_DELIVERED
      ) {
        // For ORDER_DISPATCHED, ORDER_ARRIVED and ORDER_DELIVERED, only show if:
        // 1. Order has seller's bid (seller was involved)
        // 2. Order has a farmId (meaning a bid was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderBidMap.has(orderId)) {
          // Check if order has a farmId (bid was accepted)
          const orderFarmId = orderFarmIdMap.get(orderId)
          if (orderFarmId) {
            filteredActivities.push(activity)
          }
        }
      } else if (
        activity.activityType === ActivityType.BUYER_ON_WAY ||
        activity.activityType === ActivityType.BUYER_ARRIVED
      ) {
        // For BUYER_ON_WAY and BUYER_ARRIVED, only show if:
        // 1. Order has seller's bid (seller was involved)
        // 2. Order has a farmId (meaning a bid was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderBidMap.has(orderId)) {
          // Check if order has a farmId (bid was accepted)
          const orderFarmId = orderFarmIdMap.get(orderId)
          if (orderFarmId) {
            filteredActivities.push(activity)
          }
        }
      }
    }

    // Sort by createdAt desc (maintain order)
    filteredActivities.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    )

    // Apply pagination
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedActivities = filteredActivities.slice(startIndex, endIndex)

    // Calculate total count
    let totalCount: number
    if (filteredActivities.length < fetchLimit) {
      // We've seen all activities
      totalCount = filteredActivities.length
    } else {
      // Need to count all matching activities
      // This is an approximation - for exact count, we'd need to fetch all and filter
      // For now, we'll use the filtered count as an estimate
      totalCount = filteredActivities.length
    }

    return {
      activities: paginatedActivities.map((activity) => ({
        id: activity.id,
        orderId: activity.orderId!,
        activityType: activity.activityType,
        description: activity.description,
        metadata: activity.metadata as Record<string, unknown> | null,
        createdAt: activity.createdAt,
        performedById: activity.performedById,
        orderProductType: activity.order?.productType || null,
      })),
      totalCount,
    }
  }

  /**
   * Get allowed activity types from environment variable
   * This method parses the ALLOWED_SELLER_ORDER_ACTIVITY_TYPES environment variable
   * If not set, returns empty array (no activities will be returned)
   */
  private getAllowedActivityTypes(): ActivityType[] {
    try {
      const raw = process.env.ALLOWED_SELLER_ORDER_ACTIVITY_TYPES
      if (!raw) return []

      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []

      // Validate that all items are valid ActivityType values
      return parsed.filter((item): item is ActivityType =>
        Object.values(ActivityType).includes(item as ActivityType)
      )
    } catch {
      return []
    }
  }

  /**
   * Mark order as delivered by seller
   * This is used when buyer has own vehicle and has arrived at the farm
   * Creates an activity record and updates order status to ORDER_DELIVERED
   * Returns the updated order detail data
   */
  public async markOrderDelivered(
    orderId: string,
    sellerId: string
  ): Promise<SellerOrderDetailData> {
    // First, verify the order exists and belongs to seller's farm
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        // Only return orders where seller has placed a bid
        bids: {
          some: {
            farm: {
              ownerId: sellerId,
            },
          },
        },
      },
      include: {
        farm: {
          include: {
            owner: {
              select: {
                id: true,
                name: true,
                sellerLevel: true,
                createdAt: true,
              },
            },
          },
        },
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
          },
        },
      },
    })

    if (!order) {
      throw new Error(
        "Order not found or you don't have permission to access it"
      )
    }

    // Check if order is already delivered - if so, just return the order data
    if (order.status === OrderStatus.ORDER_DELIVERED) {
      const existingOrderData = await this.getOrderDetail(sellerId, orderId)
      if (!existingOrderData) {
        throw new Error(
          "Order is already delivered but failed to retrieve order details"
        )
      }
      return existingOrderData
    }

    // Verify order status based on transport type
    if (order.hasOwnVehicle) {
      // For buyer's own vehicle: status must be BUYER_ARRIVED
      if (order.status !== OrderStatus.BUYER_ARRIVED) {
        throw new Error(
          `Cannot mark as delivered. Order status must be BUYER_ARRIVED. Current status: ${order.status}`
        )
      }
    } else {
      // For seller's transport: status must be ORDER_ARRIVED
      if (order.status !== OrderStatus.ORDER_ARRIVED) {
        throw new Error(
          `Cannot mark as delivered. Order status must be ORDER_ARRIVED. Current status: ${order.status}`
        )
      }
    }

    // Use transaction to ensure atomicity: update order status and create activity (only once)
    await db.$transaction(
      async (tx) => {
        // Check if already marked as delivered (prevent duplicate activities)
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DELIVERED,
          },
        })

        if (existingActivity) {
          // Already marked as delivered, ensure order status is also ORDER_DELIVERED
          // Fetch current order status from within transaction to avoid stale data
          const currentOrder = await tx.order.findUnique({
            where: { id: order.id },
            select: { status: true },
          })

          if (
            currentOrder &&
            currentOrder.status !== OrderStatus.ORDER_DELIVERED
          ) {
            await tx.order.update({
              where: { id: order.id },
              data: {
                status: OrderStatus.ORDER_DELIVERED,
              },
            })
          }
          // Order is already delivered - referral earnings should already exist
          // But ensure they exist (idempotent check) in case they were missed
          await this.createReferralEarningsForDeliveredOrder(
            tx,
            order.id,
            order.buyerId,
            sellerId
          )
          // Order is already delivered - payment should already exist
          // But ensure it exists (idempotent check) in case it was missed
          await this.createPaymentAndManageCycle(tx, order.id, sellerId)
          // Order is already delivered, transaction will complete and we'll fetch order detail after
          return
        }

        // Update order status to ORDER_DELIVERED
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.ORDER_DELIVERED,
          },
        })

        // Create activity record
        await tx.activity.create({
          data: {
            subjectType: ActivitySubjectType.ORDER,
            orderId: order.id,
            performedById: sellerId,
            activityType: ActivityType.ORDER_DELIVERED,
            description: "Order has been delivered to buyer.",
            metadata: {
              hasOwnVehicle: order.hasOwnVehicle,
            },
          },
        })

        // CRITICAL: Create ReferralEarning records for buyer and seller referrals
        // This must be done atomically within the same transaction
        await this.createReferralEarningsForDeliveredOrder(
          tx,
          order.id,
          order.buyerId,
          sellerId
        )

        // CRITICAL: Create Payment record and manage CommissionPaymentCycle
        // This must be done atomically within the same transaction
        await this.createPaymentAndManageCycle(tx, order.id, sellerId)
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )

    // Return updated order detail data
    // Add a small delay to ensure database consistency after transaction
    const updatedOrderData = await this.getOrderDetail(sellerId, orderId)

    if (!updatedOrderData) {
      throw new Error(
        "Failed to retrieve updated order details after marking as delivered"
      )
    }

    return updatedOrderData
  }

  /**
   * Create transport assignment for seller-offered transport
   * Generates a 6-digit code for third-party drivers
   */
  public async createTransportAssignment({
    orderId,
    sellerId,
    driverName,
    driverPhone,
    vehicleNumber,
    isSellerDriver = false,
  }: {
    orderId: string
    sellerId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
    isSellerDriver?: boolean
  }): Promise<{
    driverCode?: string
    codeGeneratedAt?: Date
    codeExpiresAt?: Date
  }> {
    // Find order and verify seller owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        farm: {
          select: {
            ownerId: true,
          },
        },
        transportAssignment: true,
      },
    })

    if (!order) {
      throw new Error("Order not found")
    }

    if (!order.farm) {
      throw new Error("Farm not found for this order")
    }

    // Verify seller owns the farm
    if (order.farm.ownerId !== sellerId) {
      throw new Error(
        "You do not have permission to create transport assignment for this order"
      )
    }

    // Only allow for orders where seller is offering transport
    if (order.hasOwnVehicle) {
      throw new Error(
        "Cannot create transport assignment. This order requires buyer to provide their own vehicle."
      )
    }

    // Validate order status - must be ORDER_CONFIRMED
    if (order.status !== OrderStatus.ORDER_CONFIRMED) {
      throw new Error(
        "Cannot create transport assignment. Order must be confirmed."
      )
    }

    const shouldGenerateDriverCode = !isSellerDriver

    // Generate 6-digit code (100000-999999)
    const generateCode = (): string => {
      return Math.floor(100000 + Math.random() * 900000).toString()
    }

    // Use transaction to ensure atomicity
    return await db.$transaction(
      async (tx) => {
        // Check if transport assignment already exists
        let transportAssignment = await tx.transportAssignment.findUnique({
          where: { orderId },
        })

        const now = new Date()
        const codeExpiresAt = shouldGenerateDriverCode
          ? new Date(now.getTime() + 10 * 60 * 1000) // 10 minutes
          : null
        let driverCode: string | null = null

        if (shouldGenerateDriverCode) {
          driverCode = generateCode()

          // Ensure code is unique (very unlikely but check anyway)
          let existingCode = await tx.transportAssignment.findUnique({
            where: { driverCode },
          })
          while (existingCode) {
            driverCode = generateCode()
            existingCode = await tx.transportAssignment.findUnique({
              where: { driverCode },
            })
          }
        }

        if (transportAssignment) {
          // Update existing transport assignment
          transportAssignment = await tx.transportAssignment.update({
            where: { id: transportAssignment.id },
            data: {
              driverName,
              driverPhone,
              vehicleNumber,
              driverCode,
              codeGeneratedAt: shouldGenerateDriverCode ? now : null,
              codeExpiresAt,
              isCodeVerified: false,
              codeVerifiedAt: null,
              deviceFingerprint: null,
            },
          })
        } else {
          // Create new transport assignment
          transportAssignment = await tx.transportAssignment.create({
            data: {
              orderId,
              driverName,
              driverPhone,
              vehicleNumber,
              driverCode,
              codeGeneratedAt: shouldGenerateDriverCode ? now : null,
              codeExpiresAt,
              isCodeVerified: false,
              codeVerifiedAt: null,
              deviceFingerprint: null,
            },
          })
        }

        return {
          driverCode: transportAssignment.driverCode ?? undefined,
          codeGeneratedAt: transportAssignment.codeGeneratedAt ?? undefined,
          codeExpiresAt: transportAssignment.codeExpiresAt ?? undefined,
        }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )
  }

  /**
   * Regenerate transport code if expired and not verified
   */
  public async regenerateTransportCode({
    orderId,
    sellerId,
  }: {
    orderId: string
    sellerId: string
  }): Promise<{
    driverCode: string
    codeGeneratedAt: Date
    codeExpiresAt: Date
  }> {
    // Find order and verify seller owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        farm: {
          select: {
            ownerId: true,
          },
        },
        transportAssignment: true,
      },
    })

    if (!order) {
      throw new Error("Order not found")
    }

    if (!order.farm) {
      throw new Error("Farm not found for this order")
    }

    // Verify seller owns the farm
    if (order.farm.ownerId !== sellerId) {
      throw new Error(
        "You do not have permission to regenerate transport code for this order"
      )
    }

    if (!order.transportAssignment) {
      throw new Error("Transport assignment not found")
    }

    const transportAssignment = order.transportAssignment

    // Check if code is expired
    if (
      !transportAssignment.codeExpiresAt ||
      transportAssignment.codeExpiresAt >= new Date()
    ) {
      throw new Error("Code cannot be regenerated. It must be expired.")
    }

    // Check if code is already verified
    if (transportAssignment.isCodeVerified) {
      throw new Error(
        "Code cannot be regenerated. It has already been verified."
      )
    }

    // Generate new code
    const generateCode = (): string => {
      return Math.floor(100000 + Math.random() * 900000).toString()
    }

    return await db.$transaction(
      async (tx) => {
        let driverCode = generateCode()

        // Ensure code is unique
        let existingCode = await tx.transportAssignment.findUnique({
          where: { driverCode },
        })
        while (existingCode) {
          driverCode = generateCode()
          existingCode = await tx.transportAssignment.findUnique({
            where: { driverCode },
          })
        }

        const now = new Date()
        const codeExpiresAt = new Date(now.getTime() + 10 * 60 * 1000) // 10 minutes

        const updated = await tx.transportAssignment.update({
          where: { id: transportAssignment.id },
          data: {
            driverCode,
            codeGeneratedAt: now,
            codeExpiresAt,
            isCodeVerified: false,
            codeVerifiedAt: null,
            deviceFingerprint: null,
          },
        })

        return {
          driverCode: updated.driverCode!,
          codeGeneratedAt: updated.codeGeneratedAt!,
          codeExpiresAt: updated.codeExpiresAt!,
        }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )
  }

  /**
   * Start dispatch - Update order status to ORDER_DISPATCHED when seller is transporting themselves
   */
  public async startDispatch({
    orderId,
    sellerId,
  }: {
    orderId: string
    sellerId: string
  }): Promise<{ success: true; orderId: string }> {
    // Find order and verify seller owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        farm: {
          select: {
            ownerId: true,
          },
        },
        transportAssignment: true,
      },
    })

    if (!order) {
      throw new Error("Order not found")
    }

    if (!order.farm) {
      throw new Error("Farm not found for this order")
    }

    // Verify seller owns the farm
    if (order.farm.ownerId !== sellerId) {
      throw new Error(
        "You do not have permission to start dispatch for this order"
      )
    }

    // Only allow for orders where seller is offering transport
    if (order.hasOwnVehicle) {
      throw new Error(
        "Cannot start dispatch. This order requires buyer to provide their own vehicle."
      )
    }

    // Validate order status - must be ORDER_CONFIRMED
    if (order.status !== OrderStatus.ORDER_CONFIRMED) {
      throw new Error(
        "Cannot start dispatch. Order must be confirmed and not already dispatched."
      )
    }

    // Verify transport assignment exists with driver details
    if (!order.transportAssignment) {
      throw new Error(
        "Transport assignment not found. Please create transport assignment first."
      )
    }

    if (
      !order.transportAssignment.driverName ||
      !order.transportAssignment.driverPhone ||
      !order.transportAssignment.vehicleNumber
    ) {
      throw new Error(
        "Transport assignment is incomplete. Please provide all driver details."
      )
    }

    // Use transaction to ensure atomicity
    return await db.$transaction(
      async (tx) => {
        // Check if ORDER_DISPATCHED activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DISPATCHED,
          },
        })

        if (existingActivity) {
          // Already dispatched, return success
          return { success: true, orderId: order.id }
        }

        // Update order status to ORDER_DISPATCHED
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.ORDER_DISPATCHED },
        })

        // Create activity
        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DISPATCHED,
            subjectType: ActivitySubjectType.ORDER,
            description: "Seller has started dispatch of the order",
            performedById: sellerId,
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000,
        timeout: 30000,
      }
    )
  }

  /**
   * Mark seller as arrived at buyer location (when seller is transporting themselves)
   * For seller-offered transport (hasOwnVehicle = false) when seller is the driver
   */
  public async markSellerArrivedAtBuyer({
    orderId,
    sellerId,
  }: {
    orderId: string
    sellerId: string
  }): Promise<{ success: true; orderId: string }> {
    // Find order and verify seller owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        farm: {
          select: {
            ownerId: true,
          },
        },
        transportAssignment: true,
      },
    })

    if (!order) {
      throw new Error("Order not found")
    }

    if (!order.farm) {
      throw new Error("Farm not found for this order")
    }

    // Verify seller owns the farm
    if (order.farm.ownerId !== sellerId) {
      throw new Error(
        "You do not have permission to mark this order as arrived"
      )
    }

    // Only allow for orders where seller is offering transport
    if (order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where seller provides transport."
      )
    }

    // Verify transport assignment exists and has no driver code (seller is transporting themselves)
    if (!order.transportAssignment) {
      throw new Error(
        "Transport assignment not found. Please create transport assignment first."
      )
    }

    const sellerSelfDispatchStatuses = new Set<$Enums.OrderStatus>([
      OrderStatus.ORDER_DISPATCHED,
      OrderStatus.ORDER_ARRIVED,
      OrderStatus.ORDER_DELIVERED,
    ])
    const isSellerSelfDispatching =
      !order.hasOwnVehicle &&
      sellerSelfDispatchStatuses.has(order.status) &&
      order.transportAssignment.isCodeVerified !== true

    // If driverCode exists and dispatch is handled by third-party (code verified), block manual arrival
    if (order.transportAssignment.driverCode && !isSellerSelfDispatching) {
      throw new Error(
        "Cannot mark as arrived. This order uses a third-party driver. Please use the transport verification code."
      )
    }

    // Validate order status - must be ORDER_DISPATCHED
    if (order.status !== OrderStatus.ORDER_DISPATCHED) {
      throw new Error(
        `Cannot mark as arrived. Order status must be ORDER_DISPATCHED. Current status: ${order.status}`
      )
    }

    // Use transaction to ensure atomicity
    return await db.$transaction(
      async (tx) => {
        // Check if ORDER_ARRIVED activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_ARRIVED,
          },
        })

        if (existingActivity) {
          // Already marked as arrived, return success
          return { success: true, orderId: order.id }
        }

        // Update order status to ORDER_ARRIVED
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.ORDER_ARRIVED },
        })

        // Create activity - seller is transporting themselves
        const driverName = order.transportAssignment?.driverName
        const activityDescription = driverName
          ? `Seller (${driverName}) has arrived at buyer location`
          : "Seller has arrived at buyer location"

        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.ORDER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: activityDescription,
            performedById: sellerId,
          },
        })

        return { success: true, orderId: order.id }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  // Transport-specific logic moved to transport repository

  public async getReferralTransactions(options: {
    referrerId: string
    limit?: number
    startDate?: string
    endDate?: string
    cursor?: string // ISO date string - fetch only records before this date
  }): Promise<{
    earnings: Array<{
      id: string
      amount: number
      earnedAt: Date
    }>
    withdrawals: Array<{
      id: string
      amount: number
      requestedAt: Date
    }>
  }> {
    const { referrerId, limit = 15, startDate, endDate, cursor } = options

    // Build date filter for earnings (based on earnedAt)
    const earningDateFilter: Prisma.ReferralEarningWhereInput = {}
    if (startDate || endDate || cursor) {
      earningDateFilter.earnedAt = {}
      if (startDate) {
        earningDateFilter.earnedAt.gte = new Date(startDate)
      }
      if (endDate) {
        const endDateTime = new Date(endDate)
        endDateTime.setHours(23, 59, 59, 999)
        earningDateFilter.earnedAt.lte = endDateTime
      }
      // Cursor: fetch only records before the cursor date (for pagination)
      if (cursor) {
        earningDateFilter.earnedAt.lt = new Date(cursor)
      }
    }

    // Build date filter for withdrawals (based on requestedAt)
    const withdrawalDateFilter: Prisma.ReferralWithdrawalWhereInput = {}
    if (startDate || endDate || cursor) {
      withdrawalDateFilter.requestedAt = {}
      if (startDate) {
        withdrawalDateFilter.requestedAt.gte = new Date(startDate)
      }
      if (endDate) {
        const endDateTime = new Date(endDate)
        endDateTime.setHours(23, 59, 59, 999)
        withdrawalDateFilter.requestedAt.lte = endDateTime
      }
      // Cursor: fetch only records before the cursor date (for pagination)
      if (cursor) {
        withdrawalDateFilter.requestedAt.lt = new Date(cursor)
      }
    }

    // Calculate fetch limit: we need to fetch enough from BOTH earnings and withdrawals
    // to ensure we have enough records after combining and sorting them together.
    // We fetch limit * 2 from each table to account for mixing (e.g., if limit is 15,
    // we might get 10 earnings and 5 withdrawals, so we fetch 30 from each to be safe)
    // If a date filter is applied, we fetch more to ensure good coverage
    const fetchLimit =
      startDate || endDate
        ? Math.max(limit * 2, 100) // At least 100 when filtered, or 2x limit
        : limit * 2 // Fetch 2x limit from each table to ensure enough after mixing

    // Fetch earnings and withdrawals in parallel
    const [earnings, withdrawals] = await Promise.all([
      db.referralEarning.findMany({
        where: {
          referrerId,
          ...earningDateFilter,
        },
        select: {
          id: true,
          amount: true,
          earnedAt: true,
        },
        orderBy: {
          earnedAt: "desc",
        },
        take: fetchLimit,
      }),
      db.referralWithdrawal.findMany({
        where: {
          referrerId,
          ...withdrawalDateFilter,
        },
        select: {
          id: true,
          amount: true,
          requestedAt: true,
        },
        orderBy: {
          requestedAt: "desc",
        },
        take: fetchLimit,
      }),
    ])

    return {
      earnings: earnings.map((e) => ({
        id: e.id,
        amount: Number(e.amount),
        earnedAt: e.earnedAt,
      })),
      withdrawals: withdrawals.map((w) => ({
        id: w.id,
        amount: Number(w.amount),
        requestedAt: w.requestedAt,
      })),
    }
  }

  public async getServiceFeeTransactions(options: {
    sellerId: string
    limit?: number
    startDate?: string
    endDate?: string
    cursor?: string // ISO date string - fetch only records before this date
  }): Promise<{
    transactions: Array<{
      id: string
      amount: number
      createdAt: Date
      status: string
    }>
  }> {
    const { sellerId, limit = 15, startDate, endDate, cursor } = options

    // Build date filter (based on createdAt)
    const dateFilter: Prisma.CommissionPaymentTransactionsWhereInput = {}
    if (startDate || endDate || cursor) {
      dateFilter.createdAt = {}
      if (startDate) {
        dateFilter.createdAt.gte = new Date(startDate)
      }
      if (endDate) {
        const endDateTime = new Date(endDate)
        endDateTime.setHours(23, 59, 59, 999)
        dateFilter.createdAt.lte = endDateTime
      }
      // Cursor: fetch only records before the cursor date (for pagination)
      if (cursor) {
        dateFilter.createdAt.lt = new Date(cursor)
      }
    }

    // Calculate fetch limit: fetch more than needed to account for filtering
    const fetchLimit =
      startDate || endDate
        ? Math.max(limit * 2, 100) // At least 100 when filtered, or 2x limit
        : limit * 2 // Fetch 2x limit to ensure enough after filtering

    // Fetch transactions
    const transactions = await db.commissionPaymentTransactions.findMany({
      where: {
        sellerId,
        ...dateFilter,
      },
      select: {
        id: true,
        totalAmount: true,
        createdAt: true,
        status: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: fetchLimit,
    })

    return {
      transactions: transactions.map((t) => ({
        id: t.id,
        amount: Number(t.totalAmount),
        createdAt: t.createdAt,
        status: t.status,
      })),
    }
  }
}

export const sellerRepository = new SellerRepository()
