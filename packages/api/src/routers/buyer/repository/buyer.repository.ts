/* eslint-disable @typescript-eslint/no-unused-vars -- Stub methods: parameters must match interface contract but are unused until implementation */
/*eslint-disable max-lines, @typescript-eslint/no-unnecessary-condition, max-depth */
import {
  type $Enums,
  ActivitySubjectType,
  ActivityType,
  db,
  OfferStatus,
  OrderStatus,
  PaymentStatus,
  type Prisma,
  ReferralEarningStatus,
  ReferralType,
  ReferralWithdrawalStatus,
} from "@package/db"

import type {
  BuyerAnalyticsData,
  GetActivitiesData,
  OrderDetailData,
  RecentOrderData,
} from "./buyer.repository.types"

import { parseOrderQuantity } from "../../../utils/quantity-parser"
import { orderRepository } from "../../order/repository/order.repository"

class BuyerRepository {
  public async getBuyerAnalytics(userId: string): Promise<BuyerAnalyticsData> {
    // Get user information
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        createdAt: true,
        name: true,
        refKey: true,
      },
    })

    if (!user) {
      throw new Error("User not found")
    }

    // Count completed orders for this buyer
    const totalOrdersCompleted = await db.order.count({
      where: {
        buyerId: userId,
        status: OrderStatus.ORDER_DELIVERED,
      },
    })

    // Fetch referral data
    const [sellerReferrals, buyerReferrals, referralEarnings, lastWithdrawal] =
      await Promise.all([
        // Count seller referrals
        // IMPORTANT: Only include referees who have successfully completed onboarding.
        // This keeps the dashboard referral count consistent with admin analytics and
        // avoids counting incomplete/abandoned signups.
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
        // Same onboarding gate as above – only fully onboarded buyers are counted.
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
        //
        // EXCLUDED from availableToWithdraw:
        // - CANCELLED earnings (refunded/revoked - never available)
        // - PROCESSED earnings (already processed for withdrawal)
        // - Earnings with withdrawalId set (in any withdrawal: PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED)
        // - Earnings for orders whose commission is not yet paid (Payment status != PAID)
        //
        // NOTE: If a withdrawal fails or is cancelled, the system should set withdrawalId back to null
        // for those earnings to make them available again. This query correctly handles that.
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
    // Note: This includes earnings regardless of withdrawal state (withdrawalId can be set or null)
    // CANCELLED earnings are NEVER included in totalEarned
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
    // This ensures we never count earnings that are already in a withdrawal
    const availableToWithdraw = referralEarnings.reduce(
      (sum, earning) => sum + Number(earning.amount),
      0
    )

    return {
      userId,
      createdAt: user.createdAt,
      totalOrdersCompleted,
      completedContracts: 0, // Contract-related logic commented out
      buyerName: user.name,
      referralData: {
        refKey: user.refKey,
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
      },
    }
  }

  public async getOrders(options: {
    buyerId: string
    page?: number
    limit?: number
    orderId?: string
    productType?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
    status?: string
  }): Promise<RecentOrderData[]> {
    const {
      buyerId,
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

    // Build where clause with filters
    const orderWhereClause: Prisma.OrderWhereInput = {
      buyerId, // Only orders owned by this buyer
      isRecurringOrder: false, // Exclude contract-generated orders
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
            AND: [
              { status: OrderStatus.ORDER_PENDING },
              { deliveryDate: { lt: now } }, // Exclude pending orders where delivery date has passed
            ],
          },
        ],
      },
    }

    // Order ID filter - exact match
    if (orderId) {
      orderWhereClause.id = orderId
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

    const fetchLimit = usePagination ? skip + actualLimit : defaultLimit

    const orders = await db.order.findMany({
      where: orderWhereClause,
      include: {
        // Include offers for counting active offers
        offers: {
          where: {
            status: {
              in: [OfferStatus.OFFER_PENDING, OfferStatus.OFFER_COUNTERED],
            },
            expiresAt: { gt: now },
          },
          select: {
            id: true,
          },
        },
        // Include transport assignment
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: fetchLimit,
    })

    // Apply pagination after fetching
    const paginatedOrders = usePagination
      ? orders.slice(skip, skip + actualLimit)
      : orders.slice(0, defaultLimit)

    // Map to API response format
    return paginatedOrders.map((order) => ({
      id: order.id,
      productType: order.productType,
      quantity: order.quantity,
      totalAmount: order.totalAmount?.toString() || "0",
      buyerServiceFee:
        order.buyerServiceFee != null ? Number(order.buyerServiceFee) : null,
      noBuyerFee: order.noBuyerFee ?? null,
      status: order.status,
      deliveryDate: order.deliveryDate.toISOString().split("T")[0],
      deliveryTimeSlot: {
        startTime: order.deliveryTimeSlotStart,
        endTime: order.deliveryTimeSlotEnd,
        timezone: "PKT",
      },
      hasOwnVehicle: order.hasOwnVehicle,
      expiresAt: order.expiresAt?.toISOString(),
      isRecurringOrder: order.isRecurringOrder,
      autoConfirmAt: order.autoConfirmAt?.toISOString(),
      activeOffersCount: order.offers.length,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
    }))
  }

  public async getFilteredOrdersCount(options: {
    buyerId: string
    orderId?: string
    productType?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
    status?: string
  }): Promise<number> {
    const {
      buyerId,
      orderId,
      productType,
      dateFilter,
      startDate,
      endDate,
      status,
    } = options
    const now = new Date()

    // Build where clause with same filters as getOrders
    const orderWhereClause: Prisma.OrderWhereInput = {
      buyerId,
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
            AND: [
              { status: OrderStatus.ORDER_PENDING },
              { deliveryDate: { lt: now } }, // Exclude pending orders where delivery date has passed
            ],
          },
        ],
      },
    }

    // Order ID filter - exact match
    if (orderId) {
      orderWhereClause.id = orderId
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

  public async getOrderDetail(
    userId: string,
    orderId: string
  ): Promise<OrderDetailData | null> {
    const now = new Date()

    const order = await db.order.findFirst({
      where: {
        id: orderId,
        buyerId: userId, // Only return orders owned by this buyer
      },
      include: {
        // Include farm and seller information (when order is confirmed, may be null if deleted)
        farm: {
          select: {
            id: true,
            name: true,
            location: true,
            province: true,
            district: true,
            tehsil: true,
            ownerId: true,
            owner: {
              select: {
                id: true,
                name: true,
                createdAt: true,
                phone: true,
                countryCode: true,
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
            codeVerifiedAt: true,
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
        // Include activities to build timeline
        activities: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            activityType: true,
            createdAt: true,
          },
        },
        // Include offers for counting active offers
        offers: {
          where: {
            status: {
              in: [OfferStatus.OFFER_PENDING, OfferStatus.OFFER_COUNTERED],
            },
            expiresAt: { gt: now },
          },
          select: {
            id: true,
          },
        },
        // Include reviews to check if order has been reviewed
        reviews: {
          where: {
            buyerId: userId,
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

    // Count active offers
    const activeOffersCount = order.offers.length

    // Determine seller info (only when order is confirmed or later)
    // Use denormalized fields directly from order (available even if farm is deleted)
    let sellerInfo: OrderDetailData["sellerInfo"] = undefined
    if (
      order.status === OrderStatus.ORDER_CONFIRMED ||
      order.status === OrderStatus.ORDER_DISPATCHED ||
      order.status === OrderStatus.ORDER_ARRIVED ||
      order.status === OrderStatus.ORDER_DELIVERED ||
      order.status === OrderStatus.BUYER_ON_WAY ||
      order.status === OrderStatus.BUYER_ARRIVED
    ) {
      // Use denormalized fields from order (always available, even if farm is deleted)
      const sellerId = order.sellerId
      const sellerName = order.sellerName
      const farmName = order.farmName
      const farmLocation = order.farm?.location || order.sellerLocation || null
      const sellerPhone = order.sellerPhone || ""
      const sellerProvince = order.sellerProvince || undefined
      const sellerDistrict = order.sellerDistrict || undefined
      const sellerTehsil = order.sellerTehsil || undefined
      const sellerLocation = order.sellerLocation || undefined

      // Get seller joined date from User table if we have sellerId
      let sellerJoinedDate: Date | undefined = undefined
      if (sellerId) {
        const seller = await db.user.findUnique({
          where: { id: sellerId },
          select: {
            createdAt: true,
          },
        })
        sellerJoinedDate = seller?.createdAt || undefined
      }

      // Get seller rating and review count if we have sellerId
      let sellerRating: number | null = null
      let sellerReviewCount = 0
      if (sellerId) {
        const [ratingResult, reviewCount] = await Promise.all([
          db.review.aggregate({
            _avg: { rating: true },
            where: { sellerId },
          }),
          db.review.count({
            where: { sellerId },
          }),
        ])
        sellerRating = ratingResult._avg.rating
          ? Number(ratingResult._avg.rating)
          : null
        sellerReviewCount = reviewCount
      }

      // Only set sellerInfo if we have at least sellerId or denormalized location info
      if (sellerId || sellerProvince || sellerLocation) {
        sellerInfo = {
          id: sellerId || "unknown",
          name: sellerName || "Unknown Seller",
          farmName: farmName || "Unknown Farm",
          farmLocation: farmLocation || sellerLocation || "",
          phone: sellerPhone,
          sellerProvince,
          sellerDistrict,
          sellerTehsil,
          sellerLocation,
          sellerRating,
          sellerReviewCount,
          joinedDate: sellerJoinedDate,
        }
      }
    }

    // Determine transport info
    const transportAssignment = order.transportAssignment
    const driverName = transportAssignment?.driverName || undefined
    const driverPhone = transportAssignment?.driverPhone || undefined
    const vehicleNumber = transportAssignment?.vehicleNumber || undefined
    const driverCode = transportAssignment?.driverCode || undefined
    const codeGeneratedAt = transportAssignment?.codeGeneratedAt || undefined
    const codeExpiresAt = transportAssignment?.codeExpiresAt || undefined
    const isCodeVerified = transportAssignment?.isCodeVerified || false
    const codeVerifiedAt = transportAssignment?.codeVerifiedAt || undefined

    // Determine cancellation details
    let cancelledBy: "BUYER" | "SELLER" | "SYSTEM" | undefined
    if (order.cancellation) {
      if (order.cancellation.cancelledByID === order.buyerId) {
        cancelledBy = "BUYER"
      } else if (order.cancellation.cancelledByID) {
        // Check if cancelled by seller - use denormalized sellerId from order
        const sellerId = order.sellerId
        if (sellerId && order.cancellation.cancelledByID === sellerId) {
          cancelledBy = "SELLER"
        }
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
      farmId: order.farmId || "",
      productType: order.productType,
      productSubType: order.productSubType || "",
      quantity: order.quantity,
      totalAmount: order.totalAmount?.toString() || "0",
      pricePerUnit: order.pricePerUnit ? Number(order.pricePerUnit) : undefined,
      buyerServiceFee: order.buyerServiceFee
        ? Number(order.buyerServiceFee)
        : undefined,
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

      // Transport information
      driverName,
      driverPhone,
      vehicleNumber,
      driverCode,
      codeGeneratedAt,
      codeExpiresAt,
      isCodeVerified,
      codeVerifiedAt,

      // Seller information (when order is confirmed and beyond)
      sellerInfo,

      // Order lifecycle - get deliveredAt from timeline (activities)
      deliveredAt: timeline.deliveredAt,
      hasReview: order.reviews.length > 0,

      // Cancellation information
      cancellationReason: order.cancellation?.reasonCategory || undefined,
      cancelledBy,
      cancelledAtStage,

      // Offer information
      activeOffersCount,

      // Contract information
      contractId: order.contractId || undefined,
      contractOrderSeq: order.contractOrderSeq || undefined,

      // Timeline data
      timeline,
    }
  }

  public async getActivities(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<GetActivitiesData> {
    const now = new Date()

    // Get allowed activity types from environment variable
    const allowedActivityTypes = this.getAllowedActivityTypes()

    // Get all orders owned by the buyer
    const buyerOrders = await db.order.findMany({
      where: {
        buyerId: userId,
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
      select: {
        id: true,
        status: true,
        expiresAt: true,
        productType: true,
        farmId: true,
      },
    })

    if (buyerOrders.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    const orderIds = buyerOrders.map((order) => order.id)

    // Get all offers for buyer's orders to check offer validity
    // Include createdAt to match activities to specific offers
    const allOffersForBuyerOrders = await db.offer.findMany({
      where: {
        orderId: { in: orderIds },
      },
      select: {
        id: true,
        orderId: true,
        status: true,
        expiresAt: true,
        farmId: true,
        createdAt: true,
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

    // Create a map of orderId -> valid offers for that order
    const orderOfferMap = new Map<
      string,
      Array<{
        offerId: string
        status: OfferStatus
        expiresAt: Date
        farmId: string
      }>
    >()

    // Create a map to match activities to specific offers
    // Key: `${orderId}_${farmId}_${performedById}`, Value: array of offers sorted by createdAt
    const activityOfferMap = new Map<
      string,
      Array<{
        offerId: string
        status: OfferStatus
        expiresAt: Date
        farmId: string
        createdAt: Date
      }>
    >()

    for (const offer of allOffersForBuyerOrders) {
      // Exclude expired, rejected, or withdrawn offers from orderOfferMap (valid offers only)
      // IMPORTANT: OFFER_ACCEPTED offers should always be included regardless of expiresAt
      // because once accepted, they are valid even if the original expiration date passed
      const isOfferExpired =
        offer.status !== OfferStatus.OFFER_ACCEPTED && offer.expiresAt <= now
      const isOfferInvalid =
        offer.status === OfferStatus.OFFER_EXPIRED ||
        offer.status === OfferStatus.OFFER_REJECTED ||
        offer.status === OfferStatus.OFFER_WITHDRAWN

      // Exclude if order is expired or cancelled
      const order = offer.order
      const isOrderExpired =
        order.status === OrderStatus.ORDER_EXPIRED ||
        order.status === OrderStatus.ORDER_CANCELLED ||
        (order.status === OrderStatus.ORDER_PENDING &&
          order.expiresAt !== null &&
          order.expiresAt <= now)

      // Add to orderOfferMap only if offer is valid and order is not expired
      if (!isOfferExpired && !isOfferInvalid && !isOrderExpired) {
        if (!orderOfferMap.has(offer.orderId)) {
          orderOfferMap.set(offer.orderId, [])
        }
        orderOfferMap.get(offer.orderId)!.push({
          offerId: offer.id,
          status: offer.status,
          expiresAt: offer.expiresAt,
          farmId: offer.farmId,
        })
      }

      // Add ALL offers (including withdrawn) to activityOfferMap for matching
      // We need to get the sellerId (performedById) from the farm
      // For now, we'll match by orderId + farmId + createdAt
      const mapKey = `${offer.orderId}_${offer.farmId}`
      if (!activityOfferMap.has(mapKey)) {
        activityOfferMap.set(mapKey, [])
      }
      activityOfferMap.get(mapKey)!.push({
        offerId: offer.id,
        status: offer.status,
        expiresAt: offer.expiresAt,
        farmId: offer.farmId,
        createdAt: offer.createdAt,
      })
    }

    // Sort offers in activityOfferMap by createdAt for easier matching
    for (const offers of activityOfferMap.values()) {
      offers.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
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

    // Get all rejected counter offers for buyer's orders (to exclude them from activities)
    const rejectedCounterOffers = await db.offerResponse.findMany({
      where: {
        action: "COUNTER",
        counterOfferRejected: true,
        offer: {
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

    // Only use activity types from environment variable - no defaults
    const activityTypesToFetch: ActivityType[] = allowedActivityTypes

    if (activityTypesToFetch.length === 0) {
      return { activities: [], totalCount: 0 }
    }

    const fetchLimit = page * limit * 2 // Fetch more to account for filtering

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
            buyerId: true, // Need buyerId to verify performedById is not buyer
            farmId: true, // Need farmId to check if offer was accepted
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
      if (activity.activityType === ActivityType.OFFER_SUBMITTED) {
        // CRITICAL FILTERING RULE: Exclude offer activities if order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // CRITICAL FILTERING RULE: Exclude offer received activities if order is confirmed and beyond
        // Once order is confirmed (has farmId), showing new offer submissions would be confusing
        // because the order is already accepted and new offers are not relevant
        if (order.farmId) {
          continue // Exclude if order is confirmed (has farmId means offer was accepted)
        }

        // Only show OFFER_SUBMITTED if:
        // 1. Seller submitted offer (performedById is seller, not buyer)
        // 2. Buyer doesn't need to see their own offer submissions
        if (activity.performedById === userId) {
          continue // Exclude if buyer performed the action (buyer's own offer submission)
        }

        // Verify the specific offer that this activity refers to is still valid
        const submittedOfferMetadata = activity.metadata as {
          farmId?: string
          offerId?: string
        } | null

        if (!submittedOfferMetadata?.farmId) {
          // If no farmId in metadata, skip this activity
          continue
        }

        // Match this activity to the specific offer it was created for
        // Activities are created in the same transaction as offers, so we match by:
        // - orderId + farmId + closest createdAt time
        const mapKey = `${orderId}_${submittedOfferMetadata.farmId}`
        const offersForFarm = activityOfferMap.get(mapKey) || []

        // Find the offer that was created closest to this activity's creation time
        // IMPORTANT: Activities and offers are created in the SAME database transaction using Promise.all
        // This means they have nearly identical timestamps (within milliseconds)
        // We use a 2-second window to account for any tiny database timing differences
        const activityCreatedAt = activity.createdAt
        let matchingOffer: (typeof offersForFarm)[0] | undefined
        let closestTimeDiff = Infinity

        for (const offer of offersForFarm) {
          const timeDiff = Math.abs(
            offer.createdAt.getTime() - activityCreatedAt.getTime()
          )
          // Match offers created within 2 seconds of the activity
          // Since they're in the same transaction, they should be within milliseconds, but 2 seconds is a safe buffer
          if (timeDiff <= 2 * 1000 && timeDiff < closestTimeDiff) {
            closestTimeDiff = timeDiff
            matchingOffer = offer
          }
        }

        // If we found a matching offer, check if it's withdrawn
        if (matchingOffer) {
          if (
            matchingOffer.status === OfferStatus.OFFER_WITHDRAWN ||
            matchingOffer.status === OfferStatus.OFFER_EXPIRED ||
            matchingOffer.status === OfferStatus.OFFER_REJECTED
          ) {
            // This specific offer is invalid, exclude the activity
            continue
          }
        } else {
          // If we can't find a matching offer, check if there's any valid offer from this farm
          // This handles edge cases where timing doesn't match exactly
          const offersForOrder = orderOfferMap.get(orderId) || []
          const hasValidOfferFromFarm = offersForOrder.some(
            (offer) => offer.farmId === submittedOfferMetadata.farmId
          )

          if (!hasValidOfferFromFarm) {
            // No valid offer from this farm, exclude the activity
            continue
          }
        }

        // CRITICAL FILTERING RULE: Exclude if counter offer was rejected
        if (
          submittedOfferMetadata?.offerId &&
          rejectedCounterOfferOfferIds.has(submittedOfferMetadata.offerId)
        ) {
          continue
        }

        filteredActivities.push(activity)
      } else if (activity.activityType === ActivityType.OFFER_ACCEPTED) {
        // CRITICAL FILTERING RULE: Exclude offer activities if order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // Only show OFFER_ACCEPTED if:
        // 1. Seller accepted buyer's counter (performedById is seller, not buyer)
        // 2. Buyer doesn't need to see when they accept seller's offer (that's their own action)
        const acceptedOfferMetadata = activity.metadata as {
          farmId?: string
          isCounterOffer?: boolean
          offerId?: string
        } | null

        // Only show if seller accepted buyer's counter offer
        // If isCounterOffer is true and performedById is seller, it means seller accepted buyer's counter
        if (acceptedOfferMetadata?.isCounterOffer !== true) {
          continue // Only show counter offer acceptances, not regular offer acceptances
        }

        // Additional safeguard: Verify performedById is NOT the buyer
        // When buyer accepts seller's offer, performedById = buyerId (exclude this)
        // When seller accepts buyer's counter, performedById = sellerId (include this)
        if (activity.performedById === userId) {
          continue // Exclude if buyer performed the action (buyer accepting seller's offer)
        }

        // Verify performedById is NOT the order's buyerId
        if (order.buyerId && activity.performedById === order.buyerId) {
          continue // Exclude if performedById is the buyer
        }

        // CRITICAL FILTERING RULE: Verify the specific offer that this activity refers to is still valid
        // For OFFER_ACCEPTED, we have offerId in metadata, so we can directly check it
        if (acceptedOfferMetadata?.offerId) {
          // Find the specific offer by ID from all offers
          const specificOffer = allOffersForBuyerOrders.find(
            (offer) => offer.id === acceptedOfferMetadata.offerId
          )

          if (specificOffer) {
            // Check if this specific offer is withdrawn or invalid
            if (
              specificOffer.status === OfferStatus.OFFER_WITHDRAWN ||
              specificOffer.status === OfferStatus.OFFER_EXPIRED ||
              specificOffer.status === OfferStatus.OFFER_REJECTED
            ) {
              // This specific offer is invalid, exclude the activity
              continue
            }
          }
        } else if (acceptedOfferMetadata?.farmId) {
          // Fallback: if no offerId, match by farmId and creation time
          const mapKey = `${orderId}_${acceptedOfferMetadata.farmId}`
          const offersForFarm = activityOfferMap.get(mapKey) || []

          const activityCreatedAt = activity.createdAt
          let matchingOffer: (typeof offersForFarm)[0] | undefined
          let closestTimeDiff = Infinity

          for (const offer of offersForFarm) {
            const timeDiff = Math.abs(
              offer.createdAt.getTime() - activityCreatedAt.getTime()
            )
            // Match offers created within 2 seconds of the activity
            // Since they're in the same transaction, they should be within milliseconds, but 2 seconds is a safe buffer
            if (timeDiff <= 2 * 1000 && timeDiff < closestTimeDiff) {
              closestTimeDiff = timeDiff
              matchingOffer = offer
            }
          }

          if (matchingOffer) {
            if (
              matchingOffer.status === OfferStatus.OFFER_WITHDRAWN ||
              matchingOffer.status === OfferStatus.OFFER_EXPIRED ||
              matchingOffer.status === OfferStatus.OFFER_REJECTED
            ) {
              continue
            }
          }
        }

        // CRITICAL FILTERING RULE: Exclude if counter offer was rejected
        if (
          acceptedOfferMetadata?.offerId &&
          rejectedCounterOfferOfferIds.has(acceptedOfferMetadata.offerId)
        ) {
          continue
        }

        filteredActivities.push(activity)
      } else if (
        activity.activityType === ActivityType.ORDER_DISPATCHED ||
        activity.activityType === ActivityType.ORDER_ARRIVED ||
        activity.activityType === ActivityType.ORDER_DELIVERED
      ) {
        // For ORDER_DISPATCHED, ORDER_ARRIVED and ORDER_DELIVERED, only show if:
        // 1. Order has valid offers (buyer was involved)
        // 2. Order has a farmId (meaning a offer was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderOfferMap.has(orderId)) {
          // Check if order has a farmId (offer was accepted)
          if (order.farmId) {
            filteredActivities.push(activity)
          }
        }
      } else if (
        activity.activityType === ActivityType.BUYER_ON_WAY ||
        activity.activityType === ActivityType.BUYER_ARRIVED
      ) {
        // For BUYER_ON_WAY and BUYER_ARRIVED, only show if:
        // 1. Order has valid offers (buyer was involved)
        // 2. Order has a farmId (meaning a offer was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderOfferMap.has(orderId)) {
          // Check if order has a farmId (offer was accepted)
          if (order.farmId) {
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
   * This method parses the ALLOWED_BUYER_ORDER_ACTIVITY_TYPES environment variable
   * If not set, returns empty array (no activities will be returned)
   */
  private getAllowedActivityTypes(): ActivityType[] {
    try {
      const raw = process.env.ALLOWED_BUYER_ORDER_ACTIVITY_TYPES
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

  public async getNegotiationData(options: {
    buyerId: string
    orderId: string
  }): Promise<{
    order: {
      id: string
      productType: string
      productSubType: string | null
      quantity: string
      deliveryDate: string
      deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
      hasOwnVehicle: boolean
      status: string
      weightRangeInKgPerUnit?: string
      eggSize?: string
      eggCategory?: string
      pricePerUnit?: number
    } | null
    offers: unknown[]
  }> {
    const { buyerId, orderId } = options
    const now = new Date()

    // Fetch the order
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        buyerId, // Only return orders owned by this buyer
      },
      select: {
        id: true,
        productType: true,
        productSubType: true,
        quantity: true,
        deliveryDate: true,
        deliveryTimeSlotStart: true,
        deliveryTimeSlotEnd: true,
        hasOwnVehicle: true,
        status: true,
        weightRangeInKgPerUnit: true,
        eggSize: true,
        eggCategory: true,
        pricePerUnit: true,
      },
    })

    if (!order) {
      return { order: null, offers: [] }
    }

    // Fetch all offers for this order with farm and seller information
    const offers = await db.offer.findMany({
      where: {
        orderId,
        // Only show pending or countered offers that haven't expired
        status: {
          in: [OfferStatus.OFFER_PENDING, OfferStatus.OFFER_COUNTERED],
        },
        expiresAt: { gt: now },
      },
      include: {
        farm: {
          select: {
            id: true,
            name: true,
            location: true,
            province: true,
            district: true,
            tehsil: true,
            owner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        offerResponses: {
          where: {
            buyerId,
            action: "COUNTER",
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          select: {
            counterPricePerUnit: true,
            counterTransportOffer: true,
            counterOfferAccepted: true,
            counterOfferRejected: true,
            createdAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Process offers with seller ratings and counter offer info
    const processedOffers = await Promise.all(
      offers.map(async (offer) => {
        const sellerId = offer.farm.owner.id

        // Get seller rating and review count
        const [ratingResult, reviewCount] = await Promise.all([
          db.review.aggregate({
            _avg: { rating: true },
            where: { sellerId },
          }),
          db.review.count({
            where: { sellerId },
          }),
        ])

        const latestCounterOffer = offer.offerResponses[0]

        return {
          id: offer.id,
          orderId: offer.orderId,
          farmId: offer.farmId,
          farmName: offer.farm.name,
          farmLocation: offer.farm.location,
          farmProvince: offer.farm.province,
          farmDistrict: offer.farm.district,
          farmTehsil: offer.farm.tehsil,
          farmRating: 0, // Farm rating not available in schema
          pricePerUnit: Number(offer.pricePerUnit),
          totalAmount: Number(offer.totalAmount),
          offersTransport: offer.offersTransport,
          status: offer.status,
          offerAttemptNumber: offer.offerAttemptNumber,
          createdAt: offer.createdAt.toISOString(),
          expiresAt: offer.expiresAt.toISOString(),
          sellerName: offer.farm.owner.name || "Unknown",
          sellerRating: ratingResult._avg.rating
            ? Number(ratingResult._avg.rating)
            : null,
          sellerReviewCount: reviewCount,
          hasCounterOffer: !!latestCounterOffer,
          counterPricePerUnit:
            latestCounterOffer && latestCounterOffer.counterPricePerUnit
              ? Number(latestCounterOffer.counterPricePerUnit)
              : undefined,
          counterTransportOffer: latestCounterOffer
            ? latestCounterOffer.counterTransportOffer
            : undefined,
          counterOfferCreatedAt: latestCounterOffer
            ? latestCounterOffer.createdAt.toISOString()
            : undefined,
          counterOfferAccepted: latestCounterOffer
            ? latestCounterOffer.counterOfferAccepted
            : undefined,
        }
      })
    )

    return {
      order: {
        id: order.id,
        productType: order.productType,
        productSubType: order.productSubType,
        quantity: order.quantity,
        deliveryDate: order.deliveryDate.toISOString().split("T")[0],
        deliveryTimeSlot: {
          startTime: order.deliveryTimeSlotStart,
          endTime: order.deliveryTimeSlotEnd,
          timezone: "PKT",
        },
        hasOwnVehicle: order.hasOwnVehicle,
        status: order.status,
        weightRangeInKgPerUnit: order.weightRangeInKgPerUnit ?? undefined,
        eggSize: order.eggSize ?? undefined,
        eggCategory: order.eggCategory ?? undefined,
        pricePerUnit: order.pricePerUnit
          ? Number(order.pricePerUnit)
          : undefined,
      },
      offers: processedOffers,
    }
  }

  public async createCounterOffer(options: {
    buyerId: string
    offerId: string
    counterPricePerUnit: number
    counterTransportOffer: boolean
  }): Promise<{ offerResponseId: string }> {
    const { buyerId, offerId, counterPricePerUnit, counterTransportOffer } =
      options

    // Pre-validation outside transaction for better performance and early error detection
    const offer = await db.offer.findUnique({
      where: { id: offerId },
      include: {
        order: {
          select: {
            id: true,
            buyerId: true,
            status: true,
          },
        },
      },
    })

    if (!offer) {
      throw new Error("Offer not found")
    }

    // Verify the order belongs to this buyer
    if (offer.order.buyerId !== buyerId) {
      throw new Error("You can only send counter offers for your own orders")
    }

    // Verify the order is still pending
    if (offer.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error("Cannot send counter offer. Order is no longer pending.")
    }

    // Verify the offer is still pending or countered (not expired, accepted, or rejected)
    const now = new Date()
    if (
      offer.status !== OfferStatus.OFFER_PENDING &&
      offer.status !== OfferStatus.OFFER_COUNTERED
    ) {
      throw new Error("Offer is not in a valid state for counter offer")
    }

    if (offer.expiresAt <= now) {
      throw new Error("Offer has expired")
    }

    // Use transaction to ensure atomicity of duplicate check, OfferResponse creation, offer status update, and activity creation
    return await db.$transaction(
      async (tx) => {
        // Re-check offer status and fetch related data inside transaction to handle race conditions
        const currentOffer = await tx.offer.findUnique({
          where: { id: offerId },
          include: {
            farm: {
              select: {
                id: true,
                name: true,
              },
            },
            order: {
              select: {
                id: true,
                productType: true,
              },
            },
          },
        })

        if (!currentOffer) {
          throw new Error("Offer not found")
        }

        // Re-validate offer status inside transaction (may have changed since initial check)
        if (
          currentOffer.status !== OfferStatus.OFFER_PENDING &&
          currentOffer.status !== OfferStatus.OFFER_COUNTERED
        ) {
          throw new Error("Offer is not in a valid state for counter offer")
        }

        if (currentOffer.expiresAt <= now) {
          throw new Error("Offer has expired")
        }

        // Check if there's already an active counter offer from this buyer for this offer
        // This check inside transaction prevents race conditions
        const existingCounterOffer = await tx.offerResponse.findFirst({
          where: {
            offerId,
            buyerId,
            action: "COUNTER",
            counterOfferAccepted: false,
            counterOfferRejected: false,
          },
          orderBy: {
            createdAt: "desc",
          },
        })

        if (existingCounterOffer) {
          throw new Error(
            "You already have an active counter offer for this offer. Please wait for the seller's response."
          )
        }

        // Create the counter offer (OfferResponse) and activity in parallel
        const [offerResponse] = await Promise.all([
          // Create the counter offer (OfferResponse)
          tx.offerResponse.create({
            data: {
              offerId,
              buyerId,
              action: "COUNTER",
              counterPricePerUnit,
              counterTransportOffer,
              counterOfferAccepted: false,
              counterOfferRejected: false,
            },
          }),

          // Create activity record for counter offer
          tx.activity.create({
            data: {
              subjectType: ActivitySubjectType.ORDER,
              orderId: currentOffer.orderId,
              performedById: buyerId,
              activityType: ActivityType.OFFER_COUNTERED,
              description: "Counter Offer Sent by Buyer",
              metadata: {
                offerId: currentOffer.id,
                farmId: currentOffer.farmId,
                farmName: currentOffer.farm.name,
                counterPricePerUnit,
                counterTransportOffer,
                originalPricePerUnit: Number(currentOffer.pricePerUnit),
                productType: currentOffer.order.productType,
              },
            },
          }),
        ])

        // Update the offer status to OFFER_COUNTERED if it's currently OFFER_PENDING
        // This is atomic with the OfferResponse creation above
        if (currentOffer.status === OfferStatus.OFFER_PENDING) {
          await tx.offer.update({
            where: { id: offerId },
            data: { status: OfferStatus.OFFER_COUNTERED },
          })
        }

        return { offerResponseId: offerResponse.id }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  public async acceptOffer(options: {
    buyerId: string
    offerId: string
  }): Promise<void> {
    const { buyerId, offerId } = options

    // Get the offer with order and farm details
    const offer = await db.offer.findUnique({
      where: { id: offerId },
      include: {
        order: {
          select: {
            id: true,
            buyerId: true,
            status: true,
            quantity: true,
          },
        },
        farm: {
          select: {
            id: true,
          },
        },
      },
    })

    if (!offer) {
      throw new Error("Offer not found")
    }

    // Validate buyer owns the order
    if (offer.order.buyerId !== buyerId) {
      throw new Error("This offer does not belong to your order")
    }

    // Validate order is still pending
    if (offer.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error("Cannot accept offer. Order is no longer pending.")
    }

    // Validate offer is in a valid state for acceptance
    if (
      offer.status !== OfferStatus.OFFER_PENDING &&
      offer.status !== OfferStatus.OFFER_COUNTERED
    ) {
      throw new Error("Offer is not in a valid state for acceptance")
    }

    // Check if offer has expired
    if (offer.expiresAt <= new Date()) {
      throw new Error("Offer has expired")
    }

    // Parse order quantity
    const orderQuantity = parseOrderQuantity(offer.order.quantity)

    if (orderQuantity === 0) {
      throw new Error("Invalid order quantity")
    }

    // Get offer price
    const pricePerUnit = Number(offer.pricePerUnit)
    const totalAmount = Number(offer.totalAmount)

    if (!pricePerUnit || pricePerUnit <= 0) {
      throw new Error("Invalid offer price")
    }

    // Call safelyAcceptOffer to handle the acceptance atomically
    await orderRepository.safelyAcceptOffer({
      orderId: offer.orderId,
      offerId: offer.id,
      farmId: offer.farmId,
      pricePerUnit,
      totalAmount,
      performedById: buyerId,
      isCounterOffer: false, // Buyer accepting regular offer, not a counter offer
      orderQuantity,
    })
  }

  public async rejectOffer(options: {
    buyerId: string
    offerId: string
  }): Promise<void> {
    const { buyerId, offerId } = options

    // Get the offer with order details
    const offer = await db.offer.findUnique({
      where: { id: offerId },
      include: {
        order: {
          select: {
            id: true,
            buyerId: true,
            status: true,
          },
        },
      },
    })

    if (!offer) {
      throw new Error("Offer not found")
    }

    // Validate buyer owns the order
    if (offer.order.buyerId !== buyerId) {
      throw new Error("This offer does not belong to your order")
    }

    // Validate order is still pending
    if (offer.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error("Cannot reject offer. Order is no longer pending.")
    }

    // Validate offer is in a valid state for rejection
    if (
      offer.status !== OfferStatus.OFFER_PENDING &&
      offer.status !== OfferStatus.OFFER_COUNTERED
    ) {
      throw new Error("Offer is not in a valid state for rejection")
    }

    // Update offer status to rejected
    await db.offer.update({
      where: { id: offerId },
      data: { status: OfferStatus.OFFER_REJECTED },
    })
  }

  /**
   * Create transport assignment and start ride in a single atomic transaction
   * Buyer side only supports buyer transporting themselves (no third-party drivers, no codes)
   * This ensures atomicity - both operations succeed or both fail
   */
  public async createTransportAssignmentAndStartRide(options: {
    orderId: string
    buyerId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
  }): Promise<{ success: true; orderId: string }> {
    const { orderId, buyerId, driverName, driverPhone, vehicleNumber } = options

    // Find order and verify buyer owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        transportAssignment: true,
      },
    })

    if (!order) {
      throw new Error("Order not found")
    }

    // Verify buyer owns the order
    if (order.buyerId !== buyerId) {
      throw new Error(
        "You do not have permission to create transport assignment for this order"
      )
    }

    // Only allow for orders where buyer provides their own vehicle
    if (!order.hasOwnVehicle) {
      throw new Error(
        "Cannot create transport assignment. This order requires seller to provide transport."
      )
    }

    // Validate order status - must be ORDER_CONFIRMED
    if (order.status !== OrderStatus.ORDER_CONFIRMED) {
      throw new Error(
        "Cannot create transport assignment. Order must be confirmed."
      )
    }

    // Buyer side only supports buyer transporting themselves (no third-party drivers)
    // No driver code is generated for buyer side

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
              // No driver code for buyer side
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
              // No driver code for buyer side
              driverCode: null,
              codeGeneratedAt: null,
              codeExpiresAt: null,
              isCodeVerified: false,
              codeVerifiedAt: null,
              deviceFingerprint: null,
            },
          })
        }

        // Step 2: Check if BUYER_ON_WAY activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ON_WAY,
          },
        })

        if (existingActivity) {
          // Already started, return success
          return { success: true, orderId: order.id }
        }

        // Step 3: Update order status to BUYER_ON_WAY
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.BUYER_ON_WAY },
        })

        // Step 4: Create activity
        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ON_WAY,
            subjectType: ActivitySubjectType.ORDER,
            description: "Buyer started the ride to pick up the order",
            performedById: buyerId,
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

  public async markBuyerArrivedAtFarmForBuyer(
    orderId: string,
    userId: string
  ): Promise<{ success: true; orderId: string }> {
    // Find order and verify buyer owns it
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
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
      throw new Error("Order not found")
    }

    // Verify buyer owns the order
    if (order.buyerId !== userId) {
      throw new Error(
        "You do not have permission to mark this order as arrived"
      )
    }

    // Only allow for orders with own vehicle (buyer transporting themselves)
    if (!order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where buyer provides their own vehicle."
      )
    }

    // Validate order status - must be BUYER_ON_WAY
    // Buyer transporting themselves: status becomes BUYER_ON_WAY after startRide
    if (order.status !== OrderStatus.BUYER_ON_WAY) {
      throw new Error(
        "Cannot mark as arrived. Order status must be BUYER_ON_WAY. Please start the ride first."
      )
    }

    // Use transaction to ensure atomicity
    return await db.$transaction(
      async (tx) => {
        // Check if BUYER_ARRIVED activity already exists to prevent duplicates
        const existingActivity = await tx.activity.findFirst({
          where: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
          },
        })

        if (existingActivity) {
          // Already marked as arrived, return success
          return { success: true, orderId: order.id }
        }

        // Update order status to BUYER_ARRIVED
        await tx.order.update({
          where: { id: order.id },
          data: { status: OrderStatus.BUYER_ARRIVED },
        })

        // Create activity - buyer transporting themselves
        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: "Buyer reached at the farm",
            performedById: userId,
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

  public async createReview(options: {
    buyerId: string
    orderId: string
    rating: number
    comment: string | null
  }): Promise<{
    id: string
    orderId: string
    sellerId: string
    rating: number
    comment: string | null
    createdAt: Date
  }> {
    const { buyerId, orderId, rating, comment } = options

    // Verify order exists, belongs to buyer, is delivered, and get seller info
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        buyerId: buyerId, // Ensure order belongs to this buyer
        status: OrderStatus.ORDER_DELIVERED, // Only delivered orders can be reviewed
      },
      include: {
        farm: {
          select: {
            ownerId: true, // Get seller ID from farm owner (may be null if farm deleted)
          },
        },
        reviews: {
          where: {
            buyerId: buyerId, // Check if buyer already reviewed this order
          },
          select: {
            id: true,
          },
        },
      },
    })

    // Validate order exists
    if (!order) {
      throw new Error(
        "Order not found, not delivered, or you don't have permission to review this order"
      )
    }

    // Validate review doesn't already exist (unique constraint also prevents this, but check early for better error)
    if (order.reviews.length > 0) {
      throw new Error("You have already reviewed this order")
    }

    // Get sellerId from farm relation if available, otherwise from payment
    // Get sellerId from denormalized field on order (available even if farm is deleted)
    const sellerId = order.sellerId

    // Validate order has a seller assigned
    if (!sellerId) {
      throw new Error("Order does not have a seller assigned")
    }

    // Create the review
    const review = await db.review.create({
      data: {
        orderId,
        sellerId,
        buyerId,
        rating,
        comment,
      },
    })

    return {
      id: review.id,
      orderId: review.orderId,
      sellerId: review.sellerId,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    }
  }

  // Transport-specific functionality moved to transport repository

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
}

export const buyerRepository = new BuyerRepository()
