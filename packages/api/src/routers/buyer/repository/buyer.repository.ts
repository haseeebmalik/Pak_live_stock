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
} from "@package/db"

import type {
  BuyerAnalyticsData,
  GetActivitiesData,
  OrderDetailData,
  RecentOrderData,
} from "./buyer.repository.types"

class BuyerRepository {
  public async getBuyerAnalytics(userId: string): Promise<BuyerAnalyticsData> {
    // Get user information
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        createdAt: true,
        name: true,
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

    return {
      userId,
      createdAt: user.createdAt,
      totalOrdersCompleted,
      completedContracts: 0, // Contract-related logic commented out
      buyerName: user.name,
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

  public getNegotiationData(_options: {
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
    } | null
    bids: unknown[]
  }> {
    return Promise.reject(
      new Error("Method not implemented: getNegotiationData")
    )
  }

  public createCounterOffer(_options: {
    buyerId: string
    bidId: string
    counterPricePerUnit: number
    counterTransportOffer: boolean
  }): Promise<{ bidResponseId: string }> {
    return Promise.reject(
      new Error("Method not implemented: createCounterOffer")
    )
  }

  public acceptBid(_options: {
    buyerId: string
    bidId: string
  }): Promise<void> {
    return Promise.reject(new Error("Method not implemented: acceptBid"))
  }

  public rejectBid(_options: {
    buyerId: string
    bidId: string
  }): Promise<void> {
    return Promise.reject(new Error("Method not implemented: rejectBid"))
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

  public async verifyTransportCode(
    code: string,
    deviceFingerprint: string
  ): Promise<
    | {
        orderId: string
        status: string
        hasOwnVehicle: boolean
        farmInfo: {
          name: string
          location: string
          province: string
          district: string
          tehsil: string
          ownerName: string
          ownerPhone: string
          ownerCountryCode: string
        } | null
        buyerPhone: string
        buyerCountryCode: string
        productType: string
        productSubType: string | null
        weightRangeInKgPerUnit: string | null
        quantity: string
        deliveryLocation: string | null
        deliveryProvince: string
        deliveryDistrict: string
        deliveryTehsil: string
      }
    | {
        status: "ORDER_DELIVERED"
        hasOwnVehicle: boolean
      }
  > {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    // Find transport assignment by code
    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: {
          include: {
            farm: {
              include: {
                owner: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                    countryCode: true,
                  },
                },
              },
            },
            buyer: {
              select: {
                phone: true,
                countryCode: true,
              },
            },
          },
        },
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    const order = transportAssignment.order

    // If order is delivered, return minimal response
    if (order.status === OrderStatus.ORDER_DELIVERED) {
      return {
        status: "ORDER_DELIVERED",
        hasOwnVehicle: order.hasOwnVehicle,
      }
    }

    // Check if code is already verified
    if (transportAssignment.isCodeVerified) {
      // Verify device fingerprint matches
      if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
        throw new Error(
          "Code has already been verified on a different device. Please use the same device where the code was originally verified."
        )
      }
      // Return order details without re-verification
    } else {
      // Initial verification - use transaction to ensure atomicity
      // Check if code is expired
      if (
        transportAssignment.codeExpiresAt &&
        transportAssignment.codeExpiresAt < new Date()
      ) {
        throw new Error("Code has expired")
      }

      // Use transaction to ensure atomicity of verification and status updates
      await db.$transaction(
        async (tx) => {
          // Update transport assignment with verification
          await tx.transportAssignment.update({
            where: { id: transportAssignment.id },
            data: {
              isCodeVerified: true,
              codeVerifiedAt: new Date(),
              deviceFingerprint,
            },
          })

          // If order is ORDER_CONFIRMED and hasOwnVehicle, update to BUYER_ON_WAY
          if (
            order.status === OrderStatus.ORDER_CONFIRMED &&
            order.hasOwnVehicle
          ) {
            // Check if BUYER_ON_WAY activity already exists to prevent duplicates
            const existingActivity = await tx.activity.findFirst({
              where: {
                orderId: order.id,
                activityType: ActivityType.BUYER_ON_WAY,
              },
            })

            if (!existingActivity) {
              // Update order status
              await tx.order.update({
                where: { id: order.id },
                data: { status: OrderStatus.BUYER_ON_WAY },
              })

              // Create activity
              await tx.activity.create({
                data: {
                  orderId: order.id,
                  activityType: ActivityType.BUYER_ON_WAY,
                  subjectType: ActivitySubjectType.ORDER,
                  description: "Buyer is on the way to pick up the order",
                  performedById: order.buyerId,
                },
              })
            }
          }
        },
        {
          maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
          timeout: 30000, // Maximum time the transaction can run (30 seconds)
        }
      )

      // Refresh order data after transaction to get updated status
      const updatedOrder = await db.order.findUnique({
        where: { id: order.id },
        select: { status: true },
      })
      if (updatedOrder) {
        order.status = updatedOrder.status
      }
    }

    // Return order details
    return {
      orderId: order.id,
      status: order.status as string,
      hasOwnVehicle: order.hasOwnVehicle,
      farmInfo: order.farm
        ? {
            name: order.farm.name,
            location: order.farm.location || "",
            province: order.farm.province,
            district: order.farm.district,
            tehsil: order.farm.tehsil,
            ownerName: order.farm.owner.name || "",
            ownerPhone: order.farm.owner.phone || "",
            ownerCountryCode: order.farm.owner.countryCode || "+92",
          }
        : null,
      buyerPhone: order.buyer.phone || "",
      buyerCountryCode: order.buyer.countryCode || "+92",
      productType: order.productType,
      productSubType: order.productSubType,
      weightRangeInKgPerUnit: order.weightRangeInKgPerUnit,
      quantity: order.quantity,
      deliveryLocation: order.deliveryLocation,
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
    }
  }

  public async markBuyerArrivedAtFarm(
    code: string,
    deviceFingerprint: string
  ): Promise<{ success: true; orderId: string }> {
    if (!deviceFingerprint) {
      throw new Error("Device fingerprint is required")
    }

    // Find transport assignment by code
    const transportAssignment = await db.transportAssignment.findUnique({
      where: { driverCode: code },
      include: {
        order: true,
      },
    })

    if (!transportAssignment) {
      throw new Error("Invalid code")
    }

    // Verify code has been verified
    if (!transportAssignment.isCodeVerified) {
      throw new Error("Code has not been verified yet")
    }

    // Verify device fingerprint matches
    if (transportAssignment.deviceFingerprint !== deviceFingerprint) {
      throw new Error(
        "Code was verified on a different device. Please use the same device where the code was originally verified."
      )
    }

    const order = transportAssignment.order

    // Only allow marking as arrived for orders with own vehicle
    // This method is ONLY for third party drivers (uses code verification)
    // For buyer transporting themselves, use markBuyerArrivedAtFarmForBuyer (no code)
    if (!order.hasOwnVehicle) {
      throw new Error(
        "Cannot mark as arrived. This feature is only available for orders where buyer provides their own vehicle."
      )
    }

    // Validate order status - must be BUYER_ON_WAY
    // Third party driver: status becomes BUYER_ON_WAY after code verification (if order was ORDER_CONFIRMED)
    if (order.status !== OrderStatus.BUYER_ON_WAY) {
      throw new Error(
        "Cannot mark as arrived. Order status must be BUYER_ON_WAY. The code must be verified first."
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

        // This is a third party driver (code-based verification means it's not the buyer themselves)
        // Create activity with driver name if available
        const driverName = transportAssignment.driverName
        const activityDescription = driverName
          ? `Driver (${driverName}) has arrived at the farm`
          : "Driver has arrived at the farm"

        await tx.activity.create({
          data: {
            orderId: order.id,
            activityType: ActivityType.BUYER_ARRIVED,
            subjectType: ActivitySubjectType.ORDER,
            description: activityDescription,
            performedById: order.buyerId,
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
}

export const buyerRepository = new BuyerRepository()
