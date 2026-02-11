/* eslint-disable max-lines */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */

import { db } from "@package/db"

import type {
  CreateFarmData,
  DeleteFarmData,
  GetFarmByIdData,
  GetFarmCapacityDataData,
  GetFarmDetailData,
  GetFarmPerformanceMetricsData,
  GetFarmsByOwnerData,
  UpdateFarmData,
  UpdateFarmStatusData,
} from "./farm.repository.types"
import type { Prisma } from "@package/db"

// Type definitions for database query filters
type OrderWhereInput = Prisma.OrderWhereInput
type DateTimeFilter = {
  gte?: Date
  lte?: Date
  gt?: Date
  lt?: Date
  equals?: Date
}

class FarmRepository {
  public async createFarm(data: CreateFarmData) {
    // Use transaction to ensure atomicity: both farm creation and capacity history record succeed or fail together
    const farm = await db.$transaction(async (tx) => {
      // Create the farm first
      const createdFarm = await tx.farm.create({
        data: {
          ownerId: data.ownerId,
          name: data.farmData.name,
          type: data.farmData.type,
          subType: data.farmData.subType,
          location: data.farmData.location,
          province: data.farmData.province,
          district: data.farmData.district,
          tehsil: data.farmData.tehsil,
          capacityMode: data.farmData.capacityMode,
          capacityUnit: data.farmData.capacityUnit,
          availableSellingCapacity: data.farmData.availableSellingCapacity,
          availableDailyCapacity: data.farmData.availableDailyCapacity,
          totalDailyCapacity: data.farmData.totalDailyCapacity,
          ownerPhone: data.farmData.ownerPhone,
          farmStatus: "ACTIVE",
        },
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      })

      // Record initial capacity in capacity updates with explicit timestamp
      const now = new Date()
      await tx.farmCapacityUpdate.create({
        data: {
          farmId: createdFarm.id,
          updatedBy: data.ownerId,
          previousAvailableSellingCapacity: null,
          previousAvailableDailyCapacity: null,
          previousTotalDailyCapacity: null,
          newAvailableSellingCapacity: data.farmData.availableSellingCapacity,
          newAvailableDailyCapacity: data.farmData.availableDailyCapacity,
          newTotalDailyCapacity: data.farmData.totalDailyCapacity,
          updateReason: "Initial farm creation",
          updateType: "INITIAL",
          createdAt: now, // Explicitly set the timestamp
        },
      })

      return createdFarm
    })

    return farm
  }

  public async getFarmById(data: GetFarmByIdData) {
    return db.farm.findUnique({
      where: {
        id: data.farmId,
      },
      select: {
        id: true,
        ownerId: true,
        name: true,
        type: true,
        subType: true,
        location: true,
        province: true,
        district: true,
        tehsil: true,
        locationUpdatedAt: true,
        capacityMode: true,
        capacityUnit: true,
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
        ownerPhone: true,
        farmStatus: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        orders: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 10,
        },
      },
    })
  }

  public async getFarmsByOwner(data: GetFarmsByOwnerData) {
    const where: Prisma.FarmWhereInput = {
      ownerId: data.ownerId,
    }

    // Filter by product type if provided
    if (data.productType) {
      // Ensure the type filter conforms to Prisma's enum filter type
      where.type = { equals: data.productType as unknown as never }
    }

    const farms = await db.farm.findMany({
      where,
      select: {
        // Basic farm info needed for UI
        id: true,
        name: true,
        type: true,
        subType: true,
        farmStatus: true,
        createdAt: true,

        // Location info for display
        location: true,
        province: true,
        district: true,
        tehsil: true,

        // Capacity info
        capacityMode: true,
        capacityUnit: true,
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,

        // Counts for completed orders and contracts
        _count: {
          select: {
            orders: {
              where: {
                status: "ORDER_DELIVERED",
              },
            },
            // Contracts count - Commented out for MVP (contracts not included in MVP)
            // TODO: Uncomment when ready to support contracts
            // contracts: {
            //   where: {
            //     OR: [
            //       {
            //         status: "CONTRACT_ENDED",
            //       },
            //       {
            //         AND: [
            //           {
            //             status: {
            //               in: ["CONTRACT_ACTIVE", "CONTRACT_CONFIRMED"],
            //             },
            //           },
            //           {
            //             OR: [
            //               {
            //                 AND: [
            //                   {
            //                     endDate: {
            //                       lte: new Date(),
            //                     },
            //                   },
            //                   {
            //                     extensionEndDate: null,
            //                   },
            //                 ],
            //               },
            //               {
            //                 AND: [
            //                   {
            //                     extensionEndDate: {
            //                       not: null,
            //                     },
            //                   },
            //                   {
            //                     extensionEndDate: {
            //                       lte: new Date(),
            //                     },
            //                   },
            //                 ],
            //               },
            //             ],
            //           },
            //         ],
            //       },
            //     ],
            //   },
            // },
          },
        },

        // Last order date
        orders: {
          select: {
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Calculate capacity utilization for each farm
    // For chicken farms, recompute availableSellingCapacity from READY_FOR_SALE flocks
    // so that "available stock" only reflects flocks that are actually ready.
    const farmsWithComputedCapacity = await Promise.all(
      farms.map(async (farm) => {
        let capacityUtilization = 0

        if (farm.capacityMode === "PER_DAY") {
          // For milk/eggs farms: calculate based on daily capacity usage
          if (farm.totalDailyCapacity && Number(farm.totalDailyCapacity) > 0) {
            const usedCapacity =
              Number(farm.totalDailyCapacity) -
              Number(farm.availableDailyCapacity)
            capacityUtilization = Math.round(
              (usedCapacity / Number(farm.totalDailyCapacity)) * 100
            )
          }
        } else if (farm.capacityMode === "ONE_TIME") {
          // For chicken farms: no capacity utilization concept - just stock
          capacityUtilization = 0
        }

        // For chicken farms with ONE_TIME capacity mode, align availableSellingCapacity
        // with the READY_FOR_SALE flocks logic used on the farm detail page.
        let availableSellingCapacity = farm.availableSellingCapacity

        if (farm.type === "CHICKEN" && farm.capacityMode === "ONE_TIME") {
          const readyFlocks = await db.poultryFlock.findMany({
            where: {
              farmId: farm.id,
              status: "READY_FOR_SALE",
            },
            orderBy: { readyForSaleAt: "desc" },
            include: {
              mortalityEvents: {
                where: { cancelledAt: null },
                select: { deadCount: true },
              },
              sales: {
                select: { soldKg: true, soldBirdCount: true },
              },
              weightEntries: {
                orderBy: { measuredAt: "desc" },
                take: 1,
                select: { avgWeightKg: true },
              },
            },
          })

          const totalAvailableKg = readyFlocks.reduce((sum, f) => {
            const totalDeaths = f.mortalityEvents.reduce(
              (s, e) => s + e.deadCount,
              0
            )
            const totalSoldBirds = f.sales.reduce(
              (s, sale) => s + (sale.soldBirdCount ?? 0),
              0
            )
            const totalSoldKg = f.sales.reduce(
              (s, sale) => s + Number(sale.soldKg ?? 0),
              0
            )
            const aliveBirds = Math.max(
              0,
              f.initialChickCount - totalDeaths - totalSoldBirds
            )
            const avgWeightKg =
              f.weightEntries[0] != null
                ? Number(f.weightEntries[0].avgWeightKg)
                : 0
            const estimatedTotalKg = aliveBirds * avgWeightKg
            const availableSellingKg = Math.max(
              0,
              Math.round((estimatedTotalKg - totalSoldKg) * 1000) / 1000
            )
            return sum + availableSellingKg
          }, 0)

          availableSellingCapacity = totalAvailableKg
        }

        return {
          ...farm,
          availableSellingCapacity,
          capacityUtilization,
        }
      })
    )

    return farmsWithComputedCapacity
  }

  public async updateFarm(data: UpdateFarmData) {
    // Get current farm data to compare capacity changes
    const currentFarm = await db.farm.findUnique({
      where: { id: data.farmId },
      select: {
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
        capacityMode: true,
        ownerId: true,
        // Address fields for change detection
        location: true,
        province: true,
        district: true,
        tehsil: true,
      },
    })

    if (!currentFarm) {
      throw new Error("Farm not found")
    }

    // Determine if address actually changed
    const addressChanged =
      (typeof data.farmData.location === "string" &&
        data.farmData.location !== currentFarm.location) ||
      (typeof data.farmData.province === "string" &&
        data.farmData.province !== currentFarm.province) ||
      (typeof data.farmData.district === "string" &&
        data.farmData.district !== currentFarm.district) ||
      (typeof data.farmData.tehsil === "string" &&
        data.farmData.tehsil !== currentFarm.tehsil)

    // Build update data object
    const updateData: Parameters<typeof db.farm.update>[0]["data"] = {
      name: data.farmData.name,
      type: data.farmData.type,
      subType: data.farmData.subType,
      location: data.farmData.location,
      province: data.farmData.province,
      district: data.farmData.district,
      tehsil: data.farmData.tehsil,
      capacityMode: data.farmData.capacityMode,
      capacityUnit: data.farmData.capacityUnit,
      ownerPhone: data.farmData.ownerPhone,
      farmStatus: data.farmData.farmStatus,
      // Only update timestamp if any address field truly changed
      locationUpdatedAt: addressChanged ? new Date() : undefined,
    }

    // Handle capacity adjustment if provided (use increment/decrement)
    // Otherwise use direct values from farmData
    const capacityAdjustment: number | undefined =
      "capacityAdjustment" in data
        ? (data.capacityAdjustment as number | undefined)
        : undefined
    if (capacityAdjustment !== undefined && capacityAdjustment !== null) {
      // Use increment/decrement for capacity adjustment
      if (currentFarm.capacityMode === "ONE_TIME") {
        updateData.availableSellingCapacity = {
          increment: capacityAdjustment,
        }
      } else {
        // PER_DAY capacity mode
        updateData.availableDailyCapacity = {
          increment: capacityAdjustment,
        }
      }
      // Don't update capacity fields from farmData when using adjustment
      // They will be calculated by the database
    } else {
      // Use direct values from farmData (existing behavior)
      updateData.availableSellingCapacity =
        data.farmData.availableSellingCapacity
      updateData.availableDailyCapacity = data.farmData.availableDailyCapacity
      updateData.totalDailyCapacity = data.farmData.totalDailyCapacity
    }

    // Determine if capacity will change before updating
    const willCapacityChange =
      capacityAdjustment !== undefined && capacityAdjustment !== null

    // Use transaction to ensure atomicity: both farm update and capacity history record succeed or fail together
    const [updatedFarm] = await db.$transaction(async (tx) => {
      // Update the farm
      const farm = await tx.farm.update({
        where: {
          id: data.farmId,
        },
        data: updateData,
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      })

      // Record capacity update if capacity changed or was adjusted
      const capacityChanged = willCapacityChange
        ? true // Always record if adjustment was made
        : Number(currentFarm.availableSellingCapacity) !==
            Number(farm.availableSellingCapacity) ||
          Number(currentFarm.availableDailyCapacity) !==
            Number(farm.availableDailyCapacity) ||
          Number(currentFarm.totalDailyCapacity) !==
            Number(farm.totalDailyCapacity)

      if (capacityChanged) {
        const now = new Date()
        await tx.farmCapacityUpdate.create({
          data: {
            farmId: data.farmId,
            updatedBy: data.updatedBy || currentFarm.ownerId,
            previousAvailableSellingCapacity:
              currentFarm.availableSellingCapacity,
            previousAvailableDailyCapacity: currentFarm.availableDailyCapacity,
            previousTotalDailyCapacity: currentFarm.totalDailyCapacity,
            newAvailableSellingCapacity: farm.availableSellingCapacity,
            newAvailableDailyCapacity: farm.availableDailyCapacity,
            newTotalDailyCapacity: farm.totalDailyCapacity,
            updateReason: data.capacityUpdateReason || "Farm capacity updated",
            updateType: data.capacityUpdateType || "MANUAL",
            createdAt: now, // Explicitly set the timestamp
          },
        })
      }

      return [farm]
    })

    return updatedFarm
  }

  public async updateFarmStatus(data: UpdateFarmStatusData) {
    return db.farm.update({
      where: { id: data.farmId },
      data: { farmStatus: data.farmStatus },
    })
  }

  public async deleteFarm(data: DeleteFarmData) {
    return db.farm.delete({
      where: {
        id: data.farmId,
      },
    })
  }

  public async checkFarmOwnership(farmId: string, ownerId: string) {
    const farm = await db.farm.findFirst({
      where: {
        id: farmId,
        ownerId: ownerId,
      },
      select: {
        id: true,
      },
    })

    return !!farm
  }

  public async getFarmStats(farmId: string) {
    const [
      totalOrders,
      completedOrders,
      totalRevenue,
      lastOrderDate,
      completedContracts,
    ] = await Promise.all([
      db.order.count({
        where: {
          farmId: farmId,
        },
      }),
      db.order.count({
        where: {
          farmId: farmId,
          status: "ORDER_DELIVERED",
        },
      }),
      db.order.aggregate({
        where: {
          farmId: farmId,
          status: "ORDER_DELIVERED",
        },
        _sum: {
          totalAmount: true,
        },
      }),
      db.order.findFirst({
        where: {
          farmId: farmId,
        },
        orderBy: {
          createdAt: "desc",
        },
        select: {
          createdAt: true,
        },
      }),
      db.contract.count({
        where: {
          farmId: farmId,
          OR: [
            {
              status: "CONTRACT_ENDED",
            },
            {
              AND: [
                {
                  status: {
                    in: ["CONTRACT_ACTIVE", "CONTRACT_CONFIRMED"],
                  },
                },
                {
                  OR: [
                    // Case 1: No extension - check if endDate has passed
                    {
                      AND: [
                        {
                          extensionEndDate: null,
                        },
                        {
                          endDate: {
                            lte: new Date(),
                          },
                        },
                      ],
                    },
                    // Case 2: Has extension - check if extensionEndDate has passed
                    {
                      AND: [
                        {
                          extensionEndDate: {
                            not: null,
                          },
                        },
                        {
                          extensionEndDate: {
                            lte: new Date(),
                          },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      }),
    ])

    return {
      totalOrders,
      completedOrders,
      completedContracts,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      lastOrderDate: lastOrderDate?.createdAt || null,
    }
  }

  public async getFarmDetail(data: GetFarmDetailData) {
    // Get comprehensive farm data with all related information
    const farm = await db.farm.findUnique({
      where: {
        id: data.farmId,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        orders: {
          select: {
            id: true,
            status: true,
            totalAmount: true,
            createdAt: true,
            deliveryDate: true,
            buyer: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 10,
        },
        contracts: {
          select: {
            id: true,
            status: true,
            totalContractValue: true,
            startDate: true,
            endDate: true,
            buyer: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 5,
        },
        _count: {
          select: {
            orders: {
              where: {
                status: "ORDER_DELIVERED",
              },
            },
            contracts: {
              where: {
                OR: [
                  {
                    status: "CONTRACT_ENDED",
                  },
                  {
                    AND: [
                      {
                        status: {
                          in: ["CONTRACT_ACTIVE", "CONTRACT_CONFIRMED"],
                        },
                      },
                      {
                        OR: [
                          {
                            AND: [
                              {
                                endDate: {
                                  lte: new Date(),
                                },
                              },
                              {
                                extensionEndDate: null,
                              },
                            ],
                          },
                          {
                            AND: [
                              {
                                extensionEndDate: {
                                  not: null,
                                },
                              },
                              {
                                extensionEndDate: {
                                  lte: new Date(),
                                },
                              },
                            ],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            },
          },
        },
      },
    })

    if (!farm) {
      return null
    }

    // Get additional analytics data
    const [totalRevenue, averageOrderValue, ordersThisMonth] =
      await Promise.all([
        db.order.aggregate({
          where: {
            farmId: data.farmId,
            status: "ORDER_DELIVERED",
          },
          _sum: {
            totalAmount: true,
          },
        }),
        db.order.aggregate({
          where: {
            farmId: data.farmId,
            status: "ORDER_DELIVERED",
          },
          _avg: {
            totalAmount: true,
          },
        }),
        db.order.count({
          where: {
            farmId: data.farmId,
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
        }),
      ])

    // Calculate capacity utilization
    const capacityUtilization =
      farm.capacityMode === "PER_DAY" && farm.totalDailyCapacity
        ? ((Number(farm.totalDailyCapacity) -
            Number(farm.availableDailyCapacity)) /
            Number(farm.totalDailyCapacity)) *
          100
        : 0

    // Get last order date
    const lastOrder = farm.orders[0]
    const lastOrderDate = lastOrder?.createdAt || null

    // For chicken farms, get ready-for-sale flocks with computed available selling kg per flock
    type ReadyFlock = { id: string; name: string; availableSellingKg: number }
    let readyForSaleFlocks: ReadyFlock[] = []
    if (farm.type === "CHICKEN") {
      const readyFlocks = await db.poultryFlock.findMany({
        where: {
          farmId: data.farmId,
          status: "READY_FOR_SALE",
        },
        orderBy: { readyForSaleAt: "desc" },
        include: {
          mortalityEvents: {
            where: { cancelledAt: null },
            select: { deadCount: true },
          },
          sales: {
            select: { soldKg: true, soldBirdCount: true },
          },
          weightEntries: {
            orderBy: { measuredAt: "desc" },
            take: 1,
            select: { avgWeightKg: true },
          },
        },
      })
      readyForSaleFlocks = readyFlocks.map((f) => {
        const totalDeaths = f.mortalityEvents.reduce(
          (s, e) => s + e.deadCount,
          0
        )
        const totalSoldBirds = f.sales.reduce(
          (s, sale) => s + (sale.soldBirdCount ?? 0),
          0
        )
        const totalSoldKg = f.sales.reduce(
          (s, sale) => s + Number(sale.soldKg ?? 0),
          0
        )
        const aliveBirds = Math.max(
          0,
          f.initialChickCount - totalDeaths - totalSoldBirds
        )
        const avgWeightKg =
          f.weightEntries[0] != null
            ? Number(f.weightEntries[0].avgWeightKg)
            : 0
        const estimatedTotalKg = aliveBirds * avgWeightKg
        const availableSellingKg = Math.max(
          0,
          Math.round((estimatedTotalKg - totalSoldKg) * 1000) / 1000
        )
        return {
          id: f.id,
          name: f.name,
          availableSellingKg,
        }
      })
    }

    return {
      // Basic farm information
      id: farm.id,
      name: farm.name,
      type: farm.type,
      subType: farm.subType,
      location: farm.location,
      province: farm.province,
      district: farm.district,
      tehsil: farm.tehsil,
      capacityMode: farm.capacityMode,
      capacityUnit: farm.capacityUnit,
      availableSellingCapacity: farm.availableSellingCapacity,
      availableDailyCapacity: farm.availableDailyCapacity,
      totalDailyCapacity: farm.totalDailyCapacity,
      farmStatus: farm.farmStatus,
      createdAt: farm.createdAt,
      updatedAt: farm.updatedAt,

      // Owner information
      owner: farm.owner,

      // Analytics data
      totalOrders: farm._count.orders,
      totalContracts: farm._count.contracts,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      averageOrderValue: averageOrderValue._avg.totalAmount || 0,
      averageRating: 4.5, // TODO: Implement rating system
      lastOrderDate,
      ordersThisMonth,
      capacityUtilization,
      readyForSaleFlocks,

      // Recent orders
      recentOrders: farm.orders.map((order) => ({
        id: order.id,
        status: order.status,
        totalAmount: order.totalAmount,
        deliveryDate: order.deliveryDate,
        buyer: order.buyer,
      })),

      // Recent contracts
      recentContracts: farm.contracts.map((contract) => ({
        id: contract.id,
        status: contract.status,
        totalValue: contract.totalContractValue,
        startDate: contract.startDate,
        endDate: contract.endDate,
        buyer: contract.buyer,
      })),
    }
  }

  public async getFarmPerformanceMetrics(data: GetFarmPerformanceMetricsData) {
    // Check if farm exists
    const farm = await db.farm.findUnique({
      where: { id: data.farmId },
      select: { id: true },
    })

    if (!farm) {
      throw new Error("Farm not found")
    }

    // Build date filter for orders
    const orderDateFilter: OrderWhereInput = {
      farmId: data.farmId,
      status: "ORDER_DELIVERED", // Only completed/delivered orders
    }

    // Add date filtering for orders if provided
    if (data.fromDate || data.toDate) {
      orderDateFilter.updatedAt = {}
      if (data.fromDate) {
        orderDateFilter.updatedAt.gte = data.fromDate
      }
      if (data.toDate) {
        orderDateFilter.updatedAt.lte = data.toDate
      }
    }

    // Get completed orders with revenue calculation
    const completedOrders = await db.order.findMany({
      where: orderDateFilter,
      select: {
        totalAmount: true,
        updatedAt: true,
      },
    })

    // Calculate total revenue from completed orders
    const totalRevenue = completedOrders.reduce((sum, order) => {
      return sum + (order.totalAmount ? Number(order.totalAmount) : 0)
    }, 0)

    // Build date filter for contracts

    // For contracts, we need to check if they are completed based on status and dates
    const now = new Date()

    // Get all contracts for the farm
    const allContracts = await db.contract.findMany({
      where: {
        farmId: data.farmId,
      },
      select: {
        id: true,
        status: true,
        endDate: true,
        extensionEndDate: true,
        updatedAt: true,
      },
    })

    // Filter contracts based on completion logic
    let completedContracts = allContracts.filter((contract) => {
      // Contract is completed if:
      // 1. Status is CONTRACT_ENDED, or
      // 2. Status is CONTRACT_ACTIVE or CONTRACT_CONFIRMED but the end date has passed
      const isEnded = contract.status === "CONTRACT_ENDED"
      const isExpired =
        (contract.status === "CONTRACT_ACTIVE" ||
          contract.status === "CONTRACT_CONFIRMED") &&
        this.isContractExpired(contract.endDate, contract.extensionEndDate, now)

      return isEnded || isExpired
    })

    // Apply date filtering to completed contracts if provided
    if (data.fromDate || data.toDate) {
      completedContracts = completedContracts.filter((contract) => {
        const contractEndDate = contract.extensionEndDate || contract.endDate
        if (data.fromDate && contractEndDate < data.fromDate) return false
        if (data.toDate && contractEndDate > data.toDate) return false
        return true
      })
    }

    return {
      totalRevenue,
      totalCompletedOrders: completedOrders.length,
      totalCompletedContracts: completedContracts.length,
    }
  }

  // Helper method to check if a contract is expired
  private isContractExpired(
    endDate: Date,
    extensionEndDate: Date | null,
    now: Date
  ): boolean {
    const effectiveEndDate = extensionEndDate || endDate
    return effectiveEndDate < now
  }

  // Helper method to check if a contract is completed
  private isContractCompleted(contract: {
    status: string
    endDate: Date
    extensionEndDate: Date | null
  }): boolean {
    const now = new Date()
    const isEnded = contract.status === "CONTRACT_ENDED"
    const isExpired =
      (contract.status === "CONTRACT_ACTIVE" ||
        contract.status === "CONTRACT_CONFIRMED") &&
      this.isContractExpired(contract.endDate, contract.extensionEndDate, now)

    return isEnded || isExpired
  }

  public async getFarmCapacityData(data: GetFarmCapacityDataData) {
    // Validate farm exists first
    const farm = await db.farm.findUnique({
      where: {
        id: data.farmId,
      },
      select: {
        id: true,
        capacityMode: true,
        capacityUnit: true,
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
      },
    })

    if (!farm) {
      return null
    }

    // If no specific date is provided, return current capacity
    if (!data.date) {
      return {
        capacityMode: farm.capacityMode,
        capacityUnit: farm.capacityUnit,
        availableSellingCapacity: farm.availableSellingCapacity,
        availableDailyCapacity: farm.availableDailyCapacity,
        totalDailyCapacity: farm.totalDailyCapacity,
        capacityUtilization:
          farm.capacityMode === "PER_DAY" && farm.totalDailyCapacity
            ? ((Number(farm.totalDailyCapacity) -
                Number(farm.availableDailyCapacity)) /
                Number(farm.totalDailyCapacity)) *
              100
            : 0,
      }
    }

    // For specific date queries, we MUST have capacity records before that date
    // Get the latest capacity update before or on the specified date
    const latestCapacityUpdate = await this.getFarmCapacityForDate(
      data.farmId,
      data.date
    )

    // If no capacity records exist before the query date, return null
    // This is the correct behavior for historical queries
    if (!latestCapacityUpdate) {
      return null
    }

    // Use the capacity from the latest update before the specified date
    const availableSellingCapacity =
      latestCapacityUpdate.newAvailableSellingCapacity || 0
    const availableDailyCapacity =
      latestCapacityUpdate.newAvailableDailyCapacity || 0
    const totalDailyCapacity = latestCapacityUpdate.newTotalDailyCapacity || 0

    return {
      capacityMode: farm.capacityMode,
      capacityUnit: farm.capacityUnit,
      availableSellingCapacity,
      availableDailyCapacity,
      totalDailyCapacity,
      capacityUtilization:
        farm.capacityMode === "PER_DAY" && totalDailyCapacity
          ? ((Number(totalDailyCapacity) - Number(availableDailyCapacity)) /
              Number(totalDailyCapacity)) *
            100
          : 0,
      lastUpdatedAt: latestCapacityUpdate.createdAt,
    }
  }

  public async getFarmCapacityHistory(data: {
    farmId: string
    fromDate?: Date
    toDate?: Date
  }) {
    // Build date filter
    const dateFilter: DateTimeFilter = {}

    if (data.fromDate) {
      dateFilter.gte = data.fromDate
    }

    if (data.toDate) {
      dateFilter.lte = data.toDate
    }

    return db.farmCapacityUpdate.findMany({
      where: {
        farmId: data.farmId,
        ...(Object.keys(dateFilter).length > 0
          ? {
              createdAt: dateFilter,
            }
          : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        updatedByUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })
  }

  /**
   * Helper method to get capacity data for a specific date with better date handling
   * This method ensures we get the correct capacity state for any given date
   * Returns the latest capacity update before or on the target date
   * Returns null if no capacity updates exist before the target date
   */
  public async getFarmCapacityForDate(farmId: string, targetDate: Date) {
    // Validate inputs
    if (!farmId || !targetDate) {
      return null
    }

    // Use the target date as-is for simplicity
    const normalizedDate = targetDate

    // Get the latest capacity update before or on the target date
    // This ensures we only get records that existed before the query date
    const capacityUpdate = await db.farmCapacityUpdate.findFirst({
      where: {
        farmId: farmId,
        createdAt: {
          lte: normalizedDate, // Only records created before or on the target date
        },
      },
      orderBy: {
        createdAt: "desc", // Get the most recent record before the target date
      },
      select: {
        newAvailableSellingCapacity: true,
        newAvailableDailyCapacity: true,
        newTotalDailyCapacity: true,
        createdAt: true,
        updateType: true,
        updateReason: true,
      },
    })

    return capacityUpdate
  }
}

export const farmRepository = new FarmRepository()
