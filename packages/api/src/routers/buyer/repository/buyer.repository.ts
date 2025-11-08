/* eslint-disable no-nested-ternary */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable max-lines */
import {
  type $Enums,
  ActivityType,
  BidStatus,
  ContractStatus,
  db,
  OrderStatus,
  type Prisma,
} from "@package/db"

import type {
  BuyerAnalyticsData,
  GetActivitiesData,
  GetAllOrdersData,
  OrderDetailData,
  OrderTimelineData,
  RecentOrderData,
} from "./buyer.repository.types"

import { orderRepository } from "../../order/repository/order.repository"

export class BuyerRepository {
  /**
   * Get user creation date by user ID
   */
  public async getUserCreatedAt(userId: string): Promise<Date> {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { createdAt: true },
    })

    if (!user) {
      throw new Error("User not found")
    }

    return user.createdAt
  }

  /**
   * Count completed orders for a buyer
   * Orders are considered completed when status is ORDER_DELIVERED
   */
  public async getCompletedOrdersCount(buyerId: string): Promise<number> {
    return db.order.count({
      where: {
        buyerId,
        status: OrderStatus.ORDER_DELIVERED,
      },
    })
  }

  /**
   * Get all contracts for a buyer that could potentially be completed
   * This includes contracts with status ENDED, CONFIRMED, or ACTIVE
   */
  public async getContractsForCompletionCheck(buyerId: string) {
    return db.contract.findMany({
      where: {
        buyerId,
        OR: [
          { status: ContractStatus.CONTRACT_ENDED },
          {
            status: {
              in: [
                ContractStatus.CONTRACT_CONFIRMED,
                ContractStatus.CONTRACT_ACTIVE,
              ],
            },
          },
        ],
      },
      select: {
        id: true,
        status: true,
        endDate: true,
        extensionEndDate: true,
      },
    })
  }

  /**
   * Get buyer analytics data
   * This method combines all the necessary data for buyer analytics
   */
  public async getBuyerAnalytics(buyerId: string): Promise<BuyerAnalyticsData> {
    // Get user creation date
    const createdAt = await this.getUserCreatedAt(buyerId)

    // Count completed orders
    const totalOrdersCompleted = await this.getCompletedOrdersCount(buyerId)

    // Get contracts and determine completed count
    const contracts = await this.getContractsForCompletionCheck(buyerId)

    // Filter contracts that are actually completed
    const now = new Date()
    const completedContracts = contracts.filter((contract) => {
      // If status is already ENDED, it's completed
      if (contract.status === ContractStatus.CONTRACT_ENDED) {
        return true
      }

      // For CONFIRMED or ACTIVE contracts, check if current date > max(endDate, extensionEndDate)
      const endDate = contract.endDate
      const extensionEndDate = contract.extensionEndDate

      // Use the later of the two dates
      const finalEndDate =
        extensionEndDate && extensionEndDate > endDate
          ? extensionEndDate
          : endDate

      // Contract is completed if current date is past the final end date
      return now > finalEndDate
    }).length

    return {
      userId: buyerId,
      createdAt,
      totalOrdersCompleted,
      completedContracts,
    }
  }

  /**
   * Get recent orders for a buyer
   * Returns orders with essential data only for the recent orders component
   * Excludes expired orders and expired bids
   */
  public async getRecentOrders(buyerId: string): Promise<RecentOrderData[]> {
    const now = new Date()
    // Fetch up to 20 most recent (based on createdAt) after filtering
    const orders = await db.order.findMany({
      where: {
        buyerId,
        isRecurringOrder: false,
        NOT: {
          OR: [
            { status: OrderStatus.ORDER_EXPIRED },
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
        productType: true,
        quantity: true,
        totalAmount: true,
        status: true,
        deliveryLocation: true,
        deliveryProvince: true,
        deliveryDistrict: true,
        deliveryTehsil: true,
        deliveryDate: true,
        deliveryTimeSlotStart: true,
        deliveryTimeSlotEnd: true,
        hasOwnVehicle: true,
        expiresAt: true,
        isRecurringOrder: true,
        autoConfirmAt: true,
        updatedAt: true,
        activities: {
          orderBy: { createdAt: "desc" },
          select: { createdAt: true },
          take: 1,
        },
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
          },
        },
        bids: {
          where: {
            status: { in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED] },
            expiresAt: { gt: now },
          },
          select: { id: true, status: true, expiresAt: true },
        },
        cancellation: { select: { reasonCategory: true, cancelledByID: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    })
    // Sort by most recent activity (or updatedAt if none)
    orders.sort((a, b) => {
      const aDate = a.activities[0]?.createdAt ?? a.updatedAt
      const bDate = b.activities[0]?.createdAt ?? b.updatedAt
      return bDate.getTime() - aDate.getTime()
    })
    const topRecent = orders.slice(0, 6)
    // Map as before
    return topRecent.map((order) => {
      let cancelledBy: "BUYER" | "SELLER" | "SYSTEM" | undefined = undefined
      if (order.cancellation?.cancelledByID === buyerId) {
        cancelledBy = "BUYER"
      } else if (order.cancellation?.cancelledByID) {
        cancelledBy = "SELLER"
      } // SYSTEM skipped, keep undefined unless business logic wants to treat others as system
      return {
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
        driverName: order.transportAssignment?.driverName || undefined,
        driverPhone: order.transportAssignment?.driverPhone || undefined,
        vehicleNumber: order.transportAssignment?.vehicleNumber || undefined,
        cancellationReason: order.cancellation?.reasonCategory || undefined,
        cancelledBy,
        activeBidsCount: order.bids.length,
        buyerId: "",
        farmId: null,
        productSubType: null,
        pricePerUnit: undefined,
        createdAt: new Date(),
        updatedAt: order.updatedAt,
        autoConfirm: false,
        adminNotes: undefined,
        weightRangeInKgPerUnit: undefined,
        eggSize: undefined,
        eggCategory: undefined,
        eggSubtype: undefined,
        deliveryLocation: order.deliveryLocation || "",
        deliveryProvince: order.deliveryProvince || "",
        deliveryDistrict: order.deliveryDistrict || "",
        deliveryTehsil: order.deliveryTehsil || "",
        specialRequirements: undefined,
        sellerInfo: undefined,
        deliveredAt: undefined,
        hasReview: false,
        cancelledAtStage: undefined,
        contractId: undefined,
        contractOrderSeq: undefined,
      }
    })
  }

  /**
   * Get total count of orders for a buyer
   * This includes all orders except recurring orders (contract-generated orders)
   */
  public async getTotalOrdersCount(buyerId: string): Promise<number> {
    const now = new Date()

    return db.order.count({
      where: {
        buyerId,
        isRecurringOrder: false, // Exclude contract-generated orders
        // Include all order statuses except expired pending orders
        OR: [
          {
            status: {
              in: [
                OrderStatus.ORDER_CONFIRMED,
                OrderStatus.ORDER_DISPATCHED,
                OrderStatus.ORDER_DELIVERED,
                OrderStatus.ORDER_CANCELLED,
              ],
            },
          },
          {
            status: OrderStatus.ORDER_PENDING,
            expiresAt: {
              gt: now, // Only include pending orders that haven't expired
            },
          },
        ],
      },
    })
  }

  /**
   * Get detailed order information for a specific order
   * This includes all the data needed for the order detail page
   */
  public async getOrderDetail(
    buyerId: string,
    orderId: string
  ): Promise<OrderDetailData | null> {
    const now = new Date()

    const order = await db.order.findFirst({
      where: {
        id: orderId,
        buyerId, // Ensure buyer can only access their own orders
      },
      include: {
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
        // Include activities to infer cancellation stage consistently
        activities: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            activityType: true,
            createdAt: true,
          },
        },
        // Include bids for counting
        bids: {
          select: {
            id: true,
            status: true,
            expiresAt: true,
          },
        },
        // Include reviews to check if order has been reviewed
        reviews: {
          where: {
            buyerId,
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

    // Count active bids (not expired) - includes both pending and countered bids
    const activeBidsCount = order.bids.filter((bid) => {
      return (
        (bid.status === BidStatus.BID_PENDING ||
          bid.status === BidStatus.BID_COUNTERED) &&
        bid.expiresAt > now
      )
    }).length

    // Determine seller info if order is confirmed and beyond
    let sellerInfo: OrderDetailData["sellerInfo"] | undefined
    if (
      order.farm &&
      order.farm.owner &&
      (order.status === OrderStatus.ORDER_CONFIRMED ||
        order.status === OrderStatus.ORDER_DISPATCHED ||
        order.status === OrderStatus.ORDER_ARRIVED ||
        order.status === OrderStatus.ORDER_DELIVERED)
    ) {
      // Aggregate seller reviews
      const reviewsAgg = await db.review.aggregate({
        where: { sellerId: order.farm.owner.id },
        _avg: { rating: true },
        _count: { id: true },
      })
      sellerInfo = {
        id: order.farm.owner.id,
        name: order.farm.owner.name || "Unknown",
        level: order.farm.owner.sellerLevel || "NEW_SELLER",
        farmName: order.farm.name,
        farmLocation: order.farm.location || "Unknown",
        phone: order.sellerPhone || order.farm.ownerPhone || "",
        sellerProvince: order.sellerProvince || undefined,
        sellerDistrict: order.sellerDistrict || undefined,
        sellerTehsil: order.sellerTehsil || undefined,
        sellerLocation: order.sellerLocation || undefined,
        sellerRating:
          typeof reviewsAgg._avg.rating === "number"
            ? Number(reviewsAgg._avg.rating)
            : null,
        sellerReviewCount: reviewsAgg._count.id || 0,
        joinedDate: order.farm.owner.createdAt,
      } as OrderDetailData["sellerInfo"]
    }

    // Determine cancellation details
    let cancelledBy: "BUYER" | "SELLER" | "SYSTEM" | undefined
    if (order.cancellation) {
      if (order.cancellation.cancelledByID === buyerId) {
        cancelledBy = "BUYER"
      } else if (order.cancellation.cancelledByID) {
        cancelledBy = "SELLER"
      } else {
        cancelledBy = "SYSTEM"
      }
    }

    // Infer the stage at which the order was cancelled
    // Start from ORDER_SCHEDULED for recurring orders, otherwise ORDER_PENDING
    let lastStage: $Enums.OrderStatus = order.isRecurringOrder
      ? OrderStatus.ORDER_SCHEDULED
      : OrderStatus.ORDER_PENDING

    let cancelledAtStage: $Enums.OrderStatus | undefined

    for (const activity of order.activities) {
      switch (activity.activityType) {
        case ActivityType.ORDER_CONFIRMED:
          lastStage = OrderStatus.ORDER_CONFIRMED
          break
        case ActivityType.ORDER_DISPATCHED:
          lastStage = OrderStatus.ORDER_DISPATCHED
          break
        case ActivityType.ORDER_ARRIVED:
          lastStage = OrderStatus.ORDER_ARRIVED
          break
        case ActivityType.ORDER_DELIVERED:
          lastStage = OrderStatus.ORDER_DELIVERED
          break
        case ActivityType.ORDER_CANCELLED:
          // Record stage at the moment of cancellation
          cancelledAtStage = lastStage
          break
      }
    }

    // Fallback: if status is cancelled but no explicit cancel activity exists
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

      // Delivery information - string as per DB schema
      deliveryLocation: order.deliveryLocation || "",
      deliveryProvince: order.deliveryProvince,
      deliveryDistrict: order.deliveryDistrict,
      deliveryTehsil: order.deliveryTehsil,
      specialRequirements: order.adminNotes || undefined,

      // Transport information
      driverName: order.transportAssignment?.driverName || undefined,
      driverPhone: order.transportAssignment?.driverPhone || undefined,
      vehicleNumber: order.transportAssignment?.vehicleNumber || undefined,

      // Seller information
      sellerInfo,

      // Order lifecycle
      deliveredAt:
        order.status === OrderStatus.ORDER_DELIVERED
          ? order.updatedAt
          : undefined,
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
    }
  }

  /**
   * Get all orders for a buyer with pagination and filtering
   */
  public async getAllOrders(options: {
    buyerId: string
    page?: number
    limit?: number
    status?: string
    search?: string
    farmFilter?: string
    dateFilter?: string
    startDate?: string
    endDate?: string
  }): Promise<GetAllOrdersData> {
    const {
      buyerId,
      page = 1,
      limit = 10,
      status,
      search,
      farmFilter,
      dateFilter,
      startDate,
      endDate,
    } = options
    const skip = (page - 1) * limit
    const now = new Date()

    // Build where clause for filtering
    const whereClause: Prisma.OrderWhereInput = {
      buyerId,
      // Exclude contract-related orders from this view
      isRecurringOrder: false,
      // Exclude expired orders: status = ORDER_EXPIRED OR (status = ORDER_PENDING AND expiresAt <= now)
      NOT: {
        OR: [
          { status: "ORDER_EXPIRED" },
          {
            AND: [{ status: "ORDER_PENDING" }, { expiresAt: { lte: now } }],
          },
        ],
      },
      AND: [],
    }

    // Status filter
    if (status && status !== "all") {
      whereClause.status = status as $Enums.OrderStatus
    }

    // Handle search and farm filtering
    let farmIds: string[] = []

    // Get farm IDs for both search and farm filter
    if (search || farmFilter) {
      const farmSearchConditions: Prisma.FarmWhereInput[] = []

      if (farmFilter) {
        farmSearchConditions.push({
          name: { contains: farmFilter, mode: "insensitive" as const },
        })
      }

      if (search) {
        farmSearchConditions.push({
          name: { contains: search, mode: "insensitive" as const },
        })
      }

      if (farmSearchConditions.length > 0) {
        const matchingFarms = await db.farm.findMany({
          where: {
            OR: farmSearchConditions,
          },
          select: { id: true },
        })

        farmIds = matchingFarms.map((farm) => farm.id)
      }
    }

    // Search filter (only on string fields that support contains)
    if (search) {
      const searchConditions: Prisma.OrderWhereInput[] = [
        { productSubType: { contains: search, mode: "insensitive" } },
      ]

      // Add exact ID match for order ID search (UUIDs don't support contains)
      if (search.length > 5) {
        // Only search by ID if search term is long enough
        searchConditions.push({ id: { equals: search } })
      }

      // Add exact productType match (enums don't support contains)
      const upperSearch = search.toUpperCase()
      if (["CHICKEN", "EGG", "MILK"].includes(upperSearch)) {
        searchConditions.push({ productType: upperSearch as $Enums.FarmType })
      }

      // Add farm ID condition if we have matching farms
      if (farmIds.length > 0) {
        searchConditions.push({ farmId: { in: farmIds } })
      }

      whereClause.OR = searchConditions
    }

    // Farm name filter - use farm IDs
    if (farmFilter) {
      if (farmIds.length > 0) {
        whereClause.farmId = { in: farmIds }
      } else {
        // No farms match, so no orders should match
        whereClause.farmId = { in: [] }
      }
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
          dateCondition = { createdAt: { gte: start, lte: end } }
          break
        }
        case "week": {
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
          dateCondition = { createdAt: { gte: weekAgo } }
          break
        }
        case "month": {
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
          dateCondition = { createdAt: { gte: monthAgo } }
          break
        }
        case "last3months": {
          const threeMonthsAgo = new Date(
            today.getTime() - 90 * 24 * 60 * 60 * 1000
          )
          dateCondition = { createdAt: { gte: threeMonthsAgo } }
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
            dateCondition = { createdAt: range }
          }
          break
        }
      }

      if (Object.keys(dateCondition).length > 0) {
        whereClause.AND = ([] as Prisma.OrderWhereInput[]).concat(
          (whereClause.AND as Prisma.OrderWhereInput[] | undefined) ?? [],
          [dateCondition]
        )
      }
    }

    // fetch more than needed so we can sort and page in JS
    const orders = await db.order.findMany({
      where: whereClause,
      select: {
        id: true,
        productType: true,
        quantity: true,
        totalAmount: true,
        status: true,
        deliveryLocation: true,
        deliveryProvince: true,
        deliveryDistrict: true,
        deliveryTehsil: true,
        deliveryDate: true,
        deliveryTimeSlotStart: true,
        deliveryTimeSlotEnd: true,
        hasOwnVehicle: true,
        expiresAt: true,
        isRecurringOrder: true,
        autoConfirmAt: true,
        updatedAt: true,
        activities: {
          orderBy: { createdAt: "desc" },
          select: { createdAt: true },
          take: 1,
        },
        farm: { select: { name: true } },
        transportAssignment: {
          select: { driverName: true, driverPhone: true, vehicleNumber: true },
        },
        bids: { select: { id: true, status: true, expiresAt: true } },
        cancellation: {
          select: {
            reasonCategory: true,
            cancelledByID: true,
            cancelledAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: skip,
      take: limit * 2, // Fetch more for client-side activity sorting
    })
    // Sort by latest (activity[0]?.createdAt, updatedAt)
    orders.sort((a, b) => {
      const aDate = a.activities[0]?.createdAt ?? a.updatedAt
      const bDate = b.activities[0]?.createdAt ?? b.updatedAt
      return bDate.getTime() - aDate.getTime()
    })
    const pageOfOrders = orders.slice(0, limit)
    // Map as before
    const transformedOrders = pageOfOrders.map((order) => {
      let cancelledBy: "BUYER" | "SELLER" | "SYSTEM" | undefined = undefined
      if (order.cancellation?.cancelledByID === buyerId) {
        cancelledBy = "BUYER"
      } else if (order.cancellation?.cancelledByID) {
        cancelledBy = "SELLER"
      }
      return {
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
        driverName: order.transportAssignment?.driverName || undefined,
        driverPhone: order.transportAssignment?.driverPhone || undefined,
        vehicleNumber: order.transportAssignment?.vehicleNumber || undefined,
        cancellationReason: order.cancellation?.reasonCategory,
        cancelledBy,
        activeBidsCount: order.bids.filter(
          (bid) =>
            (bid.status === BidStatus.BID_PENDING ||
              bid.status === BidStatus.BID_COUNTERED) &&
            bid.expiresAt > now
        ).length,
        buyerId: "",
        farmId: null,
        productSubType: null,
        pricePerUnit: undefined,
        createdAt: new Date(),
        updatedAt: order.updatedAt,
        autoConfirm: false,
        adminNotes: undefined,
        weightRangeInKgPerUnit: undefined,
        eggSize: undefined,
        eggCategory: undefined,
        eggSubtype: undefined,
        deliveryLocation: order.deliveryLocation || "",
        deliveryProvince: order.deliveryProvince || "",
        deliveryDistrict: order.deliveryDistrict || "",
        deliveryTehsil: order.deliveryTehsil || "",
        specialRequirements: undefined,
        sellerInfo: undefined,
        deliveredAt: undefined,
        hasReview: false,
        cancelledAtStage: undefined,
        contractId: undefined,
        contractOrderSeq: undefined,
      }
    })
    return { orders: transformedOrders, totalCount: orders.length }
  }

  /**
   * Aggregated negotiation data for a buyer's order
   * Returns order summary and active bids (pending and not expired)
   */
  public async getNegotiationData(options: {
    buyerId: string
    orderId: string
  }): Promise<{
    order: {
      id: string
      productType: $Enums.FarmType
      productSubType: string | null
      quantity: string
      deliveryDate: string
      deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
      hasOwnVehicle: boolean
      weightRangeInKgPerUnit?: string
      eggSize?: $Enums.EggSize
      eggCategory?: $Enums.EggCategory
    } | null
    bids: Array<{
      id: string
      farmName: string
      sellerName: string
      sellerLevel: string
      sellerRating: number | null
      sellerReviewCount: number
      pricePerUnit: number
      totalAmount: number
      offersTransport: boolean
      status: $Enums.BidStatus
      createdAt: string
      expiresAt: string
    }>
  }> {
    const now = new Date()

    const order = await db.order.findFirst({
      where: { id: options.orderId, buyerId: options.buyerId },
      select: {
        id: true,
        productType: true,
        productSubType: true,
        quantity: true,
        deliveryDate: true,
        deliveryTimeSlotStart: true,
        deliveryTimeSlotEnd: true,
        hasOwnVehicle: true,
        // product specific fields
        weightRangeInKgPerUnit: true,
        eggSize: true,
        eggCategory: true,
      },
    })

    if (!order) {
      return { order: null, bids: [] }
    }

    const bids = await db.bid.findMany({
      where: {
        orderId: options.orderId,
        status: { in: [BidStatus.BID_PENDING, BidStatus.BID_COUNTERED] },
        expiresAt: { gt: now },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        pricePerUnit: true,
        totalAmount: true,
        offersTransport: true,
        status: true,
        createdAt: true,
        expiresAt: true,
        farm: {
          select: {
            name: true,
            location: true,
            province: true,
            district: true,
            tehsil: true,
            owner: { select: { id: true, name: true, sellerLevel: true } },
          },
        },
        bidResponses: {
          where: { buyerId: options.buyerId, action: "COUNTER" },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            counterPricePerUnit: true,
            counterTransportOffer: true,
            createdAt: true,
            counterOfferAccepted: true,
            counterOfferRejected: true,
          },
        },
      },
    })

    // Calculate average seller rating and review count for each bid
    const bidsWithRatings = await Promise.all(
      bids.map(async (b) => {
        const sellerId = b.farm.owner.id
        const aggregate = await db.review.aggregate({
          where: {
            sellerId: sellerId,
          },
          _avg: {
            rating: true,
          },
          _count: {
            rating: true,
          },
        })

        const sellerRating = aggregate._avg.rating
          ? Number(aggregate._avg.rating.toFixed(1))
          : null
        const sellerReviewCount = aggregate._count.rating || 0

        return {
          id: b.id,
          farmName: b.farm.name,
          farmLocation: b.farm.location || null,
          farmProvince: b.farm.province || null,
          farmDistrict: b.farm.district || null,
          farmTehsil: b.farm.tehsil || null,
          sellerName: b.farm.owner.name ?? "",
          sellerLevel: (b.farm.owner.sellerLevel || "NEW_SELLER") as string,
          sellerRating,
          sellerReviewCount,
          pricePerUnit: Number(b.pricePerUnit),
          totalAmount: Number(b.totalAmount),
          offersTransport: b.offersTransport,
          status: b.status,
          createdAt: b.createdAt.toISOString(),
          expiresAt: b.expiresAt.toISOString(),
          // Latest buyer counter-offer (if any)
          hasCounterOffer:
            (b.bidResponses?.length ?? 0) > 0 &&
            !b.bidResponses[0]?.counterOfferRejected,
          counterPricePerUnit: b.bidResponses?.[0]?.counterPricePerUnit
            ? Number(b.bidResponses[0].counterPricePerUnit)
            : undefined,
          counterTransportOffer:
            b.bidResponses?.[0]?.counterTransportOffer ?? undefined,
          counterOfferCreatedAt: b.bidResponses?.[0]?.createdAt?.toISOString(),
          counterOfferAccepted:
            b.bidResponses?.[0]?.counterOfferAccepted ?? false,
        }
      })
    )

    // Build order payload and attach product-specific fields conditionally
    const orderPayload: {
      id: string
      productType: $Enums.FarmType
      productSubType: string | null
      quantity: string
      deliveryDate: string
      deliveryTimeSlot: { startTime: string; endTime: string; timezone: string }
      hasOwnVehicle: boolean
      weightRangeInKgPerUnit?: string
      eggSize?: $Enums.EggSize
      eggCategory?: $Enums.EggCategory
    } = {
      id: order.id,
      productType: order.productType,
      productSubType: order.productSubType ?? null,
      quantity: order.quantity,
      deliveryDate: order.deliveryDate.toISOString().split("T")[0],
      deliveryTimeSlot: {
        startTime: order.deliveryTimeSlotStart,
        endTime: order.deliveryTimeSlotEnd,
        timezone: "PKT",
      },
      hasOwnVehicle: order.hasOwnVehicle,
    }

    if (order.productType === "CHICKEN") {
      orderPayload.weightRangeInKgPerUnit =
        order.weightRangeInKgPerUnit || undefined
    } else if (order.productType === "EGG") {
      orderPayload.eggSize = order.eggSize || undefined
      orderPayload.eggCategory = order.eggCategory || undefined
    }

    return {
      order: orderPayload,
      bids: bidsWithRatings,
    }
  }

  /**
   * Create a buyer counter-offer for a bid
   */
  public async createCounterOffer(options: {
    buyerId: string
    bidId: string
    counterPricePerUnit: number
    counterTransportOffer?: boolean
  }): Promise<{ bidResponseId: string }> {
    const now = new Date()

    // Ensure bid belongs to buyer's order and fetch order details for validation
    const bid = await db.bid.findFirst({
      where: {
        id: options.bidId,
        order: { buyerId: options.buyerId },
      },
      select: {
        id: true,
        status: true,
        expiresAt: true,
        order: {
          select: {
            id: true,
            status: true,
            expiresAt: true,
          },
        },
      },
    })

    if (!bid) {
      throw new Error("Bid not found")
    }

    // Validate order is not expired and expiresAt is not reached
    const order = bid.order
    const isOrderExpired =
      order.status === OrderStatus.ORDER_EXPIRED ||
      (order.status === OrderStatus.ORDER_PENDING &&
        order.expiresAt !== null &&
        order.expiresAt <= now)

    if (isOrderExpired) {
      throw new Error("Order is expired or has reached its expiration date")
    }

    // Validate bid is not expired and is active
    const isBidExpired = bid.expiresAt <= now
    const isBidActive = bid.status === BidStatus.BID_PENDING

    if (isBidExpired) {
      throw new Error("Bid has expired")
    }

    if (!isBidActive) {
      throw new Error("Bid is not active")
    }

    // Check if a counter offer already exists for this bid
    // This is a defensive check; the database constraint will also prevent duplicates
    const existingCounterOffer = await db.bidResponse.findFirst({
      where: {
        bidId: options.bidId,
        action: "COUNTER",
      },
    })

    if (existingCounterOffer) {
      throw new Error(
        "A counter offer already exists for this bid. Only one counter offer is allowed per bid."
      )
    }

    const response = await db.bidResponse.create({
      data: {
        bidId: options.bidId,
        buyerId: options.buyerId,
        action: "COUNTER",
        counterPricePerUnit: options.counterPricePerUnit,
        counterTransportOffer: options.counterTransportOffer ?? null,
      },
      select: { id: true },
    })

    // Mark bid as countered
    await db.bid.update({
      where: { id: options.bidId },
      data: { status: BidStatus.BID_COUNTERED },
    })

    return { bidResponseId: response.id }
  }

  /**
   * Accept a bid (buyer action)
   *
   * This method ensures thread-safe bid acceptance using database-level locking:
   * 1. Creates BidResponse record for audit/logging purposes
   * 2. Calls safelyAcceptBid which uses SELECT FOR UPDATE to lock the order and farm rows
   * 3. Only one bid acceptance per order can succeed, even with concurrent requests
   *
   * Note: BidResponse creation happens before safelyAcceptBid. If two concurrent requests
   * both create BidResponse records, that's acceptable as they're just audit logs.
   * The actual acceptance logic in safelyAcceptBid prevents both from succeeding due to
   * row-level locking on the Order table.
   */
  public async acceptBid(options: {
    buyerId: string
    bidId: string
  }): Promise<{ success: true }> {
    // Fetch bid with order to validate ownership and gather required fields
    const bid = await db.bid.findFirst({
      where: { id: options.bidId, order: { buyerId: options.buyerId } },
      select: {
        id: true,
        orderId: true,
        farmId: true,
        pricePerUnit: true,
        totalAmount: true,
        order: { select: { quantity: true, status: true } },
      },
    })
    if (!bid) {
      throw new Error("Bid not found")
    }

    // Early validation: check if order is still pending
    // This is a quick check before proceeding with the acceptance process
    if (bid.order.status !== OrderStatus.ORDER_PENDING) {
      throw new Error(
        `Cannot accept bid. Order is already ${bid.order.status}. Only pending orders can have bids accepted.`
      )
    }

    // Parse numeric quantity from order.quantity (string like "1,200 kg")
    const qtyMatch = bid.order.quantity.match(/\d+[\d,]*/)
    const orderQuantity = qtyMatch
      ? parseInt(qtyMatch[0].replace(/,/g, ""), 10)
      : 0

    // Safely accept bid with locking/capacity checks
    // This uses SELECT FOR UPDATE to lock the order and farm rows atomically
    // If another transaction is already accepting a bid for this order, one will:
    // - Wait for the lock (if order is still pending)
    // - Fail immediately (if order is already accepted)
    // This ensures only one bid acceptance per order succeeds
    await orderRepository.safelyAcceptBid({
      orderId: bid.orderId,
      bidId: bid.id,
      farmId: bid.farmId,
      pricePerUnit: Number(bid.pricePerUnit),
      totalAmount: Number(bid.totalAmount),
      performedById: options.buyerId,
      isCounterOffer: false,
      orderQuantity,
    })

    // Record acceptance via BidResponse (audit/logging) AFTER successful acceptance
    // This avoids logging ACCEPT when the acceptance failed due to a race condition
    await db.bidResponse.create({
      data: { bidId: bid.id, buyerId: options.buyerId, action: "ACCEPT" },
    })

    return { success: true }
  }

  /**
   * Reject a bid (buyer action)
   */
  public async rejectBid(options: {
    buyerId: string
    bidId: string
  }): Promise<{ success: true }> {
    const bid = await db.bid.findFirst({
      where: { id: options.bidId, order: { buyerId: options.buyerId } },
      select: { id: true, status: true },
    })
    if (!bid) throw new Error("Bid not found")

    await db.$transaction([
      db.bidResponse.create({
        data: {
          bidId: options.bidId,
          buyerId: options.buyerId,
          action: "REJECT",
        },
      }),
      db.bid.update({
        where: { id: options.bidId },
        data: { status: BidStatus.BID_REJECTED },
      }),
    ])

    return { success: true }
  }

  /**
   * Get order timeline information for tracking
   * This includes all activities and timeline data for the order
   */
  public async getOrderTimeline(
    buyerId: string,
    orderId: string
  ): Promise<OrderTimelineData | null> {
    const order = await db.order.findFirst({
      where: {
        id: orderId,
        buyerId, // Ensure buyer can only access their own orders
      },
      include: {
        // Include transport assignment
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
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
        // Include activities for timeline
        activities: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            activityType: true,
            createdAt: true,
          },
        },
      },
    })

    if (!order) {
      return null
    }

    // Build timeline from activities
    const timeline = {
      placedAt: order.createdAt,
      confirmedAt: undefined as Date | undefined,
      dispatchedAt: undefined as Date | undefined,
      arrivedAt: undefined as Date | undefined,
      deliveredAt: undefined as Date | undefined,
      cancelledAt: undefined as Date | undefined,
      scheduledFor: order.isRecurringOrder ? order.deliveryDate : undefined,
      scheduledWindow: order.isRecurringOrder
        ? `${order.deliveryTimeSlotStart}–${order.deliveryTimeSlotEnd} PKT`
        : undefined,
      pendingAt: order.isRecurringOrder ? undefined : order.createdAt,
    }

    // Track last known stage to compute cancellation stage correctly
    let lastStage: $Enums.OrderStatus = order.isRecurringOrder
      ? OrderStatus.ORDER_SCHEDULED
      : OrderStatus.ORDER_PENDING

    let cancelledAtStage: $Enums.OrderStatus | undefined

    // Map activities to timeline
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
        case ActivityType.ORDER_ARRIVED:
          timeline.arrivedAt = activity.createdAt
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

    // Fallback: if order is cancelled but no cancel activity came through, infer stage
    if (order.status === OrderStatus.ORDER_CANCELLED && !cancelledAtStage) {
      cancelledAtStage = lastStage
    }

    // Determine cancellation details
    let cancelledBy: "BUYER" | "SELLER" | "SYSTEM" | undefined
    if (order.cancellation) {
      if (order.cancellation.cancelledByID === buyerId) {
        cancelledBy = "BUYER"
      } else if (order.cancellation.cancelledByID) {
        cancelledBy = "SELLER"
      } else {
        cancelledBy = "SYSTEM"
      }
    }

    return {
      orderId: order.id,
      status: order.status,
      isRecurringOrder: order.isRecurringOrder,
      driverName: order.transportAssignment?.driverName || undefined,
      driverPhone: order.transportAssignment?.driverPhone || undefined,
      vehicleNumber: order.transportAssignment?.vehicleNumber || undefined,
      timeline,
      cancellationReason: order.cancellation?.reasonCategory || undefined,
      cancelledBy,
      cancelledAtStage,
    }
  }

  /**
   * Get activities for a buyer with filtering based on environment variable
   *
   * This method filters activities based on ALLOWED_BUYER_ORDER_ACTIVITY_TYPES environment variable
   * and applies additional business logic filtering to ensure only relevant activities are shown.
   *
   * ACTIVITIES EXCLUDED/NEGLECTED:
   *
   * 1. BID_SUBMITTED Activities:
   *    - Excluded if order status is NOT ORDER_PENDING (order already confirmed/cancelled/etc)
   *    - Excluded if order is expired (status = ORDER_EXPIRED OR status = ORDER_PENDING with expiresAt <= now)
   *    - Excluded if order is cancelled (status = ORDER_CANCELLED)
   *    - Deduplication: Only the latest BID_SUBMITTED per (orderId, performedById) combination is shown
   *      (older BID_SUBMITTED activities from the same seller on the same order are excluded)
   *    - Note: This ensures no BID_SUBMITTED activities are shown for invalid/expired orders
   *
   * 2. BID_ACCEPTED Activities:
   *    - SHOW only if: isCounterOffer === true (seller accepted buyer's counter offer)
   *      - This means the seller accepted the buyer's counter offer, so buyer should see this notification
   *    - EXCLUDE if: isCounterOffer === false or undefined (buyer accepted seller's bid directly)
   *      - This means buyer performed the action themselves, so no need to show it
   *    - Excluded if order is expired or cancelled (same as BID_SUBMITTED)
   *    - Note: This filtering ensures buyers only see BID_ACCEPTED when seller accepts their counter,
   *      not when they accept a seller's bid directly (which they already know about)
   *
   * 3. BID_COUNTERED Activities:
   *    - EXCLUDED: BID_COUNTERED is only relevant for sellers, not buyers
   *    - Buyers are the ones who send counter offers, so they don't need to see this activity
   *      (they already know they sent the counter offer)
   *    - Note: This activity type is seller-only and should not appear in buyer activities
   *
   * 4. Contract-Generated Orders:
   *    - All activities from contract-generated orders (isRecurringOrder = true) are excluded
   *    - Only independent orders are included to avoid duplicates
   *
   * 5. Environment Variable Filtering:
   *    - If ALLOWED_BUYER_ORDER_ACTIVITY_TYPES is set, only activities matching those types are included
   *    - If not set or invalid, all activity types are included (subject to other filtering rules above)
   *
   * FILTERING ORDER:
   * 1. First: Filter by environment variable (if set)
   * 2. Second: Filter BID_SUBMITTED by order status and expiration, then deduplicate
   * 3. Third: Filter BID_ACCEPTED (only show if seller accepted buyer's counter)
   * 4. Fourth: Exclude BID_COUNTERED (seller-only activity)
   * 5. Fifth: Combine and sort by createdAt desc
   * 6. Finally: Apply pagination
   */
  public async getActivities(
    buyerId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<GetActivitiesData> {
    // Get allowed activity types from environment variable
    const allowedActivityTypes = this.getAllowedActivityTypes()

    // Build where clause for activity filtering
    const whereClause: Prisma.ActivityWhereInput = {
      order: {
        buyerId, // Ensure buyer can only access their own order activities
        isRecurringOrder: false, // Only include independent orders, not contract-generated ones
      },
    }

    // Add activity type filtering if environment variable is set
    if (allowedActivityTypes.length > 0) {
      whereClause.activityType = {
        in: allowedActivityTypes,
      }
    }

    // Fetch a larger batch to account for filtering duplicates
    // We'll fetch more activities than needed, filter duplicates, then paginate
    const fetchLimit = page * limit * 2 // Fetch more to account for filtering
    const now = new Date()
    const allActivities = await db.activity.findMany({
      where: whereClause,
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
          },
        },
      },
    })

    // ============================================================
    // FILTERING STEP 2: Filter BID_SUBMITTED and BID_ACCEPTED activities
    // ============================================================
    // BID_SUBMITTED: Exclude if order status is not PENDING or expired
    // Also deduplicate: Only keep the latest BID_SUBMITTED per (orderId, performedById)
    //
    // BID_ACCEPTED: Only show if seller accepted buyer's counter offer (isCounterOffer === true)
    // Exclude if buyer accepted seller's bid directly (isCounterOffer === false/undefined)
    const bidSubmittedMap = new Map<string, (typeof allActivities)[0]>()
    const otherActivities: typeof allActivities = []

    for (const activity of allActivities) {
      const orderStatus = activity.order?.status
      const orderExpiresAt = activity.order?.expiresAt

      // Check if order is expired or cancelled (applies to all bid activities)
      const isOrderExpired =
        orderStatus === OrderStatus.ORDER_EXPIRED ||
        orderStatus === OrderStatus.ORDER_CANCELLED ||
        (orderStatus === OrderStatus.ORDER_PENDING &&
          orderExpiresAt !== null &&
          orderExpiresAt !== undefined &&
          orderExpiresAt <= now)

      // Handle BID_SUBMITTED activities
      if (
        activity.activityType === ActivityType.BID_SUBMITTED &&
        activity.orderId &&
        activity.performedById
      ) {
        // EXCLUDE: Order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // EXCLUDE: Order status is not PENDING (order already moved past pending stage)
        if (orderStatus !== OrderStatus.ORDER_PENDING) {
          continue
        }

        // DEDUPLICATION: Create a unique key for (orderId, performedById) combination
        // This ensures we only show the latest bid from each seller per order
        const key = `${activity.orderId}:${activity.performedById}`

        // Keep only the latest one (since activities are already sorted by createdAt desc)
        if (!bidSubmittedMap.has(key)) {
          bidSubmittedMap.set(key, activity)
        }
        // Skip older BID_SUBMITTED activities for this combination (deduplication)
      }
      // Handle BID_ACCEPTED activities
      else if (activity.activityType === ActivityType.BID_ACCEPTED) {
        // EXCLUDE: Order is expired or cancelled
        if (isOrderExpired) {
          continue
        }

        // Parse metadata to check isCounterOffer flag
        const metadata = activity.metadata as {
          isCounterOffer?: boolean
          farmId?: string
          bidId?: string
        } | null

        // SHOW only if: isCounterOffer === true (seller accepted buyer's counter offer)
        // EXCLUDE if: isCounterOffer === false or undefined (buyer accepted seller's bid directly)
        // This ensures buyers only see BID_ACCEPTED when seller accepts their counter,
        // not when they accept a seller's bid directly (which they already know about)
        if (metadata?.isCounterOffer !== true) {
          continue // Skip BID_ACCEPTED where buyer accepted seller's bid directly
        }

        // Include this BID_ACCEPTED activity (seller accepted buyer's counter)
        otherActivities.push(activity)
      }
      // Handle BID_COUNTERED activities
      else if (activity.activityType === ActivityType.BID_COUNTERED) {
        // EXCLUDE: BID_COUNTERED is only relevant for sellers, not buyers
        // Buyers are the ones who send counter offers, so they don't need to see this activity
        // (they already know they sent the counter offer)
        continue
      }
      // Keep all other activities (ORDER_*, etc.)
      else {
        // Note: These are not filtered here, but may be filtered by environment variable
        otherActivities.push(activity)
      }
    }

    // ============================================================
    // FILTERING STEP 3: Combine and sort filtered activities
    // ============================================================
    // Combine deduplicated BID_SUBMITTED activities with all other activities
    const filteredActivities = [
      ...Array.from(bidSubmittedMap.values()), // Only latest BID_SUBMITTED per (orderId, performedById)
      ...otherActivities, // All other activity types (already filtered by env var if set)
    ]

    // Sort by createdAt desc (most recent first)
    filteredActivities.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    )

    // ============================================================
    // FILTERING STEP 4: Apply pagination
    // ============================================================
    // Apply pagination to filtered results
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedActivities = filteredActivities.slice(startIndex, endIndex)

    // ============================================================
    // Calculate accurate total count for pagination
    // ============================================================
    // If we have fewer filtered activities than fetchLimit, we've seen all activities
    // Otherwise, we need to calculate accurate count by querying the database
    let totalCount: number
    if (filteredActivities.length < fetchLimit) {
      // We've seen all activities, so filtered count is accurate
      totalCount = filteredActivities.length
    } else {
      // We haven't seen all activities, need to calculate accurate count
      // Fetch all BID_SUBMITTED activities to count unique (orderId, performedById) combinations
      // Only count those where order is PENDING and not expired (same filtering as above)
      const allBidSubmitted = await db.activity.findMany({
        where: {
          ...whereClause,
          activityType: ActivityType.BID_SUBMITTED,
          order: {
            status: OrderStatus.ORDER_PENDING,
            expiresAt: {
              gt: now, // Only include orders that haven't expired
            },
          },
        },
        select: {
          orderId: true,
          performedById: true,
        },
      })

      // Count unique (orderId, performedById) combinations
      const uniqueBidSubmittedKeys = new Set<string>()
      for (const activity of allBidSubmitted) {
        if (activity.orderId && activity.performedById) {
          uniqueBidSubmittedKeys.add(
            `${activity.orderId}:${activity.performedById}`
          )
        }
      }

      // Count non-BID_SUBMITTED activities
      const nonBidSubmittedCount = await db.activity.count({
        where: {
          ...whereClause,
          activityType: { not: ActivityType.BID_SUBMITTED },
        },
      })

      // Total = unique BID_SUBMITTED (with valid orders) + non-BID_SUBMITTED
      totalCount = uniqueBidSubmittedKeys.size + nonBidSubmittedCount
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
}

export const buyerRepository = new BuyerRepository()
