/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition, no-nested-ternary */
import { NextResponse } from "next/server"
import crypto from "crypto"

import { CommissionPaymentStatus, PaymentStatus, db } from "@package/db"

/** App base URL; in production uses app. subdomain (dashboard). */
function getAppBaseUrl(): string {
  let appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ""
  if (appUrl && process.env.NEXT_PUBLIC_APP_ENV === "production") {
    const url = new URL(appUrl)
    url.hostname = `app.${url.hostname}`
    appUrl = url.toString()
  }
  return appUrl.trim().replace(/\/+$/, "")
}

// Helper function to extract PayFast parameters from request
async function extractPayFastParams(
  request: Request
): Promise<Record<string, string>> {
  const url = new URL(request.url)
  const payfastResponse: Record<string, string> = {}

  // Handle both GET (query params) and POST (form data) methods
  if (request.method === "POST") {
    try {
      const formData = await request.formData()
      formData.forEach((value, key) => {
        payfastResponse[key] = value.toString()
      })
    } catch (error) {
      console.error("[PayFast Callback] Error parsing POST form data:", error)
      // Fallback to query params if form data parsing fails
      url.searchParams.forEach((value, key) => {
        payfastResponse[key] = value
      })
    }
  } else {
    // GET method - use query parameters
    url.searchParams.forEach((value, key) => {
      payfastResponse[key] = value
    })
  }

  return payfastResponse
}

// Helper function to process PayFast payment (returns status, no redirect)
// This is used by POST (IPN) handler
async function processPayFastPayment(
  payfastResponse: Record<string, string>
): Promise<{ success: boolean; status: string }> {
  const errCode = payfastResponse.err_code ?? ""
  const errMsg = payfastResponse.err_msg ?? ""
  const transactionId = payfastResponse.transaction_id ?? ""
  const basketId = payfastResponse.basket_id ?? ""
  const orderDate = payfastResponse.order_date ?? ""
  const validationHash = payfastResponse.validation_hash ?? ""
  const transactionAmount = payfastResponse.transaction_amount ?? ""
  const merchantAmount = payfastResponse.merchant_amount ?? ""

  // Log raw callback data (no secrets) - log all parameters for debugging
  console.log("[PayFast Callback] Processing payment", {
    errCode,
    errMsg,
    transactionId,
    basketId,
    orderDate,
    validationHashPresent: !!validationHash,
    transactionAmount,
    merchantAmount,
    // Log all callback parameters to see what PayFast is sending
    allParams: Object.keys(payfastResponse).filter(
      (key) =>
        !key.toLowerCase().includes("key") &&
        !key.toLowerCase().includes("secret")
    ),
  })

  const merchantId = process.env.PAYFAST_MERCHANT_ID
  const securedKey = process.env.PAYFAST_SECURED_KEY

  if (!merchantId || !securedKey) {
    console.error("[PayFast Callback] Missing PAYFAST env configuration", {
      hasMerchantId: !!merchantId,
      hasSecuredKey: !!securedKey,
    })
    return { success: false, status: "config_error" }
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

    return { success: false, status: "hash_error" }
  }

  // Treat codes 000 / 00 as success
  const isSuccess = errCode === "000" || errCode === "00"

  if (!basketId) {
    console.warn("[PayFast Callback] Missing basketId/cycleId in callback", {
      errCode,
      transactionId,
    })
    return { success: false, status: "missing_cycle" }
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

    return { success: false, status: "failed" }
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
      // Transaction already processed - return success (idempotent)
      return { success: true, status: "success" }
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
    return { success: false, status: "invalid_cycle" }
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
    // Payment already completed - return success (idempotent)
    return { success: true, status: "success" }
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
    return { success: false, status: "invalid_cycle_state" }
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
    return { success: false, status: "no_processing_transaction" }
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

      return { success: false, status: "amount_mismatch" }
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
    return { success: false, status: "transaction_not_found" }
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
    // If already completed, return success (idempotent)
    if (currentPaymentTx.status === CommissionPaymentStatus.COMPLETED) {
      return { success: true, status: "success" }
    }
    // Otherwise, it's failed or in another state
    return { success: false, status: "invalid_transaction_state" }
  }

  // All security checks passed - process the payment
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
      alreadyCompleted = true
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

  // Return success status
  return { success: true, status: "success" }
}

// POST method handler (official PayFast IPN webhook)
// This endpoint receives POST requests from PayFast after payment processing
// It processes the payment and returns HTTP 200 to acknowledge receipt
// If payment is already processed, it returns 200 immediately (idempotent)
export async function POST(request: Request): Promise<Response> {
  try {
    const payfastResponse = await extractPayFastParams(request)
    const result = await processPayFastPayment(payfastResponse)

    // PayFast requires HTTP 200 response to acknowledge IPN receipt
    // This ensures PayFast knows we received and processed the notification
    // PayFast will retry if they don't receive 200
    //
    // Note: If payment was already processed (duplicate IPN), processPayFastPayment
    // returns early with { success: true, status: "success" } and we still return 200
    // This is idempotent - safe to receive the same IPN multiple times
    // Check logs for "already COMPLETED" or "Duplicate transaction_id" messages
    console.log("[PayFast Callback] IPN processed", {
      success: result.success,
      status: result.status,
      basketId: payfastResponse.basket_id,
      transactionId: payfastResponse.transaction_id,
    })

    return new NextResponse("OK", { status: 200 })
  } catch (error) {
    console.error("[PayFast Callback] Error processing IPN", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    // Still return 200 to prevent PayFast from retrying on system errors
    // Log the error for investigation
    return new NextResponse("OK", { status: 200 })
  }
}

// GET method handler (for SUCCESS_URL/FAILURE_URL redirects from PayFast)
// PayFast redirects user here with query parameters after payment
// This processes payment as a backup (IPN POST is primary) and redirects to frontend
export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url)
    const redirectType = url.searchParams.get("redirect") // "success" or "failure" from SUCCESS_URL/FAILURE_URL

    const payfastResponse = await extractPayFastParams(request)

    // Process payment (this is idempotent - safe to call multiple times)
    // If IPN already processed it, this will detect duplicate and return success
    const result = await processPayFastPayment(payfastResponse)

    // Redirect to frontend with appropriate status
    const redirectBase = getAppBaseUrl()
    const locale =
      payfastResponse.locale ?? url.searchParams.get("locale") ?? "en"
    const redirectUrl = `${redirectBase}/${locale}/service-fee/transactions`

    // Use redirect type from URL if available, otherwise use result status
    const status =
      redirectType === "success"
        ? "success"
        : redirectType === "failure"
          ? "failed"
          : result.status

    console.log("[PayFast Callback] GET redirect processed", {
      redirectType,
      resultStatus: result.status,
      finalStatus: status,
      basketId: payfastResponse.basket_id,
    })

    return NextResponse.redirect(`${redirectUrl}?status=${status}`, 302)
  } catch (error) {
    console.error("[PayFast Callback] Error processing GET request", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })

    const redirectBase = getAppBaseUrl()
    const locale = new URL(request.url).searchParams.get("locale") ?? "en"
    const redirectUrl = `${redirectBase}/${locale}/service-fee/transactions`

    return NextResponse.redirect(`${redirectUrl}?status=error`, 302)
  }
}
