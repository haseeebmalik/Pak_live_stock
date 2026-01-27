/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition, no-nested-ternary */
import { NextResponse } from "next/server"
import crypto from "crypto"

import { CommissionPaymentStatus, PaymentStatus, db } from "@package/db"

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)

  const errCode = url.searchParams.get("err_code") ?? ""
  const errMsg = url.searchParams.get("err_msg") ?? ""
  const transactionId = url.searchParams.get("transaction_id") ?? ""
  const basketId = url.searchParams.get("basket_id") ?? ""
  const orderDate = url.searchParams.get("order_date") ?? ""
  const validationHash = url.searchParams.get("validation_hash") ?? ""
  const locale = url.searchParams.get("locale") ?? "en"
  const transactionAmount = url.searchParams.get("transaction_amount") ?? ""
  const merchantAmount = url.searchParams.get("merchant_amount") ?? ""

  // Capture all PayFast callback parameters as JSON for debugging
  const payfastResponse: Record<string, string> = {}
  url.searchParams.forEach((value, key) => {
    payfastResponse[key] = value
  })

  // Log raw callback data (no secrets) - log all parameters for debugging
  console.log("[PayFast Callback] Incoming request", {
    errCode,
    errMsg,
    transactionId,
    basketId,
    orderDate,
    validationHashPresent: !!validationHash,
    transactionAmount,
    merchantAmount,
    locale,
    // Log all callback parameters to see what PayFast is sending
    allParams: Object.keys(payfastResponse).filter(
      (key) =>
        !key.toLowerCase().includes("key") &&
        !key.toLowerCase().includes("secret")
    ),
  })

  const merchantId = process.env.PAYFAST_MERCHANT_ID
  const securedKey = process.env.PAYFAST_SECURED_KEY
  const appUrl = process.env.NEXT_PUBLIC_APP_URL

  // Construct redirect URL properly (handle trailing slashes)
  const redirectBase = appUrl?.trim().replace(/\/+$/, "") ?? ""
  const redirectUrl = `${redirectBase}/${locale}/service-fee/transactions`

  if (!merchantId || !securedKey || !appUrl) {
    console.error("[PayFast Callback] Missing PAYFAST env configuration", {
      hasMerchantId: !!merchantId,
      hasSecuredKey: !!securedKey,
      appUrl,
    })
    return NextResponse.redirect(`${redirectUrl}?status=config_error`, 302)
  }

  // Validate hash: basketId|secured_key|merchant_id|err_code
  // PayFast uses the standard format: basket_id|secured_key|merchant_id|err_code
  // Trim all values to remove any whitespace that might cause hash mismatch
  const cleanBasketId = basketId.trim()
  const cleanMerchantId = merchantId.trim()
  const cleanErrCode = errCode.trim()
  const cleanSecuredKey = securedKey.trim()

  // Standard format from PayFast documentation: basket_id|secured_key|merchant_id|err_code
  const validationString = `${cleanBasketId}|${cleanSecuredKey}|${cleanMerchantId}|${cleanErrCode}`

  const calculatedHash = crypto
    .createHash("sha256")
    .update(validationString)
    .digest("hex")

  const hashMatches =
    calculatedHash.toLowerCase() === validationHash.toLowerCase()

  // Log hash validation result for debugging
  console.log("[PayFast Callback] Hash validation result", {
    basketId: cleanBasketId,
    merchantId: cleanMerchantId,
    errCode: cleanErrCode,
    validationString,
    calculatedHash,
    receivedHash: validationHash,
    hashMatches,
  })

  if (!hashMatches) {
    if (basketId) {
      await db.commissionPaymentTransactions.updateMany({
        where: {
          cycleId: basketId,
          status: CommissionPaymentStatus.PROCESSING,
        },
        data: {
          status: CommissionPaymentStatus.FAILED,
          failureReason: "Hash mismatch from PayFast callback",
          transactionId: transactionId || undefined,
          payfastResponseJson: payfastResponse,
        },
      })
    }

    console.warn("[PayFast Callback] Hash mismatch, marking FAILED", {
      basketId,
      transactionId,
    })

    return NextResponse.redirect(`${redirectUrl}?status=hash_error`, 302)
  }

  // Treat codes 000 / 00 as success
  const isSuccess = errCode === "000" || errCode === "00"

  if (!basketId) {
    console.warn("[PayFast Callback] Missing basketId/cycleId in callback", {
      errCode,
      transactionId,
    })
    return NextResponse.redirect(`${redirectUrl}?status=missing_cycle`, 302)
  }

  if (!isSuccess) {
    await db.commissionPaymentTransactions.updateMany({
      where: {
        cycleId: basketId,
        status: CommissionPaymentStatus.PROCESSING,
      },
      data: {
        status: CommissionPaymentStatus.FAILED,
        failureReason: errMsg || `Error code ${errCode}`,
        transactionId: transactionId || undefined,
        payfastResponseJson: payfastResponse,
      },
    })

    console.warn("[PayFast Callback] Payment marked FAILED", {
      basketId,
      errCode,
      errMsg,
      transactionId,
    })

    return NextResponse.redirect(`${redirectUrl}?status=failed`, 302)
  }

  // SECURITY CHECK 1: Check if transaction_id was already processed (prevent replay attacks)
  if (transactionId) {
    const existingTransaction =
      await db.commissionPaymentTransactions.findFirst({
        where: {
          transactionId,
          status: CommissionPaymentStatus.COMPLETED,
        },
      })

    if (existingTransaction) {
      console.warn(
        "[PayFast Callback] Duplicate transaction_id detected (replay attack attempt)",
        {
          transactionId,
          basketId,
          existingTransactionId: existingTransaction.id,
        }
      )
      // Transaction already processed - redirect to success (idempotent)
      return NextResponse.redirect(`${redirectUrl}?status=success`, 302)
    }
  }

  // SECURITY CHECK 2: Validate cycle exists and is in correct state
  const cycle = await db.commissionPaymentCycle.findUnique({
    where: { id: basketId },
    include: {
      commissionPayments: {
        where: {
          status: CommissionPaymentStatus.PROCESSING,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
      },
    },
  })

  if (!cycle) {
    console.warn("[PayFast Callback] Cycle not found", { basketId })
    return NextResponse.redirect(`${redirectUrl}?status=invalid_cycle`, 302)
  }

  // CRITICAL: Check if cycle is already COMPLETED (prevent double charging)
  if (cycle.status === CommissionPaymentStatus.COMPLETED) {
    console.warn(
      "[PayFast Callback] Cycle is already COMPLETED - preventing double charge",
      {
        basketId,
        transactionId,
      }
    )
    // Payment already completed - redirect to success (idempotent)
    return NextResponse.redirect(`${redirectUrl}?status=success`, 302)
  }

  // SECURITY CHECK 3: Verify cycle is in a valid state (ACTIVE or PROCESSING)
  if (
    cycle.status !== CommissionPaymentStatus.ACTIVE &&
    cycle.status !== CommissionPaymentStatus.PROCESSING
  ) {
    console.warn("[PayFast Callback] Cycle is not in valid state for payment", {
      basketId,
      cycleStatus: cycle.status,
    })
    return NextResponse.redirect(
      `${redirectUrl}?status=invalid_cycle_state`,
      302
    )
  }

  // SECURITY CHECK 4: Verify there's a PROCESSING transaction for this cycle
  const paymentTx = cycle.commissionPayments[0]
  if (!paymentTx) {
    console.warn(
      "[PayFast Callback] No PROCESSING transaction found for cycle",
      {
        basketId,
        cycleStatus: cycle.status,
      }
    )
    return NextResponse.redirect(
      `${redirectUrl}?status=no_processing_transaction`,
      302
    )
  }

  // SECURITY CHECK 5: Validate transaction amount matches our records
  if (transactionAmount || merchantAmount) {
    const expectedAmount = Number(paymentTx.totalAmount)
    const receivedAmount = merchantAmount
      ? Number(merchantAmount)
      : transactionAmount
        ? Number(transactionAmount)
        : null

    if (
      receivedAmount !== null &&
      Math.abs(expectedAmount - receivedAmount) > 0.01
    ) {
      console.warn("[PayFast Callback] Amount mismatch", {
        basketId,
        expectedAmount,
        receivedAmount,
        transactionAmount,
        merchantAmount,
        paymentTxId: paymentTx.id,
      })

      await db.commissionPaymentTransactions.update({
        where: { id: paymentTx.id },
        data: {
          status: CommissionPaymentStatus.FAILED,
          failureReason: "Transaction amount mismatch",
          transactionId: transactionId || undefined,
          payfastResponseJson: payfastResponse,
        },
      })

      return NextResponse.redirect(`${redirectUrl}?status=amount_mismatch`, 302)
    }
  }

  // Parse payment date from PayFast callback
  // Note: order_date is when PayFast processed the payment, not when the order was created
  // Users can pay anytime within their due date (which may be days), so we don't validate age
  const paidAt = orderDate ? new Date(orderDate) : new Date()

  // SECURITY CHECK 7: Double-check transaction is still in PROCESSING state (prevent race conditions)
  // This ensures no other process has already completed it
  const currentPaymentTx = await db.commissionPaymentTransactions.findUnique({
    where: { id: paymentTx.id },
  })

  if (!currentPaymentTx) {
    console.error("[PayFast Callback] Payment transaction not found", {
      paymentTxId: paymentTx.id,
      basketId,
    })
    return NextResponse.redirect(
      `${redirectUrl}?status=transaction_not_found`,
      302
    )
  }

  if (currentPaymentTx.status !== CommissionPaymentStatus.PROCESSING) {
    console.warn(
      "[PayFast Callback] Payment transaction is not in PROCESSING state (already processed?)",
      {
        paymentTxId: paymentTx.id,
        currentStatus: currentPaymentTx.status,
        basketId,
      }
    )
    // If already completed, redirect to success (idempotent)
    if (currentPaymentTx.status === CommissionPaymentStatus.COMPLETED) {
      return NextResponse.redirect(`${redirectUrl}?status=success`, 302)
    }
    // Otherwise, it's failed or in another state
    return NextResponse.redirect(
      `${redirectUrl}?status=invalid_transaction_state`,
      302
    )
  }

  // All security checks passed - process the payment
  let shouldRedirectToSuccess = false
  let alreadyCompleted = false

  await db.$transaction(async (tx) => {
    // SECURITY: Use update with WHERE clause to ensure it's still PROCESSING (atomic check)
    const updated = await tx.commissionPaymentTransactions.updateMany({
      where: {
        id: paymentTx.id,
        status: CommissionPaymentStatus.PROCESSING, // Only update if still PROCESSING
      },
      data: {
        status: CommissionPaymentStatus.COMPLETED,
        transactionId: transactionId || undefined,
        completedAt: paidAt,
        payfastResponseJson: payfastResponse,
      },
    })

    if (updated.count === 0) {
      // Transaction was already processed by another request
      console.warn(
        "[PayFast Callback] Transaction was already processed (race condition prevented)",
        {
          paymentTxId: paymentTx.id,
          basketId,
        }
      )
      shouldRedirectToSuccess = true
      return
    }

    // CRITICAL: Double-check cycle is not already COMPLETED before updating
    // This prevents double charging if another callback already completed it
    const currentCycle = await tx.commissionPaymentCycle.findUnique({
      where: { id: basketId },
      select: { status: true },
    })

    if (
      !currentCycle ||
      currentCycle.status === CommissionPaymentStatus.COMPLETED
    ) {
      console.warn(
        "[PayFast Callback] Cycle already COMPLETED - reverting transaction update to prevent double charge",
        {
          basketId,
          paymentTxId: paymentTx.id,
          transactionId,
          currentStatus: currentCycle?.status,
        }
      )

      // Revert the transaction update since cycle is already completed
      await tx.commissionPaymentTransactions.update({
        where: { id: paymentTx.id },
        data: {
          status: CommissionPaymentStatus.PROCESSING, // Revert back
          transactionId: null, // Clear transaction ID
          completedAt: null, // Clear completed date
        },
      })

      alreadyCompleted = true
      shouldRedirectToSuccess = true
      return
    }

    // Mark cycle as COMPLETED (only if not already completed)
    await tx.commissionPaymentCycle.updateMany({
      where: {
        id: basketId,
        status: {
          not: CommissionPaymentStatus.COMPLETED, // Only update if not already COMPLETED
        },
      },
      data: {
        status: CommissionPaymentStatus.COMPLETED,
      },
    })

    // Mark all PAYABLE payments in this cycle as PAID and link them to this commission payment
    // Only if cycle was successfully marked as COMPLETED
    if (!alreadyCompleted) {
      await tx.payment.updateMany({
        where: {
          cycleId: basketId,
          status: PaymentStatus.PAYABLE,
        },
        data: {
          status: PaymentStatus.PAID,
          paidAt,
          commissionPaymentId: paymentTx.id,
        },
      })

      console.log("[PayFast Callback] Payment and cycle marked COMPLETED", {
        basketId,
        commissionPaymentId: paymentTx.id,
        transactionId,
        paidAt,
        sellerId: cycle.sellerId,
      })
    }
  })

  // Redirect based on outcome
  if (shouldRedirectToSuccess || alreadyCompleted) {
    return NextResponse.redirect(`${redirectUrl}?status=success`, 302)
  }

  return NextResponse.redirect(`${redirectUrl}?status=success`, 302)
}
