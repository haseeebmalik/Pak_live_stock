/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
import { db } from "@package/db"
import type { Prisma } from "@package/db"

import type {
  AdminFarmListItem,
  GetFarmsArgs,
} from "../service/adminFarms.service.types"

class AdminFarmsRepository {
  public async getFarms(
    args: GetFarmsArgs["input"]
  ): Promise<AdminFarmListItem[]> {
    const { page, limit, search, status } = args
    const skip = (page - 1) * limit

    const whereClause: Prisma.FarmWhereInput = {}

    if (status) {
      whereClause.farmStatus = status
    }

    if (search) {
      whereClause.OR = [
        {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          owner: {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          },
        },
        {
          ownerPhone: {
            contains: search,
            mode: "insensitive",
          },
        },
      ]
    }

    const farms = await db.farm.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        ownerId: true,
        ownerPhone: true,
        province: true,
        district: true,
        tehsil: true,
        farmStatus: true,
        type: true,
        capacityMode: true,
        capacityUnit: true,
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
        lastOrderDate: true,
        createdAt: true,
        owner: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    })

    return farms.map((farm): AdminFarmListItem => {
      return {
        id: farm.id,
        name: farm.name,
        ownerId: farm.ownerId,
        ownerName: farm.owner?.name ?? null,
        ownerPhone: farm.ownerPhone || farm.owner?.phone || null,
        ownerEmail: farm.owner?.email ?? null,
        province: farm.province,
        district: farm.district,
        tehsil: farm.tehsil,
        farmStatus: farm.farmStatus,
        type: farm.type,
        capacityMode: farm.capacityMode,
        capacityUnit: farm.capacityUnit,
        availableSellingCapacity:
          farm.availableSellingCapacity != null
            ? farm.availableSellingCapacity.toString()
            : null,
        availableDailyCapacity:
          farm.availableDailyCapacity != null
            ? farm.availableDailyCapacity.toString()
            : null,
        totalDailyCapacity:
          farm.totalDailyCapacity != null
            ? farm.totalDailyCapacity.toString()
            : null,
        lastOrderDate: farm.lastOrderDate
          ? farm.lastOrderDate.toISOString()
          : null,
        createdAt: farm.createdAt.toISOString(),
      }
    })
  }

  public async getTotalFarmsCount(args: {
    search?: string
    status?: Prisma.FarmWhereInput["farmStatus"]
  }): Promise<number> {
    const whereClause: Prisma.FarmWhereInput = {}

    if (args.status) {
      whereClause.farmStatus = args.status
    }

    if (args.search) {
      whereClause.OR = [
        {
          name: {
            contains: args.search,
            mode: "insensitive",
          },
        },
        {
          owner: {
            OR: [
              {
                name: {
                  contains: args.search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: args.search,
                  mode: "insensitive",
                },
              },
            ],
          },
        },
        {
          ownerPhone: {
            contains: args.search,
            mode: "insensitive",
          },
        },
      ]
    }

    return db.farm.count({
      where: whereClause,
    })
  }
}

export const adminFarmsRepository = new AdminFarmsRepository()
