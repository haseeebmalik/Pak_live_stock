/* eslint-disable import/order, sort-imports */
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

  // Log raw callback data (no secrets)
  console.log("[PayFast Callback] Incoming request", {
    errCode,
    errMsg,
    transactionId,
    basketId,
    orderDate,
    validationHashPresent: !!validationHash,
    locale,
  })

  const merchantId = process.env.PAYFAST_MERCHANT_ID
  const securedKey = process.env.PAYFAST_SECURED_KEY
  const appUrl = process.env.NEXT_PUBLIC_APP_URL

  const redirectBase = appUrl ?? ""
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
  const validationString = `${basketId}|${securedKey}|${merchantId}|${errCode}`

  const calculatedHash = crypto
    .createHash("sha256")
    .update(validationString)
    .digest("hex")

  const hashMatches =
    calculatedHash.toLowerCase() === validationHash.toLowerCase()

  console.log("[PayFast Callback] Hash validation result", {
    basketId,
    errCode,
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

  const paidAt = orderDate ? new Date(orderDate) : new Date()

  await db.$transaction(async (tx) => {
    // Mark latest processing transaction for this cycle as COMPLETED
    const paymentTx = await tx.commissionPaymentTransactions.findFirst({
      where: {
        cycleId: basketId,
        status: CommissionPaymentStatus.PROCESSING,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    if (paymentTx) {
      await tx.commissionPaymentTransactions.update({
        where: { id: paymentTx.id },
        data: {
          status: CommissionPaymentStatus.COMPLETED,
          transactionId: transactionId || undefined,
          completedAt: paidAt,
        },
      })

      // Mark cycle as COMPLETED
      await tx.commissionPaymentCycle.update({
        where: { id: basketId },
        data: {
          status: CommissionPaymentStatus.COMPLETED,
        },
      })

      // Mark all PAYABLE payments in this cycle as PAID and link them to this commission payment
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
        paidAt,
      })
    } else {
      console.warn(
        "[PayFast Callback] No PROCESSING commissionPaymentTransactions found for cycle",
        {
          basketId,
        }
      )
    }
  })

  return NextResponse.redirect(`${redirectUrl}?status=success`, 302)
}
