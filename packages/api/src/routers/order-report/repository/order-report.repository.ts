import { db } from "@package/db"

import type {
  CreateOrderReportData,
  OrderReportWithRelations,
} from "./order-report.repository.types.ts"

export class OrderReportRepository {
  async create(data: CreateOrderReportData): Promise<OrderReportWithRelations> {
    return db.orderReport.create({
      data,
      include: {
        order: {
          select: {
            id: true,
            productType: true,
            quantity: true,
            status: true,
          },
        },
        reportedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        reportedAgainst: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })
  }

  async findUniqueByOrderAndUsers(
    orderId: string,
    reportedById: string,
    reportedAgainstId: string
  ) {
    return db.orderReport.findUnique({
      where: {
        orderId_reportedById_reportedAgainstId: {
          orderId,
          reportedById,
          reportedAgainstId,
        },
      },
    })
  }

  async findOrderWithFarm(orderId: string) {
    return db.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        buyerId: true,
        farmId: true,
        farm: {
          select: {
            ownerId: true,
          },
        },
      },
    })
  }
}

export const orderReportRepository = new OrderReportRepository()
