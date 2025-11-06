/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import {
  ActivitySubjectType,
  ActivityType,
  BidStatus,
  db,
  OrderStatus,
  type Prisma,
} from "@package/db"
import { getUnitFor } from "@package/utils"

import type {
  PlaceBidData,
  PlaceBidResponse,
  SellerBidData,
  SellerOrderDetailForNegotiationData,
  WithdrawBidData,
  WithdrawBidResponse,
} from "./seller.repository.types"

export class SellerRepository {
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

  public async getLifetimeEarningsForSeller(sellerId: string): Promise<number> {
    // Sum seller earnings = payment amount - commission for completed payments
    const result = await db.payment.aggregate({
      _sum: { amount: true, commission: true },
      where: {
        status: "COMPLETED",
        order: {
          status: OrderStatus.ORDER_DELIVERED,
          farm: { ownerId: sellerId },
        },
      },
    })

    const totalAmount = Number(result._sum.amount || 0)
    const totalCommission = Number(result._sum.commission || 0)
    return Math.max(0, totalAmount - totalCommission)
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
   * Get order detail for seller negotiation/bid placement
   * Sellers can view any pending order that hasn't been confirmed yet
   * This returns the data needed for the negotiation panel
   */
  public async getOrderDetailForNegotiation(
    orderId: string,
    sellerId: string
  ): Promise<SellerOrderDetailForNegotiationData | null> {
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        // Only allow viewing pending orders or orders where seller has a bid
        status: {
          in: [
            OrderStatus.ORDER_PENDING,
            OrderStatus.ORDER_SCHEDULED, // For recurring orders
          ],
        },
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
    }
  }

  /**
   * Place a bid on an order
   * Validates order status, farm ownership, bid attempts, and creates bid with activity
   */
  public async placeBid(data: PlaceBidData): Promise<PlaceBidResponse> {
    const MAX_BID_ATTEMPTS_ON_AN_ORDER = Number(
      process.env.MAX_BID_ATTEMPTS_ON_AN_ORDER
    )
    // Validate BID_EXPIRY_HOURS with default fallback to 10 hours if missing or invalid
    const BID_EXPIRY_HOURS_RAW = Number(process.env.BID_EXPIRY_HOURS)
    const BID_EXPIRY_HOURS =
      isNaN(BID_EXPIRY_HOURS_RAW) || BID_EXPIRY_HOURS_RAW <= 0
        ? 10
        : BID_EXPIRY_HOURS_RAW

    // Use transaction to ensure data consistency
    return db.$transaction(async (tx) => {
      // 1. Verify order exists and is in valid state for bidding
      const order = await tx.order.findUnique({
        where: { id: data.orderId },
        select: {
          id: true,
          status: true,
          expiresAt: true,
          buyerId: true,
          quantity: true,
          productType: true,
        },
      })

      if (!order) {
        throw new Error("Order not found")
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

      // 2. Verify farm exists and belongs to seller
      const farm = await tx.farm.findUnique({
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
      })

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

      // 2.5. Parse order quantity and validate farm capacity
      let orderQuantityValue = 0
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
            orderQuantityValue = Number(quantityData.value) || 0
            isJson = true
          }
        } catch {
          // Not JSON, continue to parse as string
        }

        // If not JSON, parse as plain string (e.g., "100", "100 kg", "1,200 liters")
        if (!isJson && qtyStr) {
          // Try to extract number from string
          // Pattern: number (with optional commas and decimals) followed by optional unit text
          const numberMatch = qtyStr.match(/^(\d+(?:[\d,]*\.?\d+)?)/)
          if (numberMatch && numberMatch[1]) {
            // Extract the numeric value only
            orderQuantityValue =
              parseFloat(numberMatch[1].replace(/,/g, "")) || 0
          } else {
            // Fallback: try parsing entire string as number
            const numValue = parseFloat(qtyStr.replace(/,/g, ""))
            if (!isNaN(numValue)) {
              orderQuantityValue = numValue
            }
          }
        }
      }

      // Validate farm capacity based on capacity mode
      if (farm.capacityMode === "ONE_TIME") {
        // For CHICKEN farms: check availableSellingCapacity
        const availableCapacity = Number(farm.availableSellingCapacity) || 0
        if (availableCapacity < orderQuantityValue) {
          throw new Error(
            `Insufficient capacity. Order requires ${orderQuantityValue.toLocaleString()} ${farm.capacityUnit}, but farm has ${availableCapacity.toLocaleString()} ${farm.capacityUnit}. Please increase your farm's selling capacity.`
          )
        }
      } else {
        // farm.capacityMode is "PER_DAY" (TypeScript exhaustively checks enum)
        // For EGG/MILK farms: check availableDailyCapacity
        const availableCapacity = Number(farm.availableDailyCapacity) || 0
        if (availableCapacity < orderQuantityValue) {
          throw new Error(
            `Insufficient capacity. Order requires ${orderQuantityValue.toLocaleString()} ${farm.capacityUnit}, but farm has ${availableCapacity.toLocaleString()} ${farm.capacityUnit}. Please increase your farm's daily available capacity.`
          )
        }
      }

      // 3. Check if there's already an accepted bid from this farm for this order
      // Once a bid is accepted, seller cannot place new bids
      const acceptedBid = await tx.bid.findFirst({
        where: {
          orderId: data.orderId,
          farmId: data.farmId,
          status: BidStatus.BID_ACCEPTED,
        },
      })

      if (acceptedBid) {
        throw new Error(
          "You already have an accepted bid on this order. Cannot place new bids once a bid is accepted."
        )
      }

      // 4. Check all existing bids to calculate next bid attempt number
      // This includes all bids regardless of status (pending, rejected, expired, etc.)
      const allBids = await tx.bid.findMany({
        where: {
          orderId: data.orderId,
          farmId: data.farmId,
        },
        orderBy: {
          bidAttemptNumber: "desc",
        },
        take: 1,
      })

      // Calculate next bid attempt number
      const nextBidAttemptNumber =
        allBids.length > 0 && allBids[0] ? allBids[0].bidAttemptNumber + 1 : 1

      // Check if max bid attempts reached
      if (nextBidAttemptNumber > MAX_BID_ATTEMPTS_ON_AN_ORDER) {
        throw new Error(
          `Maximum bid attempts (${MAX_BID_ATTEMPTS_ON_AN_ORDER}) reached for this order.`
        )
      }

      // Note: Sellers can now place all allowed bids (MAX_BID_ATTEMPTS_ON_AN_ORDER)
      // even if they're all pending at the same time

      // 5. Calculate bid expiry
      const expiresAt = new Date(Date.now() + BID_EXPIRY_HOURS * 60 * 60 * 1000)

      // 6. Create the bid
      const bid = await tx.bid.create({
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
      })

      // 7. Create activity record for BID_SUBMITTED
      await tx.activity.create({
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
      })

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
    })
  }

  /**
   * Withdraw a seller bid (allowed when bid is pending or countered and not expired)
   */
  public async withdrawBid(
    data: WithdrawBidData
  ): Promise<WithdrawBidResponse> {
    return db.$transaction(async (tx) => {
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
    })
  }
}

export const sellerRepository = new SellerRepository()
