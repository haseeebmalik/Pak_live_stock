import { NextResponse } from "next/server"

import { safePayService } from "../../../../../../../packages/api/src/routers/payments/adapters/safepay/service/safepay.service"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

/**
 * SafePay Webhook Handler
 *
 * This endpoint receives webhook notifications from SafePay when payment status changes.
 * It verifies the webhook signature and processes the payment accordingly.
 *
 * Security:
 * - Verifies webhook signature using HMAC SHA256
 * - Only processes webhooks with valid signatures
 * - Uses timing-safe comparison to prevent timing attacks
 */
export async function POST(req: Request) {
  try {
    // Get the signature from headers
    // According to Safepay docs, the signature header may be "X-SFPY-SIGNATURE" or "x-safepay-signature"
    const signature =
      req.headers.get("X-SFPY-SIGNATURE") ||
      req.headers.get("x-safepay-signature")

    if (!signature) {
      console.error("Missing SafePay webhook signature")
      return NextResponse.json({ error: "Missing signature" }, { status: 401 })
    }

    // Get the raw body as text for signature verification
    // This is critical - the signature must be verified against the raw body,
    // not the JSON-parsed object, to match Safepay's signature computation
    const rawBody = await req.text()

    // Parse the webhook payload
    /*eslint-disable-next-line @typescript-eslint/no-explicit-any*/
    let payload: any
    try {
      payload = JSON.parse(rawBody)
    } catch (parseError) {
      console.error("Failed to parse SafePay webhook payload:", parseError)
      return NextResponse.json(
        { error: "Invalid JSON payload" },
        { status: 400 }
      )
    }

    // Validate webhook structure
    if (!payload.type || !payload.data) {
      console.error("Invalid SafePay webhook structure:", {
        hasType: !!payload.type,
        hasData: !!payload.data,
        payloadKeys: Object.keys(payload),
      })
      return NextResponse.json(
        { error: "Invalid webhook structure" },
        { status: 400 }
      )
    }

    console.log("📥 [SafePay] Webhook received:", {
      type: payload.type,
      version: payload.version,
      tracker: payload.data?.tracker,
      state: payload.data?.state,
    })

    // Process the webhook with raw body for signature verification
    await safePayService.processWebhook({
      payload,
      signature,
      rawBody, // Pass raw body for proper signature verification
    })

    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    console.error("❌ [SafePay] Webhook error:", error)

    // According to Safepay docs, we should return 2xx status code within 10 seconds
    // to acknowledge receipt. If we return an error status, Safepay will retry.
    // For now, we return 200 to prevent retries, but log the error for investigation.
    // In production, you may want to return appropriate error codes for different scenarios.
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 200 }
    )
  }
}
