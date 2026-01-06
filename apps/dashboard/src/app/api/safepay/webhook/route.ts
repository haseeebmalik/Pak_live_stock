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
 * - Verifies webhook signature using HMAC SHA512
 * - Only processes webhooks with valid signatures
 * - Uses timing-safe comparison to prevent timing attacks
 */
export async function POST(req: Request) {
  // Log immediately when endpoint is hit
  const timestamp = new Date().toISOString()
  console.log(`🔔 [SafePay Webhook] POST request received at ${timestamp}`)
  console.log(`🔔 [SafePay Webhook] URL: ${req.url}`)
  console.log(`🔔 [SafePay Webhook] Headers:`, {
    "x-sfpy-signature": req.headers.get("X-SFPY-SIGNATURE")
      ? "present"
      : "missing",
    "x-safepay-signature": req.headers.get("x-safepay-signature")
      ? "present"
      : "missing",
    "content-type": req.headers.get("content-type"),
    "user-agent": req.headers.get("user-agent"),
  })

  try {
    // Get the signature from headers
    // According to Safepay docs, the signature header may be "X-SFPY-SIGNATURE" or "x-safepay-signature"
    const signature =
      req.headers.get("X-SFPY-SIGNATURE") ||
      req.headers.get("x-safepay-signature")

    if (!signature) {
      console.error(`❌ [SafePay Webhook] Missing signature at ${timestamp}`)
      console.error(
        `❌ [SafePay Webhook] All headers:`,
        Object.fromEntries(req.headers.entries())
      )
      return NextResponse.json({ error: "Missing signature" }, { status: 401 })
    }

    // Log signature details for debugging
    console.log(`🔐 [SafePay Webhook] Signature details:`, {
      length: signature.length,
      preview:
        signature.substring(0, 30) + (signature.length > 30 ? "..." : ""),
      isHex: /^[0-9a-fA-F]+$/.test(signature.trim()),
      isBase64: /^[A-Za-z0-9+/=]+$/.test(signature.trim()),
    })

    // Get the raw body as text for signature verification
    // This is critical - the signature must be verified against the raw body,
    // not the JSON-parsed object, to match Safepay's signature computation
    // In Next.js, we use req.text() to get the raw body as a string
    const rawBody = await req.text()

    if (!rawBody) {
      console.error("❌ [SafePay Webhook] Empty request body")
      return NextResponse.json({ error: "Empty request body" }, { status: 400 })
    }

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

    // Log full payload structure for debugging
    console.log(
      "📥 [SafePay] Full webhook payload:",
      JSON.stringify(payload, null, 2)
    )

    // Process the webhook with raw body for signature verification
    await safePayService.processWebhook({
      payload,
      signature,
      rawBody, // Pass raw body for proper signature verification
    })

    console.log(`✅ [SafePay Webhook] Successfully processed at ${timestamp}`)
    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    const errorTimestamp = new Date().toISOString()
    console.error(`❌ [SafePay Webhook] Error at ${errorTimestamp}:`, error)
    console.error(
      `❌ [SafePay Webhook] Error stack:`,
      error instanceof Error ? error.stack : "No stack trace"
    )
    console.error(`❌ [SafePay Webhook] Error details:`, {
      message: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : typeof error,
    })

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

/**
 * GET handler for testing webhook endpoint accessibility
 * This helps verify the route is deployed and accessible
 */
export function GET() {
  const timestamp = new Date().toISOString()
  console.log(`🧪 [SafePay Webhook] GET test request at ${timestamp}`)

  return NextResponse.json({
    message: "SafePay webhook endpoint is accessible",
    timestamp,
    note: "This endpoint only accepts POST requests from SafePay. Use POST with proper signature for actual webhooks.",
  })
}
