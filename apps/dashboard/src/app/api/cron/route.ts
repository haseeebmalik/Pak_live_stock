import { sellerRepository } from "@package/api"
import { NextResponse } from "next/server"

/**
 * Cron job to auto-deliver orders that have been confirmed for more than 24 hours
 * Runs every 8 hours (configured in vercel.json)
 *
 * This function:
 * 1. Finds orders that are confirmed or beyond but not yet delivered
 * 2. Checks if they were confirmed more than 24 hours ago (via activities)
 * 3. Marks them as delivered one by one using transactions
 * 4. Handles timeout gracefully - processed orders are committed, only in-progress order is rolled back
 */
export async function GET(request: Request) {
  // Verify the request is from Vercel Cron (optional but recommended)
  // In production, CRON_SECRET should be set. In development, allow if not set.
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret) {
    const authHeader = request.headers.get("authorization")
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
  }

  const startTime = Date.now()
  const MAX_EXECUTION_TIME = 280000 // 280 seconds (leave 20 seconds buffer before 300s timeout)
  const processedOrderIds: string[] = []
  const failedOrderIds: string[] = []
  let totalOrdersFound = 0

  try {
    // Find all orders that need to be auto-delivered
    const ordersToDeliver = await sellerRepository.findOrdersForAutoDelivery()
    totalOrdersFound = ordersToDeliver.length

    // console.log(
    //   `[Auto-Deliver Cron] Found ${totalOrdersFound} orders to auto-deliver`
    // )

    // Process orders one by one with individual transactions
    // This ensures that if timeout occurs, only the current order is rolled back
    // All previously processed orders remain committed
    for (const order of ordersToDeliver) {
      // Check if we're approaching the timeout limit
      const elapsedTime = Date.now() - startTime
      if (elapsedTime >= MAX_EXECUTION_TIME) {
        // console.log(
        //   `[Auto-Deliver Cron] Approaching timeout. Processed ${processedOrderIds.length}/${totalOrdersFound} orders. Stopping to avoid timeout.`
        // )
        break
      }

      try {
        // Process each order in its own transaction
        // If this transaction completes, the order is committed and won't be rolled back
        await sellerRepository.autoMarkOrderDelivered(order.id)
        processedOrderIds.push(order.id)
        // console.log(
        //   `[Auto-Deliver Cron] Successfully auto-delivered order ${order.id}`
        // )
      } catch (error) {
        // Log error but continue processing other orders
        failedOrderIds.push(order.id)
        // console.log(
        //   `[Auto-Deliver Cron] Failed to auto-deliver order ${order.id}:`,
        //   error instanceof Error ? error.message : String(error)
        // )
      }
    }

    const elapsedTime = Date.now() - startTime
    const result = {
      success: true,
      message: "Auto-delivery cron job completed",
      stats: {
        totalFound: totalOrdersFound,
        processed: processedOrderIds.length,
        failed: failedOrderIds.length,
        executionTimeMs: elapsedTime,
      },
      processedOrderIds,
      failedOrderIds,
    }

    // console.log(`[Auto-Deliver Cron] Completed:`, result)

    return NextResponse.json(result, { status: 200 })
  } catch (error) {
    // console.log("[Auto-Deliver Cron] Fatal error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        stats: {
          totalFound: totalOrdersFound,
          processed: processedOrderIds.length,
          failed: failedOrderIds.length,
        },
        processedOrderIds,
        failedOrderIds,
      },
      { status: 500 }
    )
  }
}
