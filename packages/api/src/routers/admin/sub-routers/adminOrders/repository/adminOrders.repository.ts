/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order*/
import { db, type Prisma } from "@package/db"
import { normalizeProvinceToDb } from "@package/utils"
import type { OrdersPaginationInput } from "../service/adminOrders.input"
import type { OrderListItem } from "../service/adminOrders.service.types"

class AdminOrdersRepository {
  public async getOrders(data: OrdersPaginationInput) {
    const { page, limit, status, deliveryProvince, dateFrom, dateTo } = data
    const skip = (page - 1) * limit

    const whereClause: Prisma.OrderWhereInput = {}

    if (status) {
      whereClause.status = status
    }

    if (deliveryProvince) {
      // Convert any province format to proper database value using shared constants
      const dbProvinceValue = normalizeProvinceToDb(deliveryProvince)
      if (dbProvinceValue) {
        whereClause.deliveryProvince = dbProvinceValue
      } else {
        // Fallback: use case-insensitive search for any unmapped values
        whereClause.deliveryProvince = {
          mode: "insensitive",
          equals: deliveryProvince,
        }
      }
    }

    // Add date range filtering
    if (dateFrom || dateTo) {
      const dateFilter: Prisma.DateTimeFilter<"Order"> = {}

      if (dateFrom) {
        dateFilter.gte = new Date(dateFrom)
      }

      if (dateTo) {
        // Add 23:59:59 to include the entire end date
        const endDate = new Date(dateTo)
        endDate.setHours(23, 59, 59, 999)
        dateFilter.lte = endDate
      }

      if (Object.keys(dateFilter).length > 0) {
        whereClause.createdAt = dateFilter
      }
    }

    const orders = await db.order.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        status: true,
        buyerId: true,
        createdAt: true,
        pricePerUnit: true,
        quantity: true,
        deliveryProvince: true,
        productType: true,
        totalAmount: true,
        buyer: {
          select: {
            name: true,
            email: true,
          },
        },
        farm: {
          select: {
            name: true,
            owner: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    })

    return orders.map(
      (order): OrderListItem => ({
        id: order.id,
        status: order.status,
        sellerId: order.farm?.owner?.id || null,
        buyerId: order.buyerId,
        createdAt: order.createdAt,
        pricePerUnit: order.pricePerUnit?.toString() || null,
        quantity: order.quantity,
        deliveryProvince: order.deliveryProvince,
        buyerName: order.buyer.name,
        buyerEmail: order.buyer.email,
        sellerName: order.farm?.owner?.name || null,
        sellerEmail: order.farm?.owner?.email || null,
        farmName: order.farm?.name || null,
        productType: order.productType,
        totalAmount: order.totalAmount?.toString() || null,
      })
    )
  }

  public async getTotalOrdersCount(
    data: Pick<
      OrdersPaginationInput,
      "status" | "deliveryProvince" | "dateFrom" | "dateTo"
    >
  ) {
    const { status, deliveryProvince, dateFrom, dateTo } = data

    const whereClause: Prisma.OrderWhereInput = {}

    if (status) {
      whereClause.status = status
    }

    if (deliveryProvince) {
      // Convert any province format to proper database value using shared constants
      const dbProvinceValue = normalizeProvinceToDb(deliveryProvince)
      if (dbProvinceValue) {
        whereClause.deliveryProvince = dbProvinceValue
      } else {
        // Fallback: use case-insensitive search for any unmapped values
        whereClause.deliveryProvince = {
          mode: "insensitive",
          equals: deliveryProvince,
        }
      }
    }

    // Add date range filtering (same logic as getOrders)
    if (dateFrom || dateTo) {
      const dateFilter: Prisma.DateTimeFilter<"Order"> = {}

      if (dateFrom) {
        dateFilter.gte = new Date(dateFrom)
      }

      if (dateTo) {
        // Add 23:59:59 to include the entire end date
        const endDate = new Date(dateTo)
        endDate.setHours(23, 59, 59, 999)
        dateFilter.lte = endDate
      }

      if (Object.keys(dateFilter).length > 0) {
        whereClause.createdAt = dateFilter
      }
    }

    return await db.order.count({
      where: whereClause,
    })
  }
}

export const adminOrdersRepository = new AdminOrdersRepository()
