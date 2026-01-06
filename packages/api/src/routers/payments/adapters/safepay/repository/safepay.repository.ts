/*eslint-disable max-params*/
import { db } from "@package/db"
import { CommissionPaymentStatus } from "@package/db"
import { TRPCError } from "@trpc/server"

import type {
  CreateSellerCommissionPaymentArgs,
  UpdatePaymentStatusArgs,
} from "../types/safepay.types"

class SafePayRepository {
  /**
   * Delete pending payment records for a cycle
   * Only deletes PROCESSING and ACTIVE status payments to keep database clean
   * Preserves COMPLETED, FAILED, and CANCELLED for audit purposes
   *
   * This ensures:
   * - Only one active payment attempt at a time
   * - Failed and cancelled payments are preserved for audit
   * - Users can retry after failed/cancelled payments
   */
  public async deletePendingPaymentsForCycle(
    cycleId: string,
    sellerId: string
  ): Promise<number> {
    try {
      const result = await db.commissionPaymentTransactions.deleteMany({
        where: {
          cycleId,
          sellerId,
          paymentMethod: "SAFEPAY",
          status: {
            in: [
              CommissionPaymentStatus.PROCESSING,
              CommissionPaymentStatus.ACTIVE,
            ],
          },
        },
      })

      if (result.count > 0) {
        console.log("🗑️ [SafePay] Deleted pending payment records:", {
          cycleId,
          count: result.count,
          note: "PROCESSING/ACTIVE payments deleted, FAILED/CANCELLED preserved for audit",
        })
      }

      return result.count
    } catch (error) {
      console.error("Error deleting pending payments:", error)
      // Don't throw - if deletion fails, we can still create a new payment
      return 0
    }
  }

  /**
   * Create a new seller commission payment record for a payment cycle
   *
   * This method will:
   * 1. Check if payment is already COMPLETED (prevent duplicate completed payments)
   * 2. Delete any existing PROCESSING/ACTIVE payments to keep database clean
   * 3. Create a new payment record with fresh checkout URL
   */
  public async createSellerCommissionPayment(
    args: CreateSellerCommissionPaymentArgs
  ) {
    const {
      cycleId,
      sellerId,
      baseAmount,
      lateFee,
      totalAmount,
      daysOverdue,
      safepayTracker,
      safepayToken,
      checkoutUrl,
      ipAddress,
      userAgent,
    } = args

    try {
      // Check if payment is already completed (prevent duplicate completed payments)
      const completedPayment = await db.commissionPaymentTransactions.findFirst(
        {
          where: {
            cycleId,
            sellerId,
            paymentMethod: "SAFEPAY",
            status: CommissionPaymentStatus.COMPLETED,
          },
        }
      )

      if (completedPayment) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Payment already completed for this cycle",
        })
      }

      // Delete any existing PROCESSING or ACTIVE payments to keep database clean
      // This ensures we only have one active payment attempt at a time
      // FAILED and CANCELLED payments are preserved for audit purposes and allow retry
      const deletedCount = await this.deletePendingPaymentsForCycle(
        cycleId,
        sellerId
      )

      // Check if there are any FAILED or CANCELLED payments (for logging)
      const failedOrCancelledPayments =
        await db.commissionPaymentTransactions.findMany({
          where: {
            cycleId,
            sellerId,
            paymentMethod: "SAFEPAY",
            status: {
              in: [
                CommissionPaymentStatus.FAILED,
                CommissionPaymentStatus.CANCELLED,
              ],
            },
          },
          select: { id: true, status: true },
        })

      if (deletedCount > 0) {
        console.log(
          "🧹 [SafePay] Cleaned up pending payments before creating new one:",
          {
            cycleId,
            deletedCount,
            hasFailedOrCancelled: failedOrCancelledPayments.length > 0,
            failedOrCancelledCount: failedOrCancelledPayments.length,
          }
        )
      } else if (failedOrCancelledPayments.length > 0) {
        console.log(
          "🔄 [SafePay] Creating new payment after failed/cancelled payment:",
          {
            cycleId,
            previousAttempts: failedOrCancelledPayments.length,
            statuses: failedOrCancelledPayments.map((p) => p.status),
          }
        )
      }

      // Create new payment record
      const payment = await db.commissionPaymentTransactions.create({
        data: {
          sellerId,
          cycleId,
          baseAmount,
          lateFee,
          totalAmount,
          daysOverdue,
          status: CommissionPaymentStatus.PROCESSING, // Starts as PROCESSING
          paymentMethod: "SAFEPAY",
          safepayTracker,
          safepayToken,
          checkoutUrl,
          ipAddress,
          userAgent,
        },
      })

      return payment
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create payment record",
        cause: error,
      })
    }
  }

  /**
   * Get payment by tracker
   */
  public async getPaymentByTracker(tracker: string) {
    try {
      const payment = await db.commissionPaymentTransactions.findUnique({
        where: { safepayTracker: tracker },
        include: {
          cycle: {
            select: {
              id: true,
              sellerId: true,
              payableAmount: true,
              status: true,
              dueDate: true,
            },
          },
          seller: {
            select: {
              id: true,
              email: true,
              phone: true,
              name: true,
            },
          },
        },
      })

      return payment
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch payment",
        cause: error,
      })
    }
  }

  /**
   * Get payment by cycle ID (seller commission payment)
   */
  public async getPaymentByCycleId(cycleId: string) {
    try {
      const payment = await db.commissionPaymentTransactions.findFirst({
        where: {
          cycleId,
          paymentMethod: "SAFEPAY",
        },
        include: {
          cycle: {
            select: {
              id: true,
              sellerId: true,
              payableAmount: true,
              status: true,
              dueDate: true,
            },
          },
          seller: {
            select: {
              id: true,
              email: true,
              phone: true,
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      })

      return payment
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch payment",
        cause: error,
      })
    }
  }

  /**
   * Update payment status
   */
  public async updatePaymentStatus(args: UpdatePaymentStatusArgs) {
    const { tracker, status, transactionId, webhookData } = args

    try {
      const payment = await db.commissionPaymentTransactions.update({
        where: { safepayTracker: tracker },
        data: {
          status: status as CommissionPaymentStatus,
          transactionId,
          completedAt: status === "COMPLETED" ? new Date() : undefined,
          webhookReceived: true,
          webhookData,
          updatedAt: new Date(),
        },
      })

      return payment
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to update payment status",
        cause: error,
      })
    }
  }

  /**
   * Mark payment as completed and update related Payment records
   */
  public async markPaymentCompleted(
    tracker: string,
    transactionId: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    webhookData?: any
  ) {
    try {
      // Get the payment with cycle and payments
      const commissionPayment =
        await db.commissionPaymentTransactions.findUnique({
          where: { safepayTracker: tracker },
          include: {
            cycle: {
              include: {
                payments: true,
              },
            },
          },
        })

      if (!commissionPayment) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment not found",
        })
      }

      // Use transaction to ensure atomicity
      const result = await db.$transaction(async (tx) => {
        // Update commission payment status
        const updatedPayment = await tx.commissionPaymentTransactions.update({
          where: { safepayTracker: tracker },
          data: {
            status: CommissionPaymentStatus.COMPLETED,
            transactionId,
            completedAt: new Date(),
            webhookReceived: true,
            webhookData,
            updatedAt: new Date(),
          },
        })

        // Update all Payment records linked to this commission payment
        // Mark them as PAID and link them to this commission payment
        await tx.payment.updateMany({
          where: {
            cycleId: commissionPayment.cycleId,
            status: "PAYABLE",
          },
          data: {
            status: "PAID",
            commissionPaymentId: updatedPayment.id,
            paidAt: new Date(),
          },
        })

        // Update the payment cycle status to COMPLETED
        await tx.commissionPaymentCycle.update({
          where: { id: commissionPayment.cycleId },
          data: {
            status: CommissionPaymentStatus.COMPLETED,
            updatedAt: new Date(),
          },
        })

        return updatedPayment
      })

      return result
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to mark payment as completed",
        cause: error,
      })
    }
  }

  /**
   * Mark payment as failed
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public async markPaymentFailed(tracker: string, webhookData?: any) {
    try {
      const payment = await db.commissionPaymentTransactions.update({
        where: { safepayTracker: tracker },
        data: {
          status: CommissionPaymentStatus.FAILED,
          webhookReceived: true,
          webhookData,
          updatedAt: new Date(),
        },
      })

      return payment
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to mark payment as failed",
        cause: error,
      })
    }
  }

  /**
   * Create refund record
   */
  public async createRefund(
    tracker: string,
    refundTransactionId: string,
    refundReason: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    webhookData?: any
  ) {
    try {
      const payment = await db.commissionPaymentTransactions.update({
        where: { safepayTracker: tracker },
        data: {
          status: CommissionPaymentStatus.CANCELLED, // Use CANCELLED for refunded payments
          refundReason,
          refundedAt: new Date(),
          refundTransactionId,
          webhookData,
          updatedAt: new Date(),
        },
      })

      return payment
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create refund record",
        cause: error,
      })
    }
  }

  /**
   * Get all commission payments for a seller
   */
  public async getPaymentsBySellerId(sellerId: string) {
    try {
      const payments = await db.commissionPaymentTransactions.findMany({
        where: {
          sellerId,
          paymentMethod: "SAFEPAY",
        },
        include: {
          cycle: {
            select: {
              id: true,
              payableAmount: true,
              dueDate: true,
              status: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      })

      return payments
    } catch (error) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch payments",
        cause: error,
      })
    }
  }
}

export const safePayRepository = new SafePayRepository()
