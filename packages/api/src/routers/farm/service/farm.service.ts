/* eslint-disable @typescript-eslint/no-unnecessary-condition, max-lines */
import { db } from "@package/db"
import { TRPCError } from "@trpc/server"

import type {
  CreateFarmArgs,
  DeleteFarmArgs,
  GetFarmByIdArgs,
  GetFarmCapacityDataArgs,
  GetFarmCapacityHistoryArgs,
  GetFarmDetailArgs,
  GetFarmPerformanceMetricsArgs,
  GetFarmsByOwnerArgs,
  GetFarmStatsArgs,
  UpdateFarmArgs,
  UpdateFarmStatusArgs,
} from "./farm.service.types"
import type { UpdateFarmData } from "../repository/farm.repository.types"

import { farmRepository } from "../repository/farm.repository"

class FarmService {
  public async createFarm(args: CreateFarmArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to create a farm.",
        code: "UNAUTHORIZED",
      })
    }

    // Check if user has SELLER role
    if (args.session.role !== "SELLER") {
      throw new TRPCError({
        message: "Only sellers can create farms.",
        code: "FORBIDDEN",
      })
    }

    // Validate that user has completed onboarding
    if (!args.session.hasOnboarded) {
      throw new TRPCError({
        message: "You must complete onboarding before creating a farm.",
        code: "FORBIDDEN",
      })
    }

    // Create the farm
    const farm = await farmRepository.createFarm({
      ownerId: args.session.id,
      farmData: args.input,
    })

    return farm
  }

  public async getFarmById(args: GetFarmByIdArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view farm details.",
        code: "UNAUTHORIZED",
      })
    }

    const farm = await farmRepository.getFarmById({
      farmId: args.farmId,
    })

    if (!farm) {
      throw new TRPCError({
        message: "Farm not found.",
        code: "NOT_FOUND",
      })
    }

    // Check if user is the owner or has admin role
    if (farm.ownerId !== args.session.id && args.session.role !== "ADMIN") {
      throw new TRPCError({
        message: "You don't have permission to view this farm.",
        code: "FORBIDDEN",
      })
    }

    return farm
  }

  public async getFarmsByOwner(args: GetFarmsByOwnerArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view your farms.",
        code: "UNAUTHORIZED",
      })
    }

    // Check if user has SELLER role
    if (args.session.role !== "SELLER" && args.session.role !== "ADMIN") {
      throw new TRPCError({
        message: "Only sellers can view their farms.",
        code: "FORBIDDEN",
      })
    }

    const farms = await farmRepository.getFarmsByOwner({
      ownerId: args.session.id,
      productType: args.productType,
    })

    return farms
  }

  public async updateFarm(args: UpdateFarmArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to update a farm.",
        code: "UNAUTHORIZED",
      })
    }

    // Check if user has SELLER role
    if (args.session.role !== "SELLER" && args.session.role !== "ADMIN") {
      throw new TRPCError({
        message: "Only sellers can update farms.",
        code: "FORBIDDEN",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message: "You don't have permission to update this farm.",
          code: "FORBIDDEN",
        })
      }
    }

    // Check if farm exists
    const existingFarm = await farmRepository.getFarmById({
      farmId: args.farmId,
    })

    if (!existingFarm) {
      throw new TRPCError({
        message: "Farm not found.",
        code: "NOT_FOUND",
      })
    }

    // Check address update restrictions (30-day cooldown across location, province, district, tehsil)
    if (existingFarm.locationUpdatedAt) {
      const wantsToChangeLocation =
        typeof args.input.location === "string" &&
        args.input.location !== existingFarm.location
      const wantsToChangeProvince =
        typeof args.input.province === "string" &&
        args.input.province !== existingFarm.province
      const wantsToChangeDistrict =
        typeof args.input.district === "string" &&
        args.input.district !== existingFarm.district
      const wantsToChangeTehsil =
        typeof args.input.tehsil === "string" &&
        args.input.tehsil !== existingFarm.tehsil

      const wantsToChangeAnyAddressField =
        wantsToChangeLocation ||
        wantsToChangeProvince ||
        wantsToChangeDistrict ||
        wantsToChangeTehsil

      if (wantsToChangeAnyAddressField) {
        const daysSinceLastUpdate = Math.floor(
          (Date.now() - existingFarm.locationUpdatedAt.getTime()) /
            (1000 * 60 * 60 * 24)
        )

        if (daysSinceLastUpdate < 30) {
          throw new TRPCError({
            message:
              "Farm address (location, province, district, tehsil) can only be updated once every 30 days. Please wait before making another address change.",
            code: "FORBIDDEN",
          })
        }
      }
    }

    // Handle capacity adjustment if provided
    let capacityAdjustmentAmount: number | undefined
    let capacityAdjustmentReason: string | undefined
    let capacityUpdateType: string | undefined

    if (
      args.capacityAdjustment !== undefined &&
      args.capacityAdjustment !== null
    ) {
      if (!Number.isFinite(args.capacityAdjustment)) {
        throw new TRPCError({
          message: "Capacity adjustment must be a valid number.",
          code: "BAD_REQUEST",
        })
      }

      // Read the latest farm capacity from the database to avoid relying on stale frontend values
      const farm = await db.farm.findFirst({
        where: {
          id: args.farmId,
          ownerId: args.session.id,
        },
        select: {
          id: true,
          ownerId: true,
          type: true,
          capacityMode: true,
          availableSellingCapacity: true,
          availableDailyCapacity: true,
          totalDailyCapacity: true,
        },
      })

      if (!farm) {
        throw new TRPCError({
          message: "Farm not found.",
          code: "NOT_FOUND",
        })
      }

      // Sellers should not manually adjust capacity for ONE_TIME farms (chicken).
      // Capacity is now managed via flocks becoming ready for sale.
      if (args.session.role !== "ADMIN" && farm.capacityMode === "ONE_TIME") {
        throw new TRPCError({
          message:
            "Selling capacity for chicken farms is managed via flocks. Please use the Farm Management page.",
          code: "FORBIDDEN",
        })
      }

      // Validate capacity adjustment won't result in negative capacity
      if (farm.capacityMode === "ONE_TIME") {
        const current = Number(farm.availableSellingCapacity)
        const next = current + args.capacityAdjustment

        if (next < 0) {
          throw new TRPCError({
            message:
              "You cannot reduce capacity below zero. Please enter a smaller decrease.",
            code: "BAD_REQUEST",
          })
        }
      } else {
        // PER_DAY capacity mode
        const current = Number(farm.availableDailyCapacity)
        const next = current + args.capacityAdjustment

        if (next < 0) {
          throw new TRPCError({
            message:
              "You cannot reduce capacity below zero. Please enter a smaller decrease.",
            code: "BAD_REQUEST",
          })
        }
      }

      capacityAdjustmentAmount = args.capacityAdjustment
      capacityAdjustmentReason =
        args.capacityAdjustmentReason ||
        "Capacity adjustment from farm edit form"
      capacityUpdateType =
        args.capacityAdjustment > 0 ? "MANUAL_INCREMENT" : "MANUAL_DECREMENT"
    }

    const updateData: UpdateFarmData = {
      farmId: args.farmId,
      farmData: args.input,
      updatedBy: args.session.id,
      ...(capacityAdjustmentAmount !== undefined && {
        capacityAdjustment: capacityAdjustmentAmount,
        capacityUpdateReason: capacityAdjustmentReason,
        capacityUpdateType,
      }),
    }

    const updatedFarm = await farmRepository.updateFarm(updateData)

    return updatedFarm
  }

  public async updateFarmStatus(args: UpdateFarmStatusArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to update farm status.",
        code: "UNAUTHORIZED",
      })
    }

    if (args.session.role !== "SELLER" && args.session.role !== "ADMIN") {
      throw new TRPCError({
        message: "Only sellers can update farm status.",
        code: "FORBIDDEN",
      })
    }

    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message: "You don't have permission to update this farm.",
          code: "FORBIDDEN",
        })
      }
    }

    return farmRepository.updateFarmStatus({
      farmId: args.farmId,
      farmStatus: args.farmStatus,
    })
  }

  public async deleteFarm(args: DeleteFarmArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to delete a farm.",
        code: "UNAUTHORIZED",
      })
    }

    // Check if user has SELLER role
    if (args.session.role !== "SELLER" && args.session.role !== "ADMIN") {
      throw new TRPCError({
        message: "Only sellers can delete farms.",
        code: "FORBIDDEN",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message: "You don't have permission to delete this farm.",
          code: "FORBIDDEN",
        })
      }
    }

    // Check if farm exists
    const existingFarm = await farmRepository.getFarmById({
      farmId: args.farmId,
    })

    if (!existingFarm) {
      throw new TRPCError({
        message: "Farm not found.",
        code: "NOT_FOUND",
      })
    }

    // Check for confirmed but not delivered orders
    const confirmedOrders = await db.order.count({
      where: {
        farmId: args.farmId,
        status: {
          in: ["ORDER_CONFIRMED", "ORDER_DISPATCHED", "ORDER_ARRIVED"],
        },
      },
    })

    // Check for active contracts with valid end dates
    const activeContracts = await db.contract.findMany({
      where: {
        farmId: args.farmId,
        status: {
          in: ["CONTRACT_CONFIRMED", "CONTRACT_ACTIVE"],
        },
      },
      select: {
        id: true,
        status: true,
        endDate: true,
        extensionEndDate: true,
      },
    })

    // Filter contracts that are still active (not expired)
    const nonExpiredContracts = activeContracts.filter((contract) => {
      const now = new Date()
      const effectiveEndDate = contract.extensionEndDate || contract.endDate
      return effectiveEndDate > now
    })

    // Build specific error messages
    const errorMessages = []

    if (confirmedOrders > 0) {
      errorMessages.push(
        `You have ${confirmedOrders} confirmed order(s) that are not yet delivered. Please wait for delivery completion.`
      )
    }

    if (nonExpiredContracts.length > 0) {
      errorMessages.push(
        `You have ${nonExpiredContracts.length} active contract(s) that haven't ended yet. Please cancel the contract(s) first.`
      )
    }

    if (errorMessages.length > 0) {
      throw new TRPCError({
        message: `Cannot delete farm: ${errorMessages.join(" ")}`,
        code: "FORBIDDEN",
      })
    }

    await farmRepository.deleteFarm({
      farmId: args.farmId,
    })

    return { success: true, message: "Farm deleted successfully." }
  }

  public async getFarmStats(args: GetFarmStatsArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view farm statistics.",
        code: "UNAUTHORIZED",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message: "You don't have permission to view this farm's statistics.",
          code: "FORBIDDEN",
        })
      }
    }

    const stats = await farmRepository.getFarmStats(args.farmId)
    return stats
  }

  public async getFarmDetail(args: GetFarmDetailArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view farm details.",
        code: "UNAUTHORIZED",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message: "You don't have permission to view this farm's details.",
          code: "FORBIDDEN",
        })
      }
    }

    const farmDetail = await farmRepository.getFarmDetail({
      farmId: args.farmId,
    })
    return farmDetail
  }

  public async getFarmPerformanceMetrics(args: GetFarmPerformanceMetricsArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view farm performance metrics.",
        code: "UNAUTHORIZED",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message:
            "You don't have permission to view this farm's performance metrics.",
          code: "FORBIDDEN",
        })
      }
    }

    const metrics = await farmRepository.getFarmPerformanceMetrics({
      farmId: args.farmId,
      fromDate: args.fromDate,
      toDate: args.toDate,
    })
    return metrics
  }

  public async getFarmCapacityData(args: GetFarmCapacityDataArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view farm capacity data.",
        code: "UNAUTHORIZED",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message:
            "You don't have permission to view this farm's capacity data.",
          code: "FORBIDDEN",
        })
      }
    }

    const capacityData = await farmRepository.getFarmCapacityData({
      farmId: args.farmId,
      date: args.date,
    })
    return capacityData
  }

  public async getFarmCapacityHistory(args: GetFarmCapacityHistoryArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to view farm capacity history.",
        code: "UNAUTHORIZED",
      })
    }

    // Check farm ownership (unless admin)
    if (args.session.role !== "ADMIN") {
      const isOwner = await farmRepository.checkFarmOwnership(
        args.farmId,
        args.session.id
      )
      if (!isOwner) {
        throw new TRPCError({
          message:
            "You don't have permission to view this farm's capacity history.",
          code: "FORBIDDEN",
        })
      }
    }

    const capacityHistory = await farmRepository.getFarmCapacityHistory({
      farmId: args.farmId,
      fromDate: args.fromDate,
      toDate: args.toDate,
    })
    return capacityHistory
  }
}

export const farmService = new FarmService()
