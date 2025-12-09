import { db } from "@package/db"

import type { GetOrderReportsData } from "./adminOrderReports.repository.types"
import type { Prisma, ReportStatus } from "@package/db"

class AdminOrderReportsRepository {
  public async getOrderReports(data: GetOrderReportsData) {
    const { page, limit, userEmail, orderId, status, category, reportType } =
      data

    const where: Prisma.OrderReportWhereInput = {}
    const andConditions: Prisma.OrderReportWhereInput[] = []

    if (status) {
      andConditions.push({ status })
    }

    if (category) {
      andConditions.push({ category })
    }

    if (reportType) {
      andConditions.push({ reportType })
    }

    if (orderId && orderId.trim().length > 0) {
      andConditions.push({
        orderId: { contains: orderId.trim(), mode: "insensitive" },
      })
    }

    if (userEmail && userEmail.trim().length > 0) {
      const query = userEmail.trim()
      // Search in both reportedBy and reportedAgainst user emails
      andConditions.push({
        OR: [
          { reportedBy: { email: { contains: query, mode: "insensitive" } } },
          {
            reportedAgainst: {
              email: { contains: query, mode: "insensitive" },
            },
          },
        ],
      })
    }

    if (andConditions.length > 0) {
      where.AND = andConditions
    }

    const [reports, totalCount] = await Promise.all([
      db.orderReport.findMany({
        where,
        include: {
          order: {
            select: {
              id: true,
              productType: true,
              quantity: true,
              status: true,
              totalAmount: true,
              deliveryDate: true,
            },
          },
          reportedBy: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          reportedAgainst: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.orderReport.count({ where }),
    ])

    return { reports, totalCount }
  }

  public async getOrderReportById(reportId: string) {
    return db.orderReport.findUnique({
      where: { id: reportId },
      include: {
        order: {
          select: {
            id: true,
            productType: true,
            productSubType: true,
            quantity: true,
            status: true,
            totalAmount: true,
            deliveryDate: true,
            deliveryProvince: true,
            deliveryDistrict: true,
            deliveryTehsil: true,
            deliveryLocation: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        reportedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        reportedAgainst: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        statusHistory: {
          include: {
            changedBy: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    })
  }

  public async assignOrderReport(reportId: string, assignedToId: string) {
    return db.orderReport.update({
      where: { id: reportId },
      data: {
        assignedToId,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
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

  public async updateOrderReportStatus(
    reportId: string,
    status: ReportStatus,
    changedById: string
  ) {
    // Get current status before update
    const currentReport = await db.orderReport.findUnique({
      where: { id: reportId },
      select: { status: true },
    })

    if (!currentReport) {
      throw new Error("Report not found")
    }

    // Update report status and create status history in a transaction
    return db.$transaction(async (tx) => {
      // Update the report
      const updatedReport = await tx.orderReport.update({
        where: { id: reportId },
        data: {
          status,
        },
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
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      })

      // Create status history entry if status changed
      if (currentReport.status !== status) {
        await tx.orderReportStatusHistory.create({
          data: {
            orderReportId: reportId,
            changedById,
            fromStatus: currentReport.status,
            toStatus: status,
          },
        })
      }

      return updatedReport
    })
  }
}

export const adminOrderReportsRepository = new AdminOrderReportsRepository()
