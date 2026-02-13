/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable max-params,  no-nested-ternary */
import {
  type $Enums,
  ActivitySubjectType,
  ActivityType,
  CommissionPaymentStatus,
  db,
  FarmStatus,
  OfferStatus,
  OrderStatus,
  PaymentStatus,
  type Prisma,
  ReferralEarningStatus,
  ReferralType,
  ReferralWithdrawalStatus,
  ReportStatus,
} from "@package/db"
import {
  BUYER_REFERRAL_EARNING,
  BUYER_SERVICE_FEE,
  FREE_ORDERS_AFTER_EVERY_X_COMPLETED,
  FREE_ORDERS_REWARD_COUNT,
  getUnitFor,
  SELLER_REFERRAL_EARNING,
  SELLER_SERVICE_FEE,
} from "@package/utils"

import type {
  PlaceOfferData,
  PlaceOfferResponse,
  SellerOfferData,
  SellerOrderDetailData,
  SellerOrderDetailForNegotiationData,
  SellerRecentOrderData,
  SellerReferralData,
  WithdrawOfferData,
  WithdrawOfferResponse,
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
   * - Seller referral: SELLER_REFERRAL_EARNING per delivered order
   * - Buyer referral: BUYER_REFERRAL_EARNING per delivered order
   * - If same user referred both: earns both (COMBINED_REFERRAL_EARNING)
   */
  private async createReferralEarningsForDeliveredOrder(
    tx: Prisma.TransactionClient,
    orderId: string,
    buyerId: string,
    sellerId: string
  ): Promise<void> {
    try {
      // Check if this is a free order (noBuyerFee = true)
      // For free orders: buyer referrers don't get earnings (no buyer fee collected)
      // But seller referrers still get earnings (seller fee is still collected)
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { noBuyerFee: true },
      })

      const isFreeOrder = order?.noBuyerFee ?? false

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
      // - 1 record: Either buyer OR seller was referred
      // - 2 records: Both buyer AND seller were referred (even if by the same user - separate records for clarity)
      const earningsToCreate: Array<{
        referrerId: string
        referralId: string
        referralType: ReferralType
        amount: number
      }> = []

      // Always create separate records for seller and buyer referrals
      // This keeps things simple and easy to understand, even if the same user referred both

      // Add seller referral earning - only if seller was referred
      // Seller referral is ALWAYS included (even for free orders) because seller fee is collected
      if (
        sellerReferral &&
        sellerReferral.referralType === ReferralType.SELLER
      ) {
        earningsToCreate.push({
          referrerId: sellerReferral.referrerId,
          referralId: sellerReferral.id,
          referralType: ReferralType.SELLER,
          amount: SELLER_REFERRAL_EARNING,
        })
      }

      // Add buyer referral earning - only if buyer was referred
      // Buyer referral is EXCLUDED for free orders (no buyer fee collected)
      if (
        !isFreeOrder &&
        buyerReferral &&
        buyerReferral.referralType === ReferralType.BUYER
      ) {
        earningsToCreate.push({
          referrerId: buyerReferral.referrerId,
          referralId: buyerReferral.id,
          referralType: ReferralType.BUYER,
          amount: BUYER_REFERRAL_EARNING,
        })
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
   * Check and award free orders to buyer after every X completed orders
   * This is called after an order is marked as delivered
   * Made public so it can be called from transport repository
   *
   * Logic: Awards free orders when buyer reaches milestones (10, 20, 30, etc. completed orders)
   * Uses modulo check to ensure we only award once per milestone
   */
  public async checkAndAwardFreeOrdersAfterCompletedOrders(
    tx: Prisma.TransactionClient,
    buyerId: string
  ): Promise<void> {
    try {
      // Count completed orders for this buyer (ORDER_DELIVERED status)
      // This count includes the order that was just delivered
      const completedOrdersCount = await tx.order.count({
        where: {
          buyerId,
          status: OrderStatus.ORDER_DELIVERED,
        },
      })

      // Check if buyer has reached a milestone (every X completed orders)
      // Only award if the count is exactly divisible by the threshold
      // This ensures we only award once per milestone (10, 20, 30, etc.)
      // Example: At 10 orders, we award. At 11, we don't. At 20, we award again.
      if (
        completedOrdersCount > 0 &&
        completedOrdersCount % FREE_ORDERS_AFTER_EVERY_X_COMPLETED === 0
      ) {
        // Award free orders to the buyer atomically
        // Using increment ensures thread-safety if called concurrently
        await tx.user.update({
          where: { id: buyerId },
          data: {
            freeOrdersRemaining: { increment: FREE_ORDERS_REWARD_COUNT },
          },
        })
      }
    } catch (error) {
      // Log error but don't fail order delivery
      // Free order rewards are a bonus feature and shouldn't block order completion
      // console.error(
      //   `[FreeOrders] Failed to check/award free orders for buyer ${buyerId}:`,
      //   error instanceof Error ? error.message : String(error)
      // )
      // Don't throw - allow order delivery to complete even if free order check fails
    }
  }

  /**
   * CRITICAL FINANCIAL FUNCTION: Create Payment record and manage CommissionPaymentCycle
   *
   * When an order is delivered:
   * 1. Create a Payment record with status NOT_PAYABLE (commission based on order service fees)
   * 2. Check if seller has an active payment cycle
   * 3. If there is NO active cycle:
   *    - Create a new CommissionPaymentCycle immediately (no 2000 threshold)
   *    - Set due date to 3 days from now
   *    - Mark ALL NOT_PAYABLE payments for this seller as PAYABLE and link them to the new cycle
   *
   * Notes:
   * - This ensures the seller must pay within 3 days of the first delivered order that starts a cycle.
   * - Only ONE active cycle per seller is allowed (enforced by unique constraint).
   * - New commissions created while a cycle is ACTIVE remain NOT_PAYABLE and will be included in the next cycle.
   *
   * Security measures:
   * 1. Uses transaction to ensure atomicity
   * 2. Prevents duplicate Payment records (check if Payment already exists for order)
   * 3. Only ONE active cycle per seller (enforced by unique constraint)
   * 4. All available NOT_PAYABLE commissions are included in the cycle when created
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

      // Get the order to retrieve the stored service fees
      // Seller pays both buyer and seller service fees
      // For free orders (noBuyerFee = true), buyer doesn't pay buyer fee, but seller still pays full commission
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          sellerServiceFee: true,
          buyerServiceFee: true,
          noBuyerFee: true,
        },
      })

      if (!order) {
        // Order not found - skip payment creation
        return
      }

      // Calculate commission: seller pays seller service fee + buyer service fee (only if buyer paid it)
      // Use the service fees stored on the order
      // If for some reason they're null, fallback to constants (shouldn't happen for confirmed orders)
      const sellerFee =
        order.sellerServiceFee !== null
          ? Number(order.sellerServiceFee)
          : SELLER_SERVICE_FEE

      // For free orders (noBuyerFee = true), buyer doesn't pay buyer fee, so seller shouldn't pay it either
      // Only include buyer fee in commission if buyer actually paid it (noBuyerFee is false or null)
      const buyerFeeForCommission =
        order.noBuyerFee === true
          ? 0 // Free order - buyer didn't pay, so seller doesn't pay buyer fee
          : order.buyerServiceFee !== null
            ? Number(order.buyerServiceFee)
            : BUYER_SERVICE_FEE // Fallback to constant if buyerServiceFee is null

      const COMMISSION_AMOUNT = sellerFee + buyerFeeForCommission

      await tx.payment.create({
        data: {
          orderId,
          sellerId,
          commission: COMMISSION_AMOUNT,
          status: PaymentStatus.NOT_PAYABLE,
        },
      })

      // Check if seller has an active or processing payment cycle
      // Only one cycle in progress (ACTIVE or PROCESSING) is allowed per seller
      const activeOrProcessingCycle = await tx.commissionPaymentCycle.findFirst(
        {
          where: {
            sellerId,
            status: {
              in: [
                CommissionPaymentStatus.ACTIVE,
                CommissionPaymentStatus.PROCESSING,
              ],
            },
          },
          select: { id: true },
        }
      )

      // If there's an active or processing cycle, new commissions remain NOT_PAYABLE
      // (They won't be added to the active cycle - per schema rules).
      // This guarantees a single cycle in progress per seller at any time.
      if (activeOrProcessingCycle) {
        return
      }

      // No active cycle - gather all unpaid commissions for this seller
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

      // If there are no unpaid payments (should be rare), don't create a cycle
      if (unpaidPayments.length === 0 || totalUnpaid <= 0) {
        return
      }

      // Create new payment cycle with 3-day due date, regardless of total amount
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
      // This includes the payment just created for this delivered order,
      // plus any previous unpaid commissions.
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
   * Get total active days since user creation
   */
  public async getTotalActiveDays(userId: string): Promise<number> {
    const createdAt = await this.getUserCreatedAt(userId)
    const now = new Date()
    const diffTime = now.getTime() - createdAt.getTime()
    return Math.floor(diffTime / (1000 * 60 * 60 * 24))
  }

  /**
   * Get lifetime average rating for seller
   */
  public async getLifetimeAverageRating(
    sellerId: string
  ): Promise<number | null> {
    const result = await db.review.aggregate({
      _avg: { rating: true },
      where: {
        sellerId,
      },
    })

    return result._avg.rating ? Number(result._avg.rating) : null
  }

  /**
   * Get lifetime review count for seller
   */
  public async getLifetimeReviewCount(sellerId: string): Promise<number> {
    return db.review.count({
      where: {
        sellerId,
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
        // IMPORTANT: Only include referees who have completed onboarding.
        // This keeps seller dashboard referral counts aligned with admin analytics
        // and avoids counting incomplete/abandoned signups.
        db.referral.count({
          where: {
            referrerId: userId,
            referralType: ReferralType.SELLER,
            referee: {
              hasOnboarded: true,
            },
          },
        }),
        // Count buyer referrals
        // Same onboarding gate – only fully onboarded buyers are counted.
        db.referral.count({
          where: {
            referrerId: userId,
            referralType: ReferralType.BUYER,
            referee: {
              hasOnboarded: true,
            },
          },
        }),
        // Get all earnings available to withdraw
        // CRITICAL FINANCIAL SAFETY: Only earnings that meet ALL criteria:
        // 1. status = EARNED (explicitly excludes PROCESSED and CANCELLED)
        // 2. withdrawalId IS NULL (not yet included in any withdrawal - regardless of withdrawal status)
        // 3. order's Payment status = PAID (commission must be paid before referral can be paid)
        db.referralEarning.findMany({
          where: {
            referrerId: userId,
            status: ReferralEarningStatus.EARNED, // Only EARNED status - CANCELLED and PROCESSED are excluded
            withdrawalId: null, // CRITICAL: Must be null - if set, earning is in a withdrawal
            order: {
              payments: {
                some: {
                  status: PaymentStatus.PAID, // Only include earnings for orders whose commission is paid
                },
              },
            },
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
    // EXCLUDES: Earnings for orders whose commission is not yet paid (Payment status != PAID)
    const totalEarnedResult = await db.referralEarning.aggregate({
      where: {
        referrerId: userId,
        // Explicitly exclude CANCELLED earnings - they were revoked/refunded and should never count
        status: {
          not: ReferralEarningStatus.CANCELLED,
        },
        // Only include earnings for orders whose commission is paid
        order: {
          payments: {
            some: {
              status: PaymentStatus.PAID,
            },
          },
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
   * SERVICE FEE OVERVIEW:
   * - totalPending: All NOT_PAYABLE commissions that are not yet part of an active cycle
   * - activeCycle: Current ACTIVE/OVERDUE commission cycle (must be paid within 3 days of creation)
   * - Sellers can optionally pay pending amounts early (UX-level), but once a cycle starts it is required
   * - When a new cycle is created after order delivery, all NOT_PAYABLE commissions are included
   */
  public async getCommissionData(sellerId: string): Promise<{
    totalPending: number // Total NOT_PAYABLE commissions (not yet included in an active cycle)
    activeCycle: {
      id: string
      payableAmount: number
      dueDate: Date
      daysRemaining: number // Negative if overdue
      daysOverdue: number
      lateFee: number // Rs 20 per day overdue
      totalAmount: number
      status: "ACTIVE" | "OVERDUE" | "PROCESSING"
      ordersCount: number
      sellerFee: number // Total seller service fee from all orders in this cycle
      buyerFee: number // Total buyer service fee from all orders in this cycle
      orderIds: string[]
    } | null // Current required payment cycle, if any
    nextCycleAmount: number // Amount that will be included in the next cycle (current NOT_PAYABLE if no active cycle)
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
      // Get active or processing payment cycle with order details for fee breakdown
      // Include PROCESSING cycles so users can see their payment status
      db.commissionPaymentCycle.findFirst({
        where: {
          sellerId,
          status: {
            in: [
              CommissionPaymentStatus.ACTIVE,
              CommissionPaymentStatus.PROCESSING,
            ],
          },
        },
        include: {
          payments: {
            select: {
              id: true,
              orderId: true,
              order: {
                select: {
                  sellerServiceFee: true,
                  buyerServiceFee: true,
                  noBuyerFee: true,
                },
              },
            },
          },
        },
        orderBy: {
          createdAt: "desc", // Get the most recent one if multiple exist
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
      status: "ACTIVE" | "OVERDUE" | "PROCESSING"
      ordersCount: number
      sellerFee: number
      buyerFee: number
      orderIds: string[]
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

      // Determine status: if cycle is PROCESSING, keep it as PROCESSING
      // Otherwise, calculate based on overdue status
      const status: "ACTIVE" | "OVERDUE" | "PROCESSING" =
        activeCycle.status === CommissionPaymentStatus.PROCESSING
          ? "PROCESSING"
          : daysOverdue > 0
            ? "OVERDUE"
            : "ACTIVE"

      // Calculate seller and buyer fee breakdown from orders
      // For free orders (noBuyerFee = true), buyer fee is 0 (buyer didn't pay, so seller doesn't pay it)
      let sellerFeeTotal = 0
      let buyerFeeTotal = 0
      for (const payment of activeCycle.payments) {
        const sellerFee = payment.order.sellerServiceFee
          ? Number(payment.order.sellerServiceFee)
          : 0
        // For free orders, buyer fee should be 0 (already excluded from commission)
        // Check noBuyerFee to ensure we don't count buyer fee for free orders
        const buyerFee =
          payment.order.noBuyerFee === true
            ? 0 // Free order - buyer didn't pay, so seller doesn't pay buyer fee
            : payment.order.buyerServiceFee
              ? Number(payment.order.buyerServiceFee)
              : 0
        sellerFeeTotal += sellerFee
        buyerFeeTotal += buyerFee
      }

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
        sellerFee: sellerFeeTotal,
        buyerFee: buyerFeeTotal,
        orderIds: activeCycle.payments.map((p) => p.orderId),
      }
    }

    // Calculate next cycle amount
    // Represents the NOT_PAYABLE amount that will be included in the next cycle
    // Whether or not there is an active cycle, this is simply the current NOT_PAYABLE total
    const nextCycleAmount = activeCycle ? totalPending : totalPending

    return {
      totalPending,
      activeCycle: activeCycleData,
      nextCycleAmount,
      totalPaid,
    }
  }

  /**
   * Get order detail for seller negotiation/offer placement
   * Sellers can view any pending order that hasn't been confirmed yet
   * This returns the data needed for the negotiation panel
   */
  public async getOrderDetailForNegotiation(
    orderId: string,
    sellerId: string
  ): Promise<SellerOrderDetailForNegotiationData | null> {
    // First, get seller's farms to check if they have an accepted offer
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
        // 2. Confirmed orders and beyond where seller's farm was accepted (to show confirmation message)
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
            status: {
              in: [
                OrderStatus.ORDER_CONFIRMED,
                OrderStatus.ORDER_DISPATCHED,
                OrderStatus.ORDER_ARRIVED,
                OrderStatus.ORDER_DELIVERED,
                OrderStatus.BUYER_ON_WAY,
                OrderStatus.BUYER_ARRIVED,
              ],
            },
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

    // Fetch seller's farms that match the order product type — only ACTIVE farms
    // so negotiation farm/flock selects never show inactive farms or their flocks
    const sellerFarms = await db.farm.findMany({
      where: {
        ownerId: sellerId,
        type: order.productType,
        farmStatus: FarmStatus.ACTIVE,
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

    // If CHICKEN, fetch READY_FOR_SALE flocks for the seller farms (separate query for clean typing)
    const flocksByFarmId = new Map<
      string,
      Array<{
        id: string
        name: string
        readyForSaleAt: string | null
        latestAvgWeightKg: number | null
        latestWeightMeasuredAt: string | null
      }>
    >()

    if (order.productType === "CHICKEN" && sellerFarms.length > 0) {
      const farmIds = sellerFarms.map((f) => f.id)
      const flocks = await db.poultryFlock.findMany({
        where: {
          farmId: { in: farmIds },
          status: "READY_FOR_SALE",
        },
        orderBy: { readyForSaleAt: "desc" },
        select: {
          id: true,
          farmId: true,
          name: true,
          readyForSaleAt: true,
          weightEntries: {
            orderBy: { measuredAt: "desc" },
            take: 1,
            select: { avgWeightKg: true, measuredAt: true },
          },
        },
      })

      for (const flock of flocks) {
        const latest = flock.weightEntries?.[0]
        const entry = {
          id: flock.id,
          name: flock.name,
          readyForSaleAt: flock.readyForSaleAt?.toISOString() ?? null,
          latestAvgWeightKg:
            latest?.avgWeightKg != null ? Number(latest.avgWeightKg) : null,
          latestWeightMeasuredAt: latest?.measuredAt?.toISOString() ?? null,
        }
        const prev = flocksByFarmId.get(flock.farmId) ?? []
        prev.push(entry)
        flocksByFarmId.set(flock.farmId, prev)
      }
    }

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
      ...(order.productType === "CHICKEN"
        ? { readyFlocks: flocksByFarmId.get(farm.id) ?? [] }
        : {}),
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
      // Use fake buyer name if order is admin-created, otherwise use real buyer name
      buyerName:
        (
          order as typeof order & {
            isAdminCreated?: boolean
            fakeBuyerName?: string | null
          }
        ).isAdminCreated &&
        (
          order as typeof order & {
            isAdminCreated?: boolean
            fakeBuyerName?: string | null
          }
        ).fakeBuyerName
          ? (
              order as typeof order & {
                isAdminCreated?: boolean
                fakeBuyerName?: string | null
              }
            ).fakeBuyerName!
          : order.buyer?.name || "Unknown Buyer",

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
   * Get seller's offer for a specific order
   * Returns the offer data if the seller has placed a offer on this order
   */
  public async getMyOfferForOrder(
    sellerId: string,
    orderId: string
  ): Promise<SellerOfferData | null> {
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

    // Find active offer (pending or countered) from any of seller's farms for this order that hasn't expired
    const now = new Date()
    const offer = await db.offer.findFirst({
      where: {
        orderId,
        farmId: {
          in: farmIds,
        },
        status: {
          in: [OfferStatus.OFFER_PENDING, OfferStatus.OFFER_COUNTERED],
        },
        expiresAt: { gt: now },
      },
      include: {
        flock: {
          select: { id: true, name: true },
        },
        // Include counter offer (each offer can only have one counter offer)
        offerResponses: {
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
          take: 1, // Business logic expects only one counter offer per offer, but take 1 as defensive measure
        },
      },
    })

    if (!offer) {
      return null
    }

    // Get counter offer if exists (each offer can only have one counter offer)
    const counterOffer = offer.offerResponses?.[0] ?? null
    const hasCounterOffer =
      counterOffer !== null &&
      !counterOffer.counterOfferAccepted &&
      !counterOffer.counterOfferRejected

    // Calculate counter total amount if we have counter price and quantity
    // Note: We need to get order quantity to calculate total, but we'll let the service layer handle this
    // For now, we'll return the counter price per unit and let frontend calculate if needed

    return {
      id: offer.id,
      orderId: offer.orderId,
      farmId: offer.farmId,
      flockId: offer.flockId ?? null,
      flockName: offer.flock?.name ?? null,
      weightPerBirdKg: offer.weightPerBirdKg
        ? Number(offer.weightPerBirdKg)
        : null,
      pricePerUnit: Number(offer.pricePerUnit),
      totalAmount: Number(offer.totalAmount),
      offersTransport: offer.offersTransport,
      status: offer.status,
      offerAttemptNumber: offer.offerAttemptNumber,
      createdAt: offer.createdAt.toISOString(),
      expiresAt: offer.expiresAt.toISOString(),
      hasCounterOffer,
      counterPricePerUnit: counterOffer?.counterPricePerUnit
        ? Number(counterOffer.counterPricePerUnit)
        : undefined,
      counterTotalAmount: undefined, // Will be calculated in service layer if needed
      counterTransportOffer: counterOffer?.counterTransportOffer ?? undefined,
      counterOfferCreatedAt: counterOffer?.createdAt.toISOString(),
      counterOfferExpiresAt: undefined, // OfferResponse doesn't have expiresAt, offer expiry is handled at offer level
      counterOfferAccepted: counterOffer
        ? counterOffer.counterOfferAccepted
        : false,
      offerResponseId: counterOffer?.id, // Include offerResponseId for accepting/rejecting counter offers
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

    // Get seller's farms to check if their offer was accepted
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

    // const farmIds = sellerFarms.map((farm) => farm.id)

    const order = await db.order.findFirst({
      where: {
        id: orderId,
        // CRITICAL: For confirmed orders and beyond, only show if seller's offer was accepted
        // This means order.farmId must match one of seller's farms
        // For pending orders, seller can view if they have any offer
        OR: [
          // Pending orders: show if seller has any offer
          {
            status: OrderStatus.ORDER_PENDING,
            offers: {
              some: {
                farm: {
                  ownerId: sellerId,
                },
              },
            },
          },
          // Confirmed and beyond: only show if seller has an accepted offer (tied to seller, not farm)
          // This works even if farm is deleted, as we check through offers relationship
          {
            status: {
              in: [
                OrderStatus.ORDER_CONFIRMED,
                OrderStatus.ORDER_DISPATCHED,
                OrderStatus.ORDER_ARRIVED,
                OrderStatus.ORDER_DELIVERED,
                OrderStatus.BUYER_ON_WAY,
                OrderStatus.BUYER_ARRIVED,
              ],
            },
            offers: {
              some: {
                farm: {
                  ownerId: sellerId,
                },
                status: OfferStatus.OFFER_ACCEPTED, // Only show if seller's offer was accepted
              },
            },
          },
        ],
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
        // Include offers for counting and seller's offer status
        offers: {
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
            farm: {
              select: {
                ownerId: true,
              },
            },
            offerResponses: {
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

    // CRITICAL: Additional safety check for confirmed orders and beyond
    // Only allow seller to view if their offer was accepted (check through offers, not farmId)
    // This ensures sellers can view orders even if their farm is deleted

    if (
      order.status === OrderStatus.ORDER_CONFIRMED ||
      order.status === OrderStatus.ORDER_DISPATCHED ||
      order.status === OrderStatus.ORDER_ARRIVED ||
      order.status === OrderStatus.ORDER_DELIVERED ||
      order.status === OrderStatus.BUYER_ON_WAY ||
      order.status === OrderStatus.BUYER_ARRIVED
    ) {
      // Check if seller has an accepted offer on this order (tied to seller, not farm)
      const hasAcceptedOffer = order.offers?.some(
        (offer) =>
          offer.status === OfferStatus.OFFER_ACCEPTED &&
          offer.farm?.ownerId === sellerId
      )
      if (!hasAcceptedOffer) {
        return null
      }
    }

    // Get seller's offer information
    const sellerOffers = order.offers || []
    const latestOffer = sellerOffers[0] || null
    const hasMyOffer = sellerOffers.length > 0

    // Determine offer status
    let myOfferStatus: SellerOrderDetailData["myOfferStatus"] = "NO_OFFER"
    let offerExpiresAt: Date | undefined = undefined
    let hasCounterOffer = false

    if (latestOffer) {
      offerExpiresAt = latestOffer.expiresAt
      const counterResponse = latestOffer.offerResponses?.[0]
      const hasRejectedCounter = counterResponse?.counterOfferRejected === true
      const hasAcceptedCounter = counterResponse?.counterOfferAccepted === true

      if (latestOffer.status === OfferStatus.OFFER_PENDING) {
        if (counterResponse && !hasRejectedCounter && !hasAcceptedCounter) {
          myOfferStatus = "OFFER_COUNTERED"
          hasCounterOffer = true
        } else {
          myOfferStatus = "OFFER_PENDING"
        }
      } else if (latestOffer.status === OfferStatus.OFFER_ACCEPTED) {
        myOfferStatus = "OFFER_ACCEPTED"
      } else if (latestOffer.status === OfferStatus.OFFER_REJECTED) {
        myOfferStatus = "OFFER_REJECTED"
      } else if (latestOffer.status === OfferStatus.OFFER_WITHDRAWN) {
        myOfferStatus = "OFFER_WITHDRAWN"
      } else if (latestOffer.status === OfferStatus.OFFER_EXPIRED) {
        myOfferStatus = "OFFER_EXPIRED"
      } else if (latestOffer.status === OfferStatus.OFFER_COUNTERED) {
        myOfferStatus = "OFFER_COUNTERED"
        hasCounterOffer = true
      }
    }

    // Count active offers (not expired) - includes both pending and countered offers
    // Need to fetch all offers on the order, not just seller's offers
    const allOffers = await db.offer.findMany({
      where: {
        orderId: order.id,
        status: {
          in: [OfferStatus.OFFER_PENDING, OfferStatus.OFFER_COUNTERED],
        },
        expiresAt: { gt: now },
      },
      select: {
        id: true,
      },
    })
    const activeOffersCount = allOffers.length

    // Determine buyer info - always include buyer info, but phone only when confirmed or later
    // IMPORTANT: Buyer phone number is ONLY included when order is confirmed or later
    // During offerding stage (ORDER_PENDING), buyerInfo.phone will be undefined
    // Use fake buyer name if order is admin-created, otherwise use real buyer name
    const orderWithFakeFields = order as typeof order & {
      isAdminCreated?: boolean
      fakeBuyerName?: string | null
    }
    const buyerInfo: SellerOrderDetailData["buyerInfo"] = {
      id: order.buyer?.id || order.buyerId,
      name:
        orderWithFakeFields.isAdminCreated && orderWithFakeFields.fakeBuyerName
          ? orderWithFakeFields.fakeBuyerName
          : order.buyer?.name || "Unknown",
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
        case ActivityType.OFFER_ACCEPTED:
          // Treat offer accepted as the order being confirmed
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
      buyerServiceFee: order.buyerServiceFee
        ? Number(order.buyerServiceFee)
        : undefined,
      noBuyerFee: order.noBuyerFee ?? undefined,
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

      // Offer information
      activeOffersCount,
      myOfferStatus,
      offerExpiresAt,
      hasMyOffer,
      hasCounterOffer,

      // Contract information
      contractId: order.contractId || undefined,
      contractOrderSeq: order.contractOrderSeq || undefined,

      // Timeline data
      timeline,
    }
  }

  /**
   * Place a offer on an order
   * Validates order status, farm ownership, offer attempts, and creates offer with activity
   */
  public async placeOffer(data: PlaceOfferData): Promise<PlaceOfferResponse> {
    const MAX_OFFER_ATTEMPTS_ON_AN_ORDER =
      Number(process.env.MAX_OFFER_ATTEMPTS_ON_AN_ORDER) || 3
    // Validate OFFER_EXPIRY_HOURS with default fallback to 10 hours if missing or invalid
    const OFFER_EXPIRY_HOURS_RAW = Number(process.env.OFFER_EXPIRY_HOURS)
    const OFFER_EXPIRY_HOURS =
      isNaN(OFFER_EXPIRY_HOURS_RAW) || OFFER_EXPIRY_HOURS_RAW <= 0
        ? 10
        : OFFER_EXPIRY_HOURS_RAW

    // Pre-validate inputs outside transaction for better performance
    if (data.pricePerUnit <= 0 || data.totalAmount <= 0) {
      throw new Error("Invalid price values")
    }

    // Use transaction to ensure data consistency
    // Add timeout and maxWait to prevent "Transaction already closed" errors
    return db.$transaction(
      async (tx) => {
        // OPTIMIZATION: Run parallel queries instead of sequential
        const [order, farm, existingOffers] = await Promise.all([
          // 1. Get order details
          tx.order.findUnique({
            where: { id: data.orderId },
            select: {
              id: true,
              status: true,
              expiresAt: true,
              deliveryDate: true, // Delivery date for validation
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

          // 3. Get existing offers (combined query for both checks)
          tx.offer.findMany({
            where: {
              orderId: data.orderId,
              farmId: data.farmId,
            },
            select: {
              id: true,
              status: true,
              offerAttemptNumber: true,
            },
            orderBy: {
              offerAttemptNumber: "desc",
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
            "Farm is not active. Cannot place offers with inactive farms."
          )
        }

        // Check if order is still pending
        if (order.status !== OrderStatus.ORDER_PENDING) {
          throw new Error(
            `Cannot place offer on order with status: ${order.status}. Order must be in ORDER_PENDING status.`
          )
        }

        // Check if order has expired or delivery date has passed
        const now = new Date()
        if (order.expiresAt && order.expiresAt < now) {
          throw new Error(
            "Order has expired. Cannot place offer on expired orders."
          )
        }

        // Check if delivery date has passed (for pending orders)
        if (order.deliveryDate && order.deliveryDate < now) {
          throw new Error(
            "Order delivery date has passed. Cannot place offer on orders with passed delivery dates."
          )
        }

        // Validate transport offer: if buyer provides transport (hasOwnVehicle = true),
        // seller cannot offer transport
        if (order.hasOwnVehicle && data.offersTransport) {
          throw new Error(
            "Cannot offer transport. This order requires the buyer to provide their own vehicle."
          )
        }

        // Poultry farm management validation (CHICKEN only)
        if (order.productType === "CHICKEN") {
          if (!data.flockId) {
            throw new Error(
              "Flock selection is required for chicken offers. Please mark a flock READY_FOR_SALE and select it."
            )
          }
          if (!data.weightPerBirdKg || data.weightPerBirdKg <= 0) {
            throw new Error(
              "Weight per bird is required for chicken offers and must be greater than 0."
            )
          }

          const flock = await tx.poultryFlock.findFirst({
            where: {
              id: data.flockId,
              farmId: data.farmId,
              status: "READY_FOR_SALE",
            },
            select: { id: true },
          })
          if (!flock) {
            throw new Error(
              "Selected flock is not READY_FOR_SALE or does not belong to this farm."
            )
          }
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

        // OPTIMIZATION: Process existing offers efficiently
        const acceptedOffer = existingOffers.find(
          (offer) => offer.status === OfferStatus.OFFER_ACCEPTED
        )
        if (acceptedOffer) {
          throw new Error(
            "You already have an accepted offer on this order. Cannot place new offers once a offer is accepted."
          )
        }

        // Calculate next offer attempt number
        const nextOfferAttemptNumber =
          existingOffers.length > 0
            ? existingOffers[0].offerAttemptNumber + 1
            : 1

        // Check if max offer attempts reached
        if (nextOfferAttemptNumber > MAX_OFFER_ATTEMPTS_ON_AN_ORDER) {
          throw new Error(
            `Maximum offer attempts (${MAX_OFFER_ATTEMPTS_ON_AN_ORDER}) reached for this order.`
          )
        }

        // Calculate offer expiry
        const expiresAt = new Date(
          Date.now() + OFFER_EXPIRY_HOURS * 60 * 60 * 1000
        )

        // OPTIMIZATION: Create offer and activity in parallel
        const [offer] = await Promise.all([
          // Create the offer
          tx.offer.create({
            data: {
              orderId: data.orderId,
              farmId: data.farmId,
              flockId: data.flockId,
              weightPerBirdKg: data.weightPerBirdKg,
              pricePerUnit: data.pricePerUnit,
              totalAmount: data.totalAmount,
              offersTransport: data.offersTransport,
              status: OfferStatus.OFFER_PENDING,
              offerAttemptNumber: nextOfferAttemptNumber,
              expiresAt,
            },
          }),

          // Create activity record in parallel
          tx.activity.create({
            data: {
              subjectType: ActivitySubjectType.ORDER,
              orderId: data.orderId,
              performedById: data.sellerId,
              activityType: ActivityType.OFFER_SUBMITTED,
              description: "Offer Received",
              metadata: {
                farmId: data.farmId,
                farmName: farm.name,
                pricePerUnit: data.pricePerUnit,
                totalAmount: data.totalAmount,
                offersTransport: data.offersTransport,
                offerAttemptNumber: nextOfferAttemptNumber,
                productType: order.productType,
              },
            },
          }),
        ])

        return {
          id: offer.id,
          orderId: offer.orderId,
          farmId: offer.farmId,
          flockId: offer.flockId ?? null,
          weightPerBirdKg: offer.weightPerBirdKg
            ? Number(offer.weightPerBirdKg)
            : null,
          pricePerUnit: Number(offer.pricePerUnit),
          totalAmount: Number(offer.totalAmount),
          offersTransport: offer.offersTransport,
          status: offer.status,
          offerAttemptNumber: offer.offerAttemptNumber,
          expiresAt: offer.expiresAt,
          createdAt: offer.createdAt,
        }
      },
      {
        maxWait: 15000, // Increased slightly for better reliability
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  /**
   * Withdraw a seller offer (allowed when offer is pending or countered and not expired)
   */
  public async withdrawOffer(
    data: WithdrawOfferData
  ): Promise<WithdrawOfferResponse> {
    return db.$transaction(
      async (tx) => {
        // Load offer with farm and order to validate ownership and state
        const offer = await tx.offer.findUnique({
          where: { id: data.offerId },
          include: {
            farm: { select: { id: true, ownerId: true } },
            order: { select: { id: true, status: true, expiresAt: true } },
          },
        })

        if (!offer) {
          throw new Error("Offer not found")
        }

        if (offer.farm.ownerId !== data.sellerId) {
          throw new Error("This offer does not belong to your farms")
        }

        // Only allow withdraw while order is pending and offer not expired
        if (offer.order.status !== OrderStatus.ORDER_PENDING) {
          throw new Error("Cannot withdraw: order is no longer pending")
        }

        if (offer.expiresAt < new Date()) {
          throw new Error("Cannot withdraw: offer has already expired")
        }

        // Only allow when offer status is pending or countered
        if (
          !(
            offer.status === OfferStatus.OFFER_PENDING ||
            offer.status === OfferStatus.OFFER_COUNTERED
          )
        ) {
          throw new Error("Cannot withdraw: offer is already finalized")
        }

        const updated = await tx.offer.update({
          where: { id: offer.id },
          data: { status: OfferStatus.OFFER_WITHDRAWN },
          select: { id: true, status: true, updatedAt: true },
        })

        // ActivityType.OFFER_WITHDRAWN is not active in schema; skipping activity log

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
   * Validates seller owns the offer and calls safelyAcceptOffer with counter offer details
   */
  public async acceptCounterOffer(data: {
    sellerId: string
    offerResponseId: string
  }): Promise<{ success: true }> {
    // Get the counter offer (OfferResponse) with offer and order details
    const offerResponse = await db.offerResponse.findUnique({
      where: { id: data.offerResponseId },
      include: {
        offer: {
          include: {
            farm: { select: { ownerId: true } },
            order: { select: { id: true, status: true, quantity: true } },
          },
        },
      },
    })

    if (!offerResponse) {
      throw new Error("Counter offer not found")
    }

    // Validate seller owns the offer
    if (offerResponse.offer.farm.ownerId !== data.sellerId) {
      throw new Error("This counter offer does not belong to your offer")
    }

    // Validate counter offer is still active
    if (
      offerResponse.counterOfferAccepted ||
      offerResponse.counterOfferRejected
    ) {
      throw new Error("Counter offer has already been accepted or rejected")
    }

    // Validate it's actually a counter offer
    if (offerResponse.action !== "COUNTER") {
      throw new Error("OfferResponse is not a counter offer")
    }

    // Validate order is still pending
    if (offerResponse.offer.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error(
        "Cannot accept counter offer. Order is no longer pending."
      )
    }

    // Parse order quantity
    const qtyMatch = offerResponse.offer.order.quantity.match(/\d+[\d,]*/)
    const orderQuantity = qtyMatch
      ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
      : 0

    if (orderQuantity === 0) {
      throw new Error("Invalid order quantity")
    }

    // Get counter offer price
    const counterPricePerUnit = offerResponse.counterPricePerUnit
      ? Number(offerResponse.counterPricePerUnit)
      : null

    if (!counterPricePerUnit || counterPricePerUnit <= 0) {
      throw new Error("Invalid counter offer price")
    }

    // Calculate counter total amount
    const counterTotalAmount = counterPricePerUnit * orderQuantity

    // Call safelyAcceptOffer with counter offer details
    await orderRepository.safelyAcceptOffer({
      orderId: offerResponse.offer.orderId,
      offerId: offerResponse.offerId,
      farmId: offerResponse.offer.farmId,
      pricePerUnit: counterPricePerUnit,
      totalAmount: counterTotalAmount,
      performedById: data.sellerId,
      isCounterOffer: true,
      offerResponseId: data.offerResponseId,
      orderQuantity,
    })

    return { success: true }
  }

  /**
   * Reject a counter offer from buyer
   * Marks the OfferResponse as rejected
   */
  public async rejectCounterOffer(data: {
    sellerId: string
    offerResponseId: string
  }): Promise<{ success: true }> {
    return db.$transaction(
      async (tx) => {
        // Get the counter offer with offer and farm details
        const offerResponse = await tx.offerResponse.findUnique({
          where: { id: data.offerResponseId },
          include: {
            offer: {
              include: {
                farm: { select: { ownerId: true } },
              },
            },
          },
        })

        if (!offerResponse) {
          throw new Error("Counter offer not found")
        }

        // Validate seller owns the offer
        if (offerResponse.offer.farm.ownerId !== data.sellerId) {
          throw new Error("This counter offer does not belong to your offer")
        }

        // Validate counter offer is still active
        if (
          offerResponse.counterOfferAccepted ||
          offerResponse.counterOfferRejected
        ) {
          throw new Error("Counter offer has already been accepted or rejected")
        }

        // Validate it's actually a counter offer
        if (offerResponse.action !== "COUNTER") {
          throw new Error("OfferResponse is not a counter offer")
        }

        // Atomically reject the counter offer
        const updateResult = await tx.offerResponse.updateMany({
          where: {
            id: data.offerResponseId,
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
   * Returns orders where seller has placed a offer, with essential data only for the orders component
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
   * - myOfferStatus: Used in getSellerOrderDisplayStatus() for badge display (lines 91-99, 124-126)
   * - offerExpiresAt: Used in getSellerOrderDisplayStatus() (line 101)
   *
   * Excludes:
   * - Expired orders (ORDER_EXPIRED status)
   * - Cancelled orders (ORDER_CANCELLED status)
   * - Scheduled orders (ORDER_SCHEDULED status - these are contract orders)
   * - Pending orders that have expired (ORDER_PENDING with expiresAt <= now)
   * - Orders where the LATEST seller's offer is rejected (OFFER_REJECTED status)
   * - Orders where the LATEST seller's offer is withdrawn (OFFER_WITHDRAWN status)
   * - Orders where the LATEST seller's offer has a rejected counter offer (counterOfferRejected = true)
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
    // Purpose: Find which farms belong to this seller to identify their offers
    // Used for: Filtering offers to only those from seller's farms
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

    // QUERY 2: Find valid order IDs where seller has placed offers
    // Purpose: Identify which orders the seller has placed offers on, excluding orders where latest offer is rejected/withdrawn
    // We use a subquery approach to filter at database level
    // Step 2a: Get all offers to find order IDs
    const allOffersFromSeller = await db.offer.findMany({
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

    if (allOffersFromSeller.length === 0) {
      return []
    }

    // Step 2b: Group by orderId and find latest offer per order, then filter out invalid ones
    const orderOfferMap = new Map<
      string,
      { offerId: string; status: OfferStatus; createdAt: Date }[]
    >()
    for (const offer of allOffersFromSeller) {
      if (!orderOfferMap.has(offer.orderId)) {
        orderOfferMap.set(offer.orderId, [])
      }
      orderOfferMap.get(offer.orderId)!.push({
        offerId: offer.id,
        status: offer.status,
        createdAt: offer.createdAt,
      })
    }

    // Step 2c: Filter order IDs where latest offer is NOT rejected or withdrawn
    const validOrderIds: string[] = []
    for (const [orderId, offers] of orderOfferMap.entries()) {
      // Get latest offer (first one since sorted by createdAt desc)
      const latestOffer = offers[0]
      if (
        latestOffer.status !== OfferStatus.OFFER_REJECTED &&
        latestOffer.status !== OfferStatus.OFFER_WITHDRAWN
      ) {
        validOrderIds.push(orderId)
      }
    }

    if (validOrderIds.length === 0) {
      return []
    }

    // Step 2d: Check for rejected counter offers on latest offers
    // Get latest offers for valid orders to check for rejected counter offers
    const latestOffersForValidOrders = await db.offer.findMany({
      where: {
        farmId: { in: farmIds },
        orderId: { in: validOrderIds },
      },
      select: {
        id: true,
        orderId: true,
        status: true,
        createdAt: true,
        offerResponses: {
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

    // Group by orderId and get latest offer per order
    const latestOfferPerOrder = new Map<
      string,
      (typeof latestOffersForValidOrders)[0]
    >()
    for (const offer of latestOffersForValidOrders) {
      if (!latestOfferPerOrder.has(offer.orderId)) {
        latestOfferPerOrder.set(offer.orderId, offer)
      }
    }

    // Filter out orders where latest offer has rejected counter offer
    const finalValidOrderIds = validOrderIds.filter((orderId) => {
      const latestOffer = latestOfferPerOrder.get(orderId)
      if (!latestOffer) return false
      // Exclude if latest offer has a rejected counter offer
      return latestOffer.offerResponses.length === 0
    })

    if (finalValidOrderIds.length === 0) {
      return []
    }

    const orderIds = finalValidOrderIds

    // QUERY 3: Fetch full order data with related information
    // Purpose: Get all order details needed for the list item component
    // Note: Invalid offers (rejected/withdrawn) are already filtered at database level, so fetch exactly what's needed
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
          {
            // Exclude pending orders where delivery date has passed (not yet confirmed)
            AND: [
              { status: OrderStatus.ORDER_PENDING },
              { deliveryDate: { lt: now } },
            ],
          },
        ],
      },
      // CRITICAL: For confirmed orders and beyond, only show if seller's offer was accepted
      // Check through offers relationship (tied to seller, not farm) - works even if farm is deleted
      // This prevents all sellers who sent offers from seeing orders confirmed by admin or other sellers
      OR: [
        // Pending orders: show if seller has any offer (already filtered by orderIds)
        { status: OrderStatus.ORDER_PENDING },
        // Confirmed and beyond: only show if seller has an accepted offer (tied to seller, not farm)
        {
          status: {
            in: [
              OrderStatus.ORDER_CONFIRMED,
              OrderStatus.ORDER_DISPATCHED,
              OrderStatus.ORDER_ARRIVED,
              OrderStatus.ORDER_DELIVERED,
              OrderStatus.BUYER_ON_WAY,
              OrderStatus.BUYER_ARRIVED,
            ],
          },
          offers: {
            some: {
              farm: {
                ownerId: sellerId,
              },
              status: OfferStatus.OFFER_ACCEPTED, // Only show if seller's offer was accepted
            },
          },
        },
      ],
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
        // OFFER DATA: Fetch seller's offers to determine offer status
        // Used for: myOfferStatus and offerExpiresAt props in component
        offers: {
          where: {
            farm: {
              ownerId: sellerId, // Only seller's offers (tied to seller, not farm)
            },
          },
          select: {
            id: true, // Not used in response, but needed for query
            status: true, // Used for: Determining myOfferStatus (OFFER_PENDING, OFFER_ACCEPTED, etc.)
            expiresAt: true, // Used for: offerExpiresAt prop and checking if offer expired
            farm: {
              select: {
                ownerId: true, // Needed for validation checks
              },
            },
            offerResponses: {
              where: {
                action: "COUNTER", // Only counter offers
              },
              select: {
                counterOfferAccepted: true, // Used for: Checking if counter offer is still active
                counterOfferRejected: true, // Used for: Checking if counter offer is still active
              },
              orderBy: { createdAt: "desc" }, // Get most recent counter offer first
              take: 1, // Business logic expects only one counter offer per offer, but take 1 as defensive measure
            },
          },
          orderBy: { createdAt: "desc" }, // Get most recent offer first
        },
      },
      // Sort by createdAt (most recent first)
      // Note: Marketing site sorts real orders first, but seller side shows all orders by recency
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

      // Exclude pending orders where delivery date has passed (not yet confirmed)
      // These orders are invalid as delivery time has passed but order wasn't confirmed
      if (
        order.status === OrderStatus.ORDER_PENDING &&
        order.deliveryDate < now
      ) {
        return false
      }

      // Get seller's offers for this order (already filtered to seller's farms)
      const sellerOffers =
        (
          order as typeof order & {
            offers?: Array<{
              status: OfferStatus
              expiresAt: Date | null
              offerResponses?: Array<{ counterOfferRejected?: boolean }>
            }>
          }
        ).offers || []

      if (sellerOffers.length === 0) {
        // If no offers, we shouldn't have this order in the list
        return false
      }

      // Get the latest offer (first one since ordered by createdAt desc)
      const latestOffer = sellerOffers[0]

      // Exclude orders where the LATEST seller's offer is rejected (OFFER_REJECTED status)
      if (latestOffer.status === OfferStatus.OFFER_REJECTED) {
        return false
      }

      // Exclude orders where the LATEST seller's offer is withdrawn (OFFER_WITHDRAWN status)
      if (latestOffer.status === OfferStatus.OFFER_WITHDRAWN) {
        return false
      }

      // Exclude orders where the LATEST seller's offer has a rejected counter offer (counterOfferRejected = true)
      const latestOfferCounterResponse = latestOffer.offerResponses?.[0]
      if (
        latestOfferCounterResponse &&
        latestOfferCounterResponse.counterOfferRejected === true
      ) {
        return false
      }

      // CRITICAL: For confirmed orders and beyond, only show if seller's offer was accepted
      // Check through offers relationship (tied to seller, not farm) - works even if farm is deleted
      // This prevents all sellers who sent offers from seeing orders confirmed by admin or other sellers

      if (
        order.status === OrderStatus.ORDER_CONFIRMED ||
        order.status === OrderStatus.ORDER_DISPATCHED ||
        order.status === OrderStatus.ORDER_ARRIVED ||
        order.status === OrderStatus.ORDER_DELIVERED ||
        order.status === OrderStatus.BUYER_ON_WAY ||
        order.status === OrderStatus.BUYER_ARRIVED
      ) {
        // Check if seller has an accepted offer on this order (tied to seller, not farm)
        const hasAcceptedOffer = (
          order as typeof order & {
            offers?: Array<{
              status: OfferStatus
              farm?: { ownerId: string } | null
            }>
          }
        ).offers?.some(
          (offer) =>
            offer.status === OfferStatus.OFFER_ACCEPTED &&
            offer.farm?.ownerId === sellerId
        )
        if (!hasAcceptedOffer) {
          return false
        }
      }

      // All exclusion criteria passed
      return true
    })

    // Sort by createdAt (most recent first)
    // Note: Marketing site sorts real orders first, but seller side shows all orders by recency
    const sortedOrders = filteredOrders.sort((a, b) => {
      return b.createdAt.getTime() - a.createdAt.getTime()
    })

    // Apply pagination after filtering and sorting
    const paginatedOrders = usePagination
      ? sortedOrders.slice(skip, skip + actualLimit)
      : sortedOrders.slice(0, defaultLimit)

    // MAP: Transform database data to API response format
    // Each field is mapped to match what the frontend component expects
    return paginatedOrders.map((order) => {
      // OFFER STATUS LOGIC: Determine seller's offer status for this order
      // Purpose: Calculate myOfferStatus and offerExpiresAt props used in component
      // Used in component: getSellerOrderDisplayStatus() function (lines 86-107)

      // Find active offer (pending or countered, not expired)
      // Active offer takes priority over most recent offer for status calculation
      const orderOffers =
        (
          order as typeof order & {
            offers?: Array<{
              status: OfferStatus
              expiresAt: Date | null
              offerResponses?: Array<{
                counterOfferAccepted?: boolean
                counterOfferRejected?: boolean
                createdAt: Date
              }>
              createdAt: Date
            }>
          }
        ).offers || []
      const activeOffer = orderOffers.find(
        (offer) =>
          (offer.status === OfferStatus.OFFER_PENDING ||
            offer.status === OfferStatus.OFFER_COUNTERED) &&
          offer.expiresAt &&
          offer.expiresAt > now
      )

      // Get the most recent offer from seller (already ordered by createdAt desc in query)
      const mostRecentOffer = orderOffers[0]

      // Initialize offer status variables
      // Used for: myOfferStatus prop in component (line 91-99, 124-126)
      let myOfferStatus:
        | "NO_OFFER"
        | "OFFER_SENT"
        | "OFFER_PENDING"
        | "OFFER_ACCEPTED"
        | "OFFER_REJECTED"
        | "OFFER_COUNTERED"
        | "OFFER_EXPIRED"
        | "OFFER_WITHDRAWN" = "NO_OFFER"

      // Used for: offerExpiresAt prop in component (line 101)
      let offerExpiresAt: string | undefined = undefined

      if (activeOffer || mostRecentOffer) {
        const offer = activeOffer || mostRecentOffer
        if (offer) {
          offerExpiresAt = offer.expiresAt?.toISOString()

          // Check for counter offer from buyer
          // If counter offer exists and not accepted/rejected, status becomes OFFER_COUNTERED
          const counterResponse = offer.offerResponses?.[0]
          const hasCounterOffer =
            counterResponse &&
            !counterResponse.counterOfferAccepted &&
            !counterResponse.counterOfferRejected

          // Map database offer status to component offer status
          switch (offer.status) {
            case OfferStatus.OFFER_PENDING:
              // If there's a counter offer, it's actually countered, not just pending
              myOfferStatus = hasCounterOffer
                ? "OFFER_COUNTERED"
                : "OFFER_PENDING"
              break
            case OfferStatus.OFFER_COUNTERED:
              myOfferStatus = "OFFER_COUNTERED"
              break
            case OfferStatus.OFFER_ACCEPTED:
              myOfferStatus = "OFFER_ACCEPTED"
              break
            case OfferStatus.OFFER_REJECTED:
              myOfferStatus = "OFFER_REJECTED"
              break
            case OfferStatus.OFFER_WITHDRAWN:
              myOfferStatus = "OFFER_WITHDRAWN"
              break
            case OfferStatus.OFFER_EXPIRED:
              myOfferStatus = "OFFER_EXPIRED"
              break
            default:
              myOfferStatus = "OFFER_SENT"
          }

          // Check if offer expired by time (even if status is still PENDING)
          // This handles cases where offer status hasn't been updated but expiry time passed
          if (
            offer.expiresAt &&
            offer.expiresAt <= now &&
            myOfferStatus === "OFFER_PENDING"
          ) {
            myOfferStatus = "OFFER_EXPIRED"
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

        // buyerServiceFee / noBuyerFee: Used for list display total (totalAmount + buyer fee, same as order detail)
        buyerServiceFee:
          order.buyerServiceFee != null ? Number(order.buyerServiceFee) : null,
        noBuyerFee: order.noBuyerFee ?? null,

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
        // Use fake buyer name if order is admin-created, otherwise use real buyer name
        buyerName:
          (
            order as typeof order & {
              isAdminCreated?: boolean
              fakeBuyerName?: string | null
            }
          ).isAdminCreated &&
          (
            order as typeof order & {
              isAdminCreated?: boolean
              fakeBuyerName?: string | null
            }
          ).fakeBuyerName
            ? (
                order as typeof order & {
                  isAdminCreated?: boolean
                  fakeBuyerName?: string | null
                }
              ).fakeBuyerName!
            : order.buyer?.name || "Unknown Buyer",

        // buyerLocation: Used in component line 138 (location info display)
        buyerLocation: deliveryLocationString,

        // deliveryTehsil: Used in component for formatted location display
        deliveryTehsil: order.deliveryTehsil || "",

        // deliveryDistrict: Used in component for formatted location display
        deliveryDistrict: order.deliveryDistrict || "",

        // deliveryProvince: Used in component for formatted location display
        deliveryProvince: order.deliveryProvince || "",

        // myOfferStatus: Used in component lines 91-99 and 124-126 (getSellerOrderDisplayStatus for badge)
        myOfferStatus,

        // offerExpiresAt: Used in component line 101 (getSellerOrderDisplayStatus)
        offerExpiresAt,

        // hasOwnVehicle: Used in component for transport label (same as order detail: buyer providing vs need transport)
        hasOwnVehicle: order.hasOwnVehicle ?? false,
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

    // Find all offers from seller's farms to get order IDs
    const offersFromSeller = await db.offer.findMany({
      where: {
        farmId: { in: farmIds },
      },
      select: {
        orderId: true,
      },
    })

    if (offersFromSeller.length === 0) {
      return 0
    }

    // Get unique order IDs (seller may have multiple offers on same order)
    const orderIds = [
      ...new Set(offersFromSeller.map((offer) => offer.orderId)),
    ]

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
          {
            // Exclude pending orders where delivery date has passed (not yet confirmed)
            AND: [
              { status: OrderStatus.ORDER_PENDING },
              { deliveryDate: { lt: now } },
            ],
          },
        ],
      },
      // CRITICAL: For confirmed orders and beyond, only show if seller's offer was accepted
      // This means order.farmId must match one of seller's farms
      // This prevents all sellers who sent offers from seeing orders confirmed by admin or other sellers
      OR: [
        // Pending orders: show if seller has any offer (already filtered by orderIds)
        { status: OrderStatus.ORDER_PENDING },
        // Confirmed and beyond: only show if order.farmId matches seller's farm (their offer was accepted)
        {
          status: {
            in: [
              OrderStatus.ORDER_CONFIRMED,
              OrderStatus.ORDER_DISPATCHED,
              OrderStatus.ORDER_ARRIVED,
              OrderStatus.ORDER_DELIVERED,
              OrderStatus.BUYER_ON_WAY,
              OrderStatus.BUYER_ARRIVED,
            ],
          },
          farmId: { in: farmIds }, // Only show if seller's farm is assigned (their offer was accepted)
        },
      ],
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
   * This includes all orders where seller has placed a offer, except recurring orders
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

    // Count orders where seller has placed a offer
    // We need to count distinct orders that have offers from seller's farms
    const offersFromSeller = await db.offer.findMany({
      where: {
        farmId: { in: farmIds },
      },
      select: {
        orderId: true,
      },
    })

    if (offersFromSeller.length === 0) {
      return 0
    }

    const orderIds = [
      ...new Set(offersFromSeller.map((offer) => offer.orderId)),
    ]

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
   * Returns activities for orders where seller has placed offers
   *
   * Activities shown are determined by ALLOWED_SELLER_ORDER_ACTIVITY_TYPES env variable.
   * If the environment variable is not set or empty, no activities will be returned.
   *
   * Valid activity types include:
   * - OFFER_ACCEPTED - when buyer accepts seller's offer (not when seller accepts buyer's counter)
   * - OFFER_COUNTERED - when buyer sends counter offer on seller's offer (derived from OfferResponse)
   * - ORDER_ARRIVED - when order arrives at destination
   * - ORDER_DELIVERED - when order is delivered
   * - BUYER_ON_WAY - when buyer is on the way with own vehicle
   * - BUYER_ARRIVED - when buyer has arrived at seller/farm or pickup point
   *
   * Offer activities (OFFER_ACCEPTED, OFFER_COUNTERED) are excluded if:
   * - Order is expired or cancelled
   * - Offer is expired, rejected, or withdrawn
   * - Counter offer is rejected (excludes all offer-related activities for that offer)
   *
   * This ensures no offer activities are shown for invalid orders or offers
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

    // Get all offers from seller's farms to identify relevant orders
    const sellerOffers = await db.offer.findMany({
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

    if (sellerOffers.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    // Create a map of orderId -> valid offers for that order
    const orderOfferMap = new Map<
      string,
      Array<{ offerId: string; status: OfferStatus; expiresAt: Date }>
    >()

    for (const offer of sellerOffers) {
      // Exclude expired, rejected, or withdrawn offers
      // IMPORTANT: OFFER_ACCEPTED offers should always be included regardless of expiresAt
      // because once accepted, they are valid even if the original expiration date passed
      const isOfferExpired =
        offer.status !== OfferStatus.OFFER_ACCEPTED && offer.expiresAt <= now
      const isOfferInvalid =
        offer.status === OfferStatus.OFFER_EXPIRED ||
        offer.status === OfferStatus.OFFER_REJECTED ||
        offer.status === OfferStatus.OFFER_WITHDRAWN

      if (isOfferExpired || isOfferInvalid) {
        continue
      }

      // Exclude if order is expired or cancelled
      const order = offer.order
      const isOrderExpired =
        order.status === OrderStatus.ORDER_EXPIRED ||
        order.status === OrderStatus.ORDER_CANCELLED ||
        (order.status === OrderStatus.ORDER_PENDING &&
          order.expiresAt !== null &&
          order.expiresAt <= now)

      if (isOrderExpired) {
        continue
      }

      if (!orderOfferMap.has(offer.orderId)) {
        orderOfferMap.set(offer.orderId, [])
      }
      orderOfferMap.get(offer.orderId)!.push({
        offerId: offer.id,
        status: offer.status,
        expiresAt: offer.expiresAt,
      })
    }

    const validOrderIds = Array.from(orderOfferMap.keys())

    if (validOrderIds.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    // Get all valid offer IDs for filtering
    const validOfferIds = new Set<string>()
    for (const offers of orderOfferMap.values()) {
      for (const offer of offers) {
        validOfferIds.add(offer.offerId)
      }
    }

    // Fetch farmIds for all valid orders (to check if offer was accepted)
    const ordersWithFarm = await db.order.findMany({
      where: { id: { in: validOrderIds } },
      select: { id: true, farmId: true },
    })
    const orderFarmIdMap = new Map<string, string | null>()
    for (const order of ordersWithFarm) {
      orderFarmIdMap.set(order.id, order.farmId)
    }

    // Get all rejected counter offers for seller's offers (to exclude them from activities)
    const rejectedCounterOffers = await db.offerResponse.findMany({
      where: {
        action: "COUNTER",
        counterOfferRejected: true,
        offer: {
          farmId: { in: farmIds },
          orderId: { in: validOrderIds },
        },
      },
      select: {
        offerId: true,
      },
    })
    const rejectedCounterOfferOfferIds = new Set(
      rejectedCounterOffers.map((co) => co.offerId)
    )

    // Fetch activities for these orders
    // We'll filter by activity types and then validate against offer status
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

      // Check if order is expired or cancelled (only relevant for offer activities before acceptance)
      // Post-acceptance activities (BUYER_ON_WAY, BUYER_ARRIVED, ORDER_ARRIVED, ORDER_DELIVERED, etc.)
      // should NOT be filtered by expiration since they only happen after order is accepted
      const isOrderExpired =
        order.status === OrderStatus.ORDER_EXPIRED ||
        order.status === OrderStatus.ORDER_CANCELLED ||
        (order.status === OrderStatus.ORDER_PENDING &&
          order.expiresAt !== null &&
          order.expiresAt <= now)

      // Handle different activity types
      if (activity.activityType === ActivityType.OFFER_ACCEPTED) {
        // CRITICAL FILTERING RULE: Exclude offer activities if order is expired or cancelled
        // This ensures no offer activities are shown for invalid orders
        if (isOrderExpired) {
          continue
        }
        // Only show OFFER_ACCEPTED if:
        // 1. Buyer accepted seller's offer (performedById is buyer, not seller)
        // 2. The offer belongs to seller's farm (check metadata.farmId)
        const metadata = activity.metadata as {
          farmId?: string
          isCounterOffer?: boolean
          offerId?: string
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
        // When buyer accepts seller's offer, performedById = buyerId
        if (activity.performedById === sellerId) {
          continue // Exclude if seller performed the action (seller accepting counter)
        }

        // Verify performedById matches the order's buyerId
        if (order.buyerId && activity.performedById !== order.buyerId) {
          continue // Exclude if performedById is not the buyer
        }

        // CRITICAL FILTERING RULE: Verify the offer is still valid
        // Exclude if offer is expired, rejected, or withdrawn
        // This ensures no offer activities are shown for invalid offers
        const offersForOrder = orderOfferMap.get(orderId) || []
        const offerStillValid = offersForOrder.some(
          (b) =>
            b.status !== OfferStatus.OFFER_EXPIRED &&
            b.status !== OfferStatus.OFFER_REJECTED &&
            b.status !== OfferStatus.OFFER_WITHDRAWN
        )

        if (!offerStillValid) {
          continue
        }

        // CRITICAL FILTERING RULE: Exclude if counter offer was rejected
        // If counter offer was rejected, don't show any offer activities for this offer
        if (
          metadata.offerId &&
          rejectedCounterOfferOfferIds.has(metadata.offerId)
        ) {
          continue // Skip this activity if offer has a rejected counter offer
        }

        filteredActivities.push(activity)
      } else if (activity.activityType === ActivityType.OFFER_COUNTERED) {
        // CRITICAL FILTERING RULE: Exclude offer activities if order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // For OFFER_COUNTERED activities (if they exist), verify the offer belongs to seller
        const metadata = activity.metadata as {
          offerId?: string
          farmId?: string
        } | null

        if (!metadata?.farmId || !farmIds.includes(metadata.farmId)) {
          continue
        }

        // CRITICAL FILTERING RULE: Verify the offer is still valid
        // Exclude if offer is expired, rejected, or withdrawn
        const offersForOrder = orderOfferMap.get(orderId) || []
        const offerStillValid = offersForOrder.some(
          (b) =>
            b.status !== OfferStatus.OFFER_EXPIRED &&
            b.status !== OfferStatus.OFFER_REJECTED &&
            b.status !== OfferStatus.OFFER_WITHDRAWN
        )

        if (!offerStillValid) {
          continue
        }

        // CRITICAL FILTERING RULE: Exclude if counter offer was rejected
        // If counter offer was rejected, don't show any offer activities for this offer
        if (
          metadata.offerId &&
          rejectedCounterOfferOfferIds.has(metadata.offerId)
        ) {
          continue // Skip this activity if counter offer was rejected
        }

        filteredActivities.push(activity)
      } else if (
        activity.activityType === ActivityType.ORDER_DISPATCHED ||
        activity.activityType === ActivityType.ORDER_ARRIVED ||
        activity.activityType === ActivityType.ORDER_DELIVERED
      ) {
        // For ORDER_DISPATCHED, ORDER_ARRIVED and ORDER_DELIVERED, only show if:
        // 1. Order has seller's offer (seller was involved)
        // 2. Order has a farmId (meaning a offer was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderOfferMap.has(orderId)) {
          // Check if order has a farmId (offer was accepted)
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
        // 1. Order has seller's offer (seller was involved)
        // 2. Order has a farmId (meaning a offer was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderOfferMap.has(orderId)) {
          // Check if order has a farmId (offer was accepted)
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
        // Only return orders where seller has placed a offer
        offers: {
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

        // Check and award free orders to buyer after every X completed orders
        // This is a bonus feature and won't block order delivery if it fails
        await this.checkAndAwardFreeOrdersAfterCompletedOrders(
          tx,
          order.buyerId
        )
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
   * Create transport assignment and start dispatch in a single atomic transaction
   * For seller-offered transport when seller is transporting themselves (own vehicle logic)
   * This combines transport assignment creation, order status update, and activity creation
   * Similar to buyer.createTransportAssignmentAndStartRide but for seller side
   */
  public async createTransportAssignmentAndStartDispatch(options: {
    orderId: string
    sellerId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
  }): Promise<{ success: true; orderId: string }> {
    const { orderId, sellerId, driverName, driverPhone, vehicleNumber } =
      options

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

    // Seller side own vehicle logic - seller is transporting themselves
    // No driver code is generated for seller self-transport

    // Use transaction to ensure atomicity - both operations succeed or both fail
    return await db.$transaction(
      async (tx) => {
        // Step 1: Create or update transport assignment
        const existingAssignment = await tx.transportAssignment.findUnique({
          where: { orderId },
        })

        if (existingAssignment) {
          // Update existing transport assignment
          await tx.transportAssignment.update({
            where: { id: existingAssignment.id },
            data: {
              driverName,
              driverPhone,
              vehicleNumber,
              // No driver code for seller self-transport
              driverCode: null,
              codeGeneratedAt: null,
              codeExpiresAt: null,
              isCodeVerified: false,
              codeVerifiedAt: null,
              deviceFingerprint: null,
            },
          })
        } else {
          // Create new transport assignment
          await tx.transportAssignment.create({
            data: {
              orderId,
              driverName,
              driverPhone,
              vehicleNumber,
              // No driver code for seller self-transport
              driverCode: null,
              codeGeneratedAt: null,
              codeExpiresAt: null,
              isCodeVerified: false,
              codeVerifiedAt: null,
              deviceFingerprint: null,
            },
          })
        }

        // Step 2: Check if ORDER_DISPATCHED activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.ORDER_DISPATCHED,
          },
        })

        if (existingActivity) {
          // Already started, return success
          return { success: true, orderId: order.id }
        }

        // Step 3: Update order status to ORDER_DISPATCHED
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.ORDER_DISPATCHED },
        })

        // Step 4: Create activity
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
    payments: Array<{
      id: string
      amount: number
      completedAt: Date
    }>
  }> {
    const { referrerId, limit = 15, startDate, endDate, cursor } = options

    // Build date filter for completed withdrawals (based on completedAt)
    // Only fetch COMPLETED withdrawals as these are the actual referral payments
    const withdrawalDateFilter: Prisma.ReferralWithdrawalWhereInput = {
      status: "COMPLETED", // Only show completed payments
      completedAt: {
        not: null, // Ensure completedAt is set
        ...(startDate || endDate || cursor
          ? {
              ...(startDate ? { gte: new Date(startDate) } : {}),
              ...(endDate
                ? {
                    lte: (() => {
                      const endDateTime = new Date(endDate)
                      endDateTime.setHours(23, 59, 59, 999)
                      return endDateTime
                    })(),
                  }
                : {}),
              ...(cursor ? { lt: new Date(cursor) } : {}),
            }
          : {}),
      },
    }

    // Fetch only completed withdrawals (referral payments)
    const payments = await db.referralWithdrawal.findMany({
      where: {
        referrerId,
        ...withdrawalDateFilter,
      },
      select: {
        id: true,
        amount: true,
        completedAt: true,
      },
      orderBy: {
        completedAt: "desc",
      },
      take: limit,
    })

    return {
      payments: payments.map((p) => ({
        id: p.id,
        amount: Number(p.amount),
        completedAt: p.completedAt!,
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
      cycleId: string | null
      orderIds: string[]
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

    // Fetch transactions with order IDs from the cycle's payments (cycle has the orders included in this payment)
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
        cycleId: true,
        cycle: {
          select: {
            payments: { select: { orderId: true } },
          },
        },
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
        cycleId: t.cycleId,
        orderIds: t.cycle?.payments?.map((p) => p.orderId) ?? [],
      })),
    }
  }

  /**
   * Find orders that need to be auto-delivered
   * Returns orders that:
   * - Are confirmed or beyond (ORDER_CONFIRMED, ORDER_DISPATCHED, ORDER_ARRIVED, BUYER_ON_WAY, BUYER_ARRIVED)
   * - Are not yet delivered (status !== ORDER_DELIVERED)
   * - Have been confirmed for more than 24 hours (checked via activities)
   */
  public async findOrdersForAutoDelivery(): Promise<
    Array<{
      id: string
      status: OrderStatus
      buyerId: string
      farmId: string | null
      hasOwnVehicle: boolean
    }>
  > {
    const twentyFourHoursAgo = new Date()
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24)

    // Find orders that are confirmed or beyond but not delivered
    // Exclude orders that have been reported (reported orders are not auto-delivered; service fee is handled per refund policy)
    const orders = await db.order.findMany({
      where: {
        status: {
          in: [
            OrderStatus.ORDER_CONFIRMED,
            OrderStatus.ORDER_DISPATCHED,
            OrderStatus.ORDER_ARRIVED,
            OrderStatus.BUYER_ON_WAY,
            OrderStatus.BUYER_ARRIVED,
          ],
        },
        // Ensure order has a farm (has been confirmed)
        farmId: {
          not: null,
        },
        // Ensure no delivery activity exists
        activities: {
          none: {
            activityType: ActivityType.ORDER_DELIVERED,
          },
        },
        // Skip orders that have an unresolved report (only allow auto-deliver when all reports have status RESOLVED)
        reports: {
          none: {
            status: { not: ReportStatus.RESOLVED },
          },
        },
      },
      select: {
        id: true,
        status: true,
        buyerId: true,
        farmId: true,
        hasOwnVehicle: true,
        activities: {
          where: {
            activityType: {
              in: [ActivityType.ORDER_CONFIRMED, ActivityType.OFFER_ACCEPTED],
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            createdAt: true,
            activityType: true,
          },
        },
      },
    })

    // Filter orders where confirmation activity is more than 24 hours old
    const ordersToDeliver = orders.filter((order) => {
      const confirmationActivity = order.activities[0]
      if (!confirmationActivity) {
        return false
      }

      const confirmedAt = confirmationActivity.createdAt
      return confirmedAt < twentyFourHoursAgo
    })

    return ordersToDeliver.map((order) => ({
      id: order.id,
      status: order.status,
      buyerId: order.buyerId,
      farmId: order.farmId,
      hasOwnVehicle: order.hasOwnVehicle,
    }))
  }

  /**
   * Auto-mark order as delivered (for cron job)
   * Similar to markOrderDelivered but doesn't require sellerId verification
   * Uses transaction to ensure atomicity
   */
  public async autoMarkOrderDelivered(
    orderId: string
  ): Promise<{ success: true }> {
    // Get order with farm information
    const order = await db.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        status: true,
        buyerId: true,
        deliveryDate: true, // Delivery date for validation
        hasOwnVehicle: true,
        farm: {
          select: {
            ownerId: true,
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
      throw new Error(`Order ${orderId} not found`)
    }

    if (!order.farm) {
      throw new Error(`Order ${orderId} has no farm assigned`)
    }

    const sellerId = order.farm.ownerId

    // Check if order is already delivered
    if (order.status === OrderStatus.ORDER_DELIVERED) {
      return { success: true }
    }

    // If order has an unresolved report (any status other than RESOLVED), skip marking as delivered
    const hasUnresolvedReport = await db.orderReport.findFirst({
      where: {
        orderId: order.id,
        status: { not: ReportStatus.RESOLVED },
      },
      select: { id: true },
    })
    if (hasUnresolvedReport) {
      return { success: true }
    }

    // Check if delivery date has passed before marking as delivered
    const now = new Date()
    if (order.deliveryDate && order.deliveryDate > now) {
      throw new Error(
        `Cannot auto-deliver order ${orderId}. Delivery date (${order.deliveryDate.toISOString()}) has not yet passed. Current time: ${now.toISOString()}`
      )
    }

    // Use transaction to ensure atomicity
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
          // Ensure referral earnings and payment exist (idempotent)
          await this.createReferralEarningsForDeliveredOrder(
            tx,
            order.id,
            order.buyerId,
            sellerId
          )
          await this.createPaymentAndManageCycle(tx, order.id, sellerId)
          // Check and award free orders (idempotent - won't award twice)
          await this.checkAndAwardFreeOrdersAfterCompletedOrders(
            tx,
            order.buyerId
          )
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
        const activityDescription =
          order.hasOwnVehicle && order.transportAssignment?.driverName
            ? `Order auto-delivered (buyer's vehicle). Driver: ${order.transportAssignment.driverName}`
            : order.transportAssignment?.driverName
              ? `Order auto-delivered. Driver (${order.transportAssignment.driverName}) has delivered the order to buyer`
              : "Order auto-delivered to buyer (24+ hours after confirmation)."

        await tx.activity.create({
          data: {
            subjectType: ActivitySubjectType.ORDER,
            orderId: order.id,
            performedById: sellerId,
            activityType: ActivityType.ORDER_DELIVERED,
            description: activityDescription,
            metadata: {
              hasOwnVehicle: order.hasOwnVehicle,
              autoDelivered: true,
              autoDeliveredAt: new Date().toISOString(),
            },
          },
        })

        // CRITICAL: Create ReferralEarning records for buyer and seller referrals
        await this.createReferralEarningsForDeliveredOrder(
          tx,
          order.id,
          order.buyerId,
          sellerId
        )

        // CRITICAL: Create Payment record and manage CommissionPaymentCycle
        await this.createPaymentAndManageCycle(tx, order.id, sellerId)

        // Check and award free orders to buyer after every X completed orders
        // This is a bonus feature and won't block order delivery if it fails
        await this.checkAndAwardFreeOrdersAfterCompletedOrders(
          tx,
          order.buyerId
        )
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )

    return { success: true }
  }
}

export const sellerRepository = new SellerRepository()
