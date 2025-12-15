/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { serverSession } from "@package/auth"
import { db } from "@package/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const unsubscribeSchema = z.object({
  endpoint: z.string().url().optional(),
})

/**
 * DELETE /api/push/unsubscribe
 * Unsubscribe a user from push notifications
 * If endpoint is provided, only that subscription is removed
 * If endpoint is not provided, all subscriptions for the user are removed
 */
export async function DELETE(request: Request) {
  try {
    // Check authentication
    const session = await serverSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const data = unsubscribeSchema.parse(body)

    if (data.endpoint) {
      // Remove specific subscription
      const subscription = await db.pushSubscription.findUnique({
        where: { endpoint: data.endpoint },
      })

      if (!subscription) {
        return NextResponse.json(
          { error: "Subscription not found" },
          { status: 404 }
        )
      }

      if (subscription.userId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }

      await db.pushSubscription.delete({
        where: { endpoint: data.endpoint },
      })

      return NextResponse.json({
        success: true,
        message: "Successfully unsubscribed from push notifications",
      })
    } else {
      // Remove all subscriptions for the user
      const result = await db.pushSubscription.deleteMany({
        where: { userId: session.user.id },
      })

      return NextResponse.json({
        success: true,
        message: "Successfully unsubscribed from all push notifications",
        deletedCount: result.count,
      })
    }
  } catch (error) {
    // console.error("Error unsubscribing from push notifications:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: "Failed to unsubscribe from push notifications",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
