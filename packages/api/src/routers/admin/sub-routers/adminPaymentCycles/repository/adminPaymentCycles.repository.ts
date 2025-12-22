/*eslint-disable import/order, @typescript-eslint/no-unnecessary-condition */
import { CommissionPaymentStatus, db, type Prisma } from "@package/db"
import type { PaymentCyclesPaginationInput } from "../service/adminPaymentCycles.input"
import type { PaymentCycleListItem } from "../service/adminPaymentCycles.service.types"

class AdminPaymentCyclesRepository {
  public async getPaymentCycles(data: PaymentCyclesPaginationInput) {
    const { page, limit, status, sellerId } = data
    const skip = (page - 1) * limit

    const whereClause: Prisma.CommissionPaymentCycleWhereInput = {}

    // Only show pending / unpaid cycles by default (ACTIVE or OVERDUE)
    if (status) {
      whereClause.status = status
    } else {
      whereClause.status = {
        in: [
          CommissionPaymentStatus.ACTIVE,
          CommissionPaymentStatus.OVERDUE,
          CommissionPaymentStatus.PROCESSING,
        ],
      }
    }

    if (sellerId) {
      whereClause.sellerId = sellerId
    }

    const cycles = await db.commissionPaymentCycle.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        sellerId: true,
        payableAmount: true,
        status: true,
        dueDate: true,
        isNotified: true,
        notifiedDate: true,
        createdAt: true,
        seller: {
          select: {
            name: true,
            phone: true,
            countryCode: true,
          },
        },
      },
    })

    const now = new Date()
    const LATE_FEE_PER_DAY = 20 // Same constant as seller side

    return cycles.map((cycle): PaymentCycleListItem => {
      // Use EXACT same calculation as seller side to ensure consistency
      const dueDate = cycle.dueDate
      const daysDiff = Math.floor(
        (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      )
      const daysOverdue = daysDiff < 0 ? Math.abs(daysDiff) : 0
      const lateFee = daysOverdue * LATE_FEE_PER_DAY
      const isOverdue = daysOverdue > 0

      return {
        id: cycle.id,
        sellerId: cycle.sellerId,
        payableAmount: cycle.payableAmount.toString(),
        status: cycle.status,
        dueDate: cycle.dueDate,
        createdAt: cycle.createdAt,
        isNotified: cycle.isNotified,
        notifiedDate: cycle.notifiedDate,
        sellerName: cycle.seller.name,
        sellerPhone: cycle.seller.phone,
        sellerCountryCode: cycle.seller.countryCode,
        isOverdue,
        overdueDays: daysOverdue,
        lateFee,
      }
    })
  }

  public async getTotalPaymentCyclesCount(
    data: Pick<PaymentCyclesPaginationInput, "status" | "sellerId">
  ) {
    const { status, sellerId } = data

    const whereClause: Prisma.CommissionPaymentCycleWhereInput = {}

    if (status) {
      whereClause.status = status
    } else {
      whereClause.status = {
        in: [
          CommissionPaymentStatus.ACTIVE,
          CommissionPaymentStatus.OVERDUE,
          CommissionPaymentStatus.PROCESSING,
        ],
      }
    }

    if (sellerId) {
      whereClause.sellerId = sellerId
    }

    return await db.commissionPaymentCycle.count({
      where: whereClause,
    })
  }

  public async markPaymentCycleAsNotified(cycleId: string) {
    // First, check if the cycle exists and has ACTIVE status
    const existingCycle = await db.commissionPaymentCycle.findUnique({
      where: { id: cycleId },
      select: {
        id: true,
        status: true,
      },
    })

    if (!existingCycle) {
      throw new Error("Payment cycle not found")
    }

    if (existingCycle.status !== CommissionPaymentStatus.ACTIVE) {
      throw new Error(
        `Cannot mark payment cycle as notified. Status must be ACTIVE, but current status is ${existingCycle.status}`
      )
    }

    // Update the cycle to mark as notified
    const cycle = await db.commissionPaymentCycle.update({
      where: { id: cycleId },
      data: {
        isNotified: true,
        notifiedDate: new Date(),
      },
      select: {
        id: true,
        isNotified: true,
        notifiedDate: true,
      },
    })

    return cycle
  }
}

export const adminPaymentCyclesRepository = new AdminPaymentCyclesRepository()
