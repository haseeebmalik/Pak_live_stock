/*eslint-disable import/order, @typescript-eslint/no-unnecessary-condition, max-params */
import { db, type Prisma } from "@package/db"
import type { ReferralPaymentsPaginationInput } from "../service/adminReferralPayments.input"
import type { ReferralPaymentListItem } from "../service/adminReferralPayments.service.types"
import { ReferralWithdrawalStatus } from "@package/db"

class AdminReferralPaymentsRepository {
  public async getReferralPayments(data: ReferralPaymentsPaginationInput) {
    const { page, limit, status, referrerId } = data
    const skip = (page - 1) * limit

    const whereClause: Prisma.ReferralWithdrawalWhereInput = {}

    if (status) {
      whereClause.status = status
    }

    if (referrerId) {
      whereClause.referrerId = referrerId
    }

    const withdrawals = await db.referralWithdrawal.findMany({
      where: whereClause,
      skip,
      take: limit,
      orderBy: {
        requestedAt: "desc",
      },
      select: {
        id: true,
        referrerId: true,
        amount: true,
        status: true,
        paymentMethod: true,
        accountNumber: true,
        accountName: true,
        qrCodeUrl: true,
        transactionId: true,
        failureReason: true,
        requestedAt: true,
        processedAt: true,
        completedAt: true,
        createdAt: true,
        referrer: {
          select: {
            name: true,
            phone: true,
            countryCode: true,
          },
        },
        earnings: {
          select: {
            id: true,
          },
        },
      },
    })

    return withdrawals.map(
      (withdrawal): ReferralPaymentListItem => ({
        id: withdrawal.id,
        referrerId: withdrawal.referrerId,
        amount: withdrawal.amount.toString(),
        status: withdrawal.status,
        paymentMethod: withdrawal.paymentMethod,
        accountNumber: withdrawal.accountNumber,
        accountName: withdrawal.accountName,
        qrCodeUrl: withdrawal.qrCodeUrl,
        transactionId: withdrawal.transactionId,
        failureReason: withdrawal.failureReason,
        requestedAt: withdrawal.requestedAt,
        processedAt: withdrawal.processedAt,
        completedAt: withdrawal.completedAt,
        createdAt: withdrawal.createdAt,
        referrerName: withdrawal.referrer.name,
        referrerPhone: withdrawal.referrer.phone,
        referrerCountryCode: withdrawal.referrer.countryCode,
        earningsCount: withdrawal.earnings.length,
      })
    )
  }

  public async getTotalReferralPaymentsCount(
    data: Pick<ReferralPaymentsPaginationInput, "status" | "referrerId">
  ) {
    const { status, referrerId } = data

    const whereClause: Prisma.ReferralWithdrawalWhereInput = {}

    if (status) {
      whereClause.status = status
    }

    if (referrerId) {
      whereClause.referrerId = referrerId
    }

    return await db.referralWithdrawal.count({
      where: whereClause,
    })
  }

  public async updateReferralPaymentStatus(
    withdrawalId: string,
    status: ReferralWithdrawalStatus,
    transactionId?: string,
    failureReason?: string
  ) {
    // First, check if the withdrawal exists
    const existingWithdrawal = await db.referralWithdrawal.findUnique({
      where: { id: withdrawalId },
      select: {
        id: true,
        status: true,
      },
    })

    if (!existingWithdrawal) {
      throw new Error("Referral withdrawal not found")
    }

    // Validate status transitions
    const currentStatus = existingWithdrawal.status
    const validTransitions: Record<
      ReferralWithdrawalStatus,
      ReferralWithdrawalStatus[]
    > = {
      [ReferralWithdrawalStatus.PENDING]: [
        ReferralWithdrawalStatus.PROCESSING,
        ReferralWithdrawalStatus.CANCELLED,
      ],
      [ReferralWithdrawalStatus.PROCESSING]: [
        ReferralWithdrawalStatus.COMPLETED,
        ReferralWithdrawalStatus.FAILED,
      ],
      [ReferralWithdrawalStatus.COMPLETED]: [],
      [ReferralWithdrawalStatus.FAILED]: [ReferralWithdrawalStatus.PROCESSING],
      [ReferralWithdrawalStatus.CANCELLED]: [],
    }

    if (!validTransitions[currentStatus]?.includes(status)) {
      throw new Error(
        `Invalid status transition from ${currentStatus} to ${status}`
      )
    }

    // Prepare update data
    const updateData: Prisma.ReferralWithdrawalUpdateInput = {
      status,
    }

    // Set processedAt when moving to PROCESSING
    if (status === ReferralWithdrawalStatus.PROCESSING) {
      updateData.processedAt = new Date()
    }

    // Set completedAt when moving to COMPLETED
    if (status === ReferralWithdrawalStatus.COMPLETED) {
      updateData.completedAt = new Date()
      if (currentStatus !== ReferralWithdrawalStatus.PROCESSING) {
        updateData.processedAt = new Date()
      }
    }

    // Set transactionId if provided
    if (transactionId) {
      updateData.transactionId = transactionId
    }

    // Set failureReason if provided or when status is FAILED
    if (failureReason) {
      updateData.failureReason = failureReason
    } else if (status === ReferralWithdrawalStatus.FAILED) {
      updateData.failureReason = "Payment processing failed"
    }

    // Clear failureReason when moving away from FAILED status
    if (
      status !== ReferralWithdrawalStatus.FAILED &&
      currentStatus === ReferralWithdrawalStatus.FAILED
    ) {
      updateData.failureReason = null
    }

    const withdrawal = await db.referralWithdrawal.update({
      where: { id: withdrawalId },
      data: updateData,
      select: {
        id: true,
        status: true,
        transactionId: true,
        failureReason: true,
        processedAt: true,
        completedAt: true,
        updatedAt: true,
      },
    })

    return withdrawal
  }
}

export const adminReferralPaymentsRepository =
  new AdminReferralPaymentsRepository()
