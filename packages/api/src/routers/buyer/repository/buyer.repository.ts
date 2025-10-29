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

    const orders = await db.order.findMany({
      where: {
        buyerId,
        isRecurringOrder: false, // Exclude contract-generated orders
        // Exclude expired orders: status = ORDER_EXPIRED OR (status = ORDER_PENDING AND expiresAt <= now)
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
        // Only select fields actually used in the UI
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
        // Transport data
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
          },
        },
        // Bid data for counting
        bids: {
          where: {
            status: BidStatus.BID_PENDING,
            expiresAt: {
              gt: now, // Only active bids
            },
          },
          select: {
            id: true,
            status: true,
            expiresAt: true,
          },
        },
        // Cancellation data for UI logic
        cancellation: {
          select: {
            reasonCategory: true,
            cancelledByID: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 6, // Limit to 6 recent orders as per mock data
    })

    return orders.map((order) => ({
      // Core order information
      id: order.id,
      productType: order.productType,
      quantity: order.quantity,
      totalAmount: order.totalAmount?.toString() || "0",
      status: order.status,
      deliveryDate: order.deliveryDate.toISOString().split("T")[0], // Format as YYYY-MM-DD
      deliveryTimeSlot: {
        startTime: order.deliveryTimeSlotStart,
        endTime: order.deliveryTimeSlotEnd,
        timezone: "PKT", // Default timezone
      },
      hasOwnVehicle: order.hasOwnVehicle,
      expiresAt: order.expiresAt?.toISOString(),
      isRecurringOrder: order.isRecurringOrder,
      autoConfirmAt: order.autoConfirmAt?.toISOString(),

      // Transport information
      driverName: order.transportAssignment?.driverName || undefined,
      driverPhone: order.transportAssignment?.driverPhone || undefined,
      vehicleNumber: order.transportAssignment?.vehicleNumber || undefined,

      // Cancellation information for UI logic
      cancellationReason: order.cancellation?.reasonCategory || undefined,
      cancelledBy:
        order.cancellation?.cancelledByID === buyerId
          ? "BUYER"
          : order.cancellation?.cancelledByID
            ? "SELLER"
            : undefined,

      // Bid information for UI calculations
      activeBidsCount: order.bids.filter((bid) => {
        return bid.status === BidStatus.BID_PENDING && bid.expiresAt > now
      }).length,

      // Set unused fields to undefined to match the type
      buyerId: "",
      farmId: null,
      productSubType: null,
      pricePerUnit: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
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
    }))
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

    // Count active bids (not expired)
    const activeBidsCount = order.bids.filter((bid) => {
      return bid.status === BidStatus.BID_PENDING && bid.expiresAt > now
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
      sellerInfo = {
        id: order.farm.owner.id,
        name: order.farm.owner.name || "Unknown",
        level: order.farm.owner.sellerLevel || "NEW_SELLER",
        farmName: order.farm.name,
        farmLocation: order.farm.location || "Unknown",
        phone: order.farm.ownerPhone || "",
        joinedDate: order.farm.owner.createdAt,
      }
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

    // Get total count for pagination
    const totalCount = await db.order.count({ where: whereClause })

    // Get orders with pagination - only select fields used in UI
    const orders = await db.order.findMany({
      where: whereClause,
      select: {
        // Only select fields actually used in the UI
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
        // Farm data for filtering
        farm: {
          select: {
            name: true,
          },
        },
        // Transport data
        transportAssignment: {
          select: {
            driverName: true,
            driverPhone: true,
            vehicleNumber: true,
          },
        },
        // Bid data for counting
        bids: {
          select: {
            id: true,
            status: true,
            expiresAt: true,
          },
        },
        // Cancellation data for UI logic
        cancellation: {
          select: {
            reasonCategory: true,
            cancelledByID: true,
            cancelledAt: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    })

    // Transform orders to RecentOrderData format
    const transformedOrders: RecentOrderData[] = orders.map((order) => {
      // Count active bids (not expired)
      const activeBidsCount = order.bids.filter((bid) => {
        return bid.status === BidStatus.BID_PENDING && bid.expiresAt > now
      }).length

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
        // Core order information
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

        // Transport information
        driverName: order.transportAssignment?.driverName || undefined,
        driverPhone: order.transportAssignment?.driverPhone || undefined,
        vehicleNumber: order.transportAssignment?.vehicleNumber || undefined,

        // Cancellation information
        cancellationReason: order.cancellation?.reasonCategory,
        cancelledBy,

        // Bid information
        activeBidsCount,

        // Set unused fields to undefined to match the type
        buyerId: "",
        farmId: null,
        productSubType: null,
        pricePerUnit: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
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

    return {
      orders: transformedOrders,
      totalCount,
    }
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
   * This method filters activities based on ALLOWED_ORDER_ACTIVITY_TYPES environment variable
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

    // Get total count for pagination
    const totalCount = await db.activity.count({
      where: whereClause,
    })

    // Get activities with pagination
    const activities = await db.activity.findMany({
      where: whereClause,
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        orderId: true,
        activityType: true,
        description: true,
        createdAt: true,
      },
    })

    return {
      activities: activities.map((activity) => ({
        id: activity.id,
        orderId: activity.orderId!,
        activityType: activity.activityType,
        description: activity.description,
        createdAt: activity.createdAt,
      })),
      totalCount,
    }
  }

  /**
   * Get allowed activity types from environment variable
   * This method parses the ALLOWED_ORDER_ACTIVITY_TYPES environment variable
   */
  private getAllowedActivityTypes(): ActivityType[] {
    try {
      const raw = process.env.ALLOWED_ORDER_ACTIVITY_TYPES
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
