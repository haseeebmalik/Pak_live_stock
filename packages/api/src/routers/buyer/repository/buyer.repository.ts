/* eslint-disable @typescript-eslint/no-unused-vars -- Stub methods: parameters must match interface contract but are unused until implementation */
/*eslint-disable max-lines */
import {
  type $Enums,
  ActivitySubjectType,
  ActivityType,
  BidStatus,
  db,
  OrderStatus,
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
        //
        // EXCLUDED from availableToWithdraw:
        // - CANCELLED earnings (refunded/revoked - never available)
        // - PROCESSED earnings (already processed for withdrawal)
        // - Earnings with withdrawalId set (in any withdrawal: PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED)
        //
        // NOTE: If a withdrawal fails or is cancelled, the system should set withdrawalId back to null
        // for those earnings to make them available again. This query correctly handles that.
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
    // Note: This includes earnings regardless of withdrawal state (withdrawalId can be set or null)
    // CANCELLED earnings are NEVER included in totalEarned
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
        // Include bids for counting active bids
        bids: {
          where: {
            status: {
              in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED],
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
      activeBidsCount: order.bids.length,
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
        // Include farm and seller information (when order is confirmed)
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
                sellerLevel: true,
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
        // Include bids for counting active bids
        bids: {
          where: {
            status: {
              in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED],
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

    // Count active bids
    const activeBidsCount = order.bids.length

    // Determine seller info (only when order is confirmed or later)
    let sellerInfo: OrderDetailData["sellerInfo"] = undefined
    if (
      order.farm &&
      (order.status === OrderStatus.ORDER_CONFIRMED ||
        order.status === OrderStatus.ORDER_DISPATCHED ||
        order.status === OrderStatus.ORDER_ARRIVED ||
        order.status === OrderStatus.ORDER_DELIVERED ||
        order.status === OrderStatus.BUYER_ON_WAY ||
        order.status === OrderStatus.BUYER_ARRIVED)
    ) {
      const sellerId = order.farm.owner.id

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

      sellerInfo = {
        id: sellerId,
        name: order.farm.owner.name || "Unknown",
        level: order.farm.owner.sellerLevel || "BASIC",
        farmName: order.farm.name || "Unknown Farm",
        farmLocation: order.farm.location || "",
        phone: order.farm.owner.phone || "",
        sellerProvince: order.farm.province || undefined,
        sellerDistrict: order.farm.district || undefined,
        sellerTehsil: order.farm.tehsil || undefined,
        sellerLocation: order.farm.location || undefined,
        sellerRating: ratingResult._avg.rating
          ? Number(ratingResult._avg.rating)
          : null,
        sellerReviewCount: reviewCount,
        joinedDate: order.farm.owner.createdAt,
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
      } else if (
        order.cancellation.cancelledByID &&
        order.farm?.ownerId &&
        order.cancellation.cancelledByID === order.farm.ownerId
      ) {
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
      farmId: order.farmId || "",
      productType: order.productType,
      productSubType: order.productSubType || "",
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

      // Bid information
      activeBidsCount,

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

    // Get all bids for buyer's orders to check bid validity
    const allBidsForBuyerOrders = await db.bid.findMany({
      where: {
        orderId: { in: orderIds },
      },
      select: {
        id: true,
        orderId: true,
        status: true,
        expiresAt: true,
        farmId: true,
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

    // Create a map of orderId -> valid bids for that order
    const orderBidMap = new Map<
      string,
      Array<{
        bidId: string
        status: BidStatus
        expiresAt: Date
        farmId: string
      }>
    >()

    for (const bid of allBidsForBuyerOrders) {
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
        farmId: bid.farmId,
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

    // Get all rejected counter offers for buyer's orders (to exclude them from activities)
    const rejectedCounterOffers = await db.bidResponse.findMany({
      where: {
        action: "COUNTER",
        counterOfferRejected: true,
        bid: {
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
            farmId: true, // Need farmId to check if bid was accepted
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
      if (activity.activityType === ActivityType.BID_SUBMITTED) {
        // CRITICAL FILTERING RULE: Exclude bid activities if order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // CRITICAL FILTERING RULE: Exclude bid received activities if order is confirmed and beyond
        // Once order is confirmed (has farmId), showing new bid submissions would be confusing
        // because the order is already accepted and new bids are not relevant
        if (order.farmId) {
          continue // Exclude if order is confirmed (has farmId means bid was accepted)
        }

        // Only show BID_SUBMITTED if:
        // 1. Seller submitted bid (performedById is seller, not buyer)
        // 2. Buyer doesn't need to see their own bid submissions
        if (activity.performedById === userId) {
          continue // Exclude if buyer performed the action (buyer's own bid submission)
        }

        // Verify the bid is still valid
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
        const metadata = activity.metadata as { bidId?: string } | null
        if (metadata?.bidId && rejectedCounterOfferBidIds.has(metadata.bidId)) {
          continue
        }

        filteredActivities.push(activity)
      } else if (activity.activityType === ActivityType.BID_ACCEPTED) {
        // CRITICAL FILTERING RULE: Exclude bid activities if order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // Only show BID_ACCEPTED if:
        // 1. Seller accepted buyer's counter (performedById is seller, not buyer)
        // 2. Buyer doesn't need to see when they accept seller's bid (that's their own action)
        const metadata = activity.metadata as {
          farmId?: string
          isCounterOffer?: boolean
          bidId?: string
        } | null

        // Only show if seller accepted buyer's counter offer
        // If isCounterOffer is true and performedById is seller, it means seller accepted buyer's counter
        if (metadata?.isCounterOffer !== true) {
          continue // Only show counter offer acceptances, not regular bid acceptances
        }

        // Additional safeguard: Verify performedById is NOT the buyer
        // When buyer accepts seller's bid, performedById = buyerId (exclude this)
        // When seller accepts buyer's counter, performedById = sellerId (include this)
        if (activity.performedById === userId) {
          continue // Exclude if buyer performed the action (buyer accepting seller's bid)
        }

        // Verify performedById is NOT the order's buyerId
        if (order.buyerId && activity.performedById === order.buyerId) {
          continue // Exclude if performedById is the buyer
        }

        // CRITICAL FILTERING RULE: Verify the bid is still valid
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
        if (metadata.bidId && rejectedCounterOfferBidIds.has(metadata.bidId)) {
          continue
        }

        filteredActivities.push(activity)
      } else if (
        activity.activityType === ActivityType.ORDER_DISPATCHED ||
        activity.activityType === ActivityType.ORDER_ARRIVED ||
        activity.activityType === ActivityType.ORDER_DELIVERED
      ) {
        // For ORDER_DISPATCHED, ORDER_ARRIVED and ORDER_DELIVERED, only show if:
        // 1. Order has valid bids (buyer was involved)
        // 2. Order has a farmId (meaning a bid was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderBidMap.has(orderId)) {
          // Check if order has a farmId (bid was accepted)
          if (order.farmId) {
            filteredActivities.push(activity)
          }
        }
      } else if (
        activity.activityType === ActivityType.BUYER_ON_WAY ||
        activity.activityType === ActivityType.BUYER_ARRIVED
      ) {
        // For BUYER_ON_WAY and BUYER_ARRIVED, only show if:
        // 1. Order has valid bids (buyer was involved)
        // 2. Order has a farmId (meaning a bid was accepted and order is confirmed)
        // Note: We don't filter by expiration since these activities only happen after order is accepted
        if (orderBidMap.has(orderId)) {
          // Check if order has a farmId (bid was accepted)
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
    bids: unknown[]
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
      return { order: null, bids: [] }
    }

    // Fetch all bids for this order with farm and seller information
    const bids = await db.bid.findMany({
      where: {
        orderId,
        // Only show pending or countered bids that haven't expired
        status: {
          in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED],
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
                sellerLevel: true,
              },
            },
          },
        },
        bidResponses: {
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

    // Process bids with seller ratings and counter offer info
    const processedBids = await Promise.all(
      bids.map(async (bid) => {
        const sellerId = bid.farm.owner.id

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

        const latestCounterOffer = bid.bidResponses[0]

        return {
          id: bid.id,
          orderId: bid.orderId,
          farmId: bid.farmId,
          farmName: bid.farm.name,
          farmLocation: bid.farm.location,
          farmProvince: bid.farm.province,
          farmDistrict: bid.farm.district,
          farmTehsil: bid.farm.tehsil,
          farmRating: 0, // Farm rating not available in schema
          pricePerUnit: Number(bid.pricePerUnit),
          totalAmount: Number(bid.totalAmount),
          offersTransport: bid.offersTransport,
          status: bid.status,
          bidAttemptNumber: bid.bidAttemptNumber,
          createdAt: bid.createdAt.toISOString(),
          expiresAt: bid.expiresAt.toISOString(),
          sellerName: bid.farm.owner.name || "Unknown",
          sellerLevel: bid.farm.owner.sellerLevel || "BASIC",
          sellerRating: ratingResult._avg.rating
            ? Number(ratingResult._avg.rating)
            : null,
          sellerReviewCount: reviewCount,
          hasCounterOffer: !!latestCounterOffer,
          counterPricePerUnit: latestCounterOffer.counterPricePerUnit
            ? Number(latestCounterOffer.counterPricePerUnit)
            : undefined,
          counterTransportOffer: latestCounterOffer.counterTransportOffer,
          counterOfferCreatedAt: latestCounterOffer.createdAt.toISOString(),
          counterOfferAccepted: latestCounterOffer.counterOfferAccepted,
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
      bids: processedBids,
    }
  }

  public async createCounterOffer(options: {
    buyerId: string
    bidId: string
    counterPricePerUnit: number
    counterTransportOffer: boolean
  }): Promise<{ bidResponseId: string }> {
    const { buyerId, bidId, counterPricePerUnit, counterTransportOffer } =
      options

    // Pre-validation outside transaction for better performance and early error detection
    const bid = await db.bid.findUnique({
      where: { id: bidId },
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

    if (!bid) {
      throw new Error("Bid not found")
    }

    // Verify the order belongs to this buyer
    if (bid.order.buyerId !== buyerId) {
      throw new Error("You can only send counter offers for your own orders")
    }

    // Verify the order is still pending
    if (bid.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error("Cannot send counter offer. Order is no longer pending.")
    }

    // Verify the bid is still pending or countered (not expired, accepted, or rejected)
    const now = new Date()
    if (
      bid.status !== BidStatus.BID_PENDING &&
      bid.status !== BidStatus.BID_COUNTERED
    ) {
      throw new Error("Bid is not in a valid state for counter offer")
    }

    if (bid.expiresAt <= now) {
      throw new Error("Bid has expired")
    }

    // Use transaction to ensure atomicity of duplicate check, BidResponse creation, bid status update, and activity creation
    return await db.$transaction(
      async (tx) => {
        // Re-check bid status and fetch related data inside transaction to handle race conditions
        const currentBid = await tx.bid.findUnique({
          where: { id: bidId },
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

        if (!currentBid) {
          throw new Error("Bid not found")
        }

        // Re-validate bid status inside transaction (may have changed since initial check)
        if (
          currentBid.status !== BidStatus.BID_PENDING &&
          currentBid.status !== BidStatus.BID_COUNTERED
        ) {
          throw new Error("Bid is not in a valid state for counter offer")
        }

        if (currentBid.expiresAt <= now) {
          throw new Error("Bid has expired")
        }

        // Check if there's already an active counter offer from this buyer for this bid
        // This check inside transaction prevents race conditions
        const existingCounterOffer = await tx.bidResponse.findFirst({
          where: {
            bidId,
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
            "You already have an active counter offer for this bid. Please wait for the seller's response."
          )
        }

        // Create the counter offer (BidResponse) and activity in parallel
        const [bidResponse] = await Promise.all([
          // Create the counter offer (BidResponse)
          tx.bidResponse.create({
            data: {
              bidId,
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
              orderId: currentBid.orderId,
              performedById: buyerId,
              activityType: ActivityType.BID_COUNTERED,
              description: "Counter Offer Sent by Buyer",
              metadata: {
                bidId: currentBid.id,
                farmId: currentBid.farmId,
                farmName: currentBid.farm.name,
                counterPricePerUnit,
                counterTransportOffer,
                originalPricePerUnit: Number(currentBid.pricePerUnit),
                productType: currentBid.order.productType,
              },
            },
          }),
        ])

        // Update the bid status to BID_COUNTERED if it's currently BID_PENDING
        // This is atomic with the BidResponse creation above
        if (currentBid.status === BidStatus.BID_PENDING) {
          await tx.bid.update({
            where: { id: bidId },
            data: { status: BidStatus.BID_COUNTERED },
          })
        }

        return { bidResponseId: bidResponse.id }
      },
      {
        maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
        timeout: 30000, // Maximum time the transaction can run (30 seconds)
      }
    )
  }

  public async acceptBid(options: {
    buyerId: string
    bidId: string
  }): Promise<void> {
    const { buyerId, bidId } = options

    // Get the bid with order and farm details
    const bid = await db.bid.findUnique({
      where: { id: bidId },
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

    if (!bid) {
      throw new Error("Bid not found")
    }

    // Validate buyer owns the order
    if (bid.order.buyerId !== buyerId) {
      throw new Error("This bid does not belong to your order")
    }

    // Validate order is still pending
    if (bid.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error("Cannot accept offer. Order is no longer pending.")
    }

    // Validate bid is in a valid state for acceptance
    if (
      bid.status !== BidStatus.BID_PENDING &&
      bid.status !== BidStatus.BID_COUNTERED
    ) {
      throw new Error("Bid is not in a valid state for acceptance")
    }

    // Check if bid has expired
    if (bid.expiresAt <= new Date()) {
      throw new Error("Bid has expired")
    }

    // Parse order quantity
    const orderQuantity = parseOrderQuantity(bid.order.quantity)

    if (orderQuantity === 0) {
      throw new Error("Invalid order quantity")
    }

    // Get bid price
    const pricePerUnit = Number(bid.pricePerUnit)
    const totalAmount = Number(bid.totalAmount)

    if (!pricePerUnit || pricePerUnit <= 0) {
      throw new Error("Invalid bid price")
    }

    // Call safelyAcceptBid to handle the acceptance atomically
    await orderRepository.safelyAcceptBid({
      orderId: bid.orderId,
      bidId: bid.id,
      farmId: bid.farmId,
      pricePerUnit,
      totalAmount,
      performedById: buyerId,
      isCounterOffer: false, // Buyer accepting regular bid, not a counter offer
      orderQuantity,
    })
  }

  public async rejectBid(options: {
    buyerId: string
    bidId: string
  }): Promise<void> {
    const { buyerId, bidId } = options

    // Get the bid with order details
    const bid = await db.bid.findUnique({
      where: { id: bidId },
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

    if (!bid) {
      throw new Error("Bid not found")
    }

    // Validate buyer owns the order
    if (bid.order.buyerId !== buyerId) {
      throw new Error("This bid does not belong to your order")
    }

    // Validate order is still pending
    if (bid.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error("Cannot reject offer. Order is no longer pending.")
    }

    // Validate bid is in a valid state for rejection
    if (
      bid.status !== BidStatus.BID_PENDING &&
      bid.status !== BidStatus.BID_COUNTERED
    ) {
      throw new Error("Bid is not in a valid state for rejection")
    }

    // Update bid status to rejected
    await db.bid.update({
      where: { id: bidId },
      data: { status: BidStatus.BID_REJECTED },
    })
  }

  public createTransportAssignment(_options: {
    orderId: string
    buyerId: string
    driverName: string
    driverPhone: string
    vehicleNumber: string
  }): Promise<{
    driverCode: string
    codeGeneratedAt: Date
    codeExpiresAt: Date
  }> {
    return Promise.reject(
      new Error("Method not implemented: createTransportAssignment")
    )
  }

  public regenerateTransportCode(_options: {
    orderId: string
    buyerId: string
  }): Promise<{
    driverCode: string
    codeGeneratedAt: Date
    codeExpiresAt: Date
  }> {
    return Promise.reject(
      new Error("Method not implemented: regenerateTransportCode")
    )
  }

  public startRide(_options: {
    orderId: string
    buyerId: string
  }): Promise<unknown> {
    return Promise.reject(new Error("Method not implemented: startRide"))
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
            description: "Buyer has reached at the farm",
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

  public createReview(_options: {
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
    return Promise.reject(new Error("Method not implemented: createReview"))
  }

  // Transport-specific functionality moved to transport repository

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
}

export const buyerRepository = new BuyerRepository()
