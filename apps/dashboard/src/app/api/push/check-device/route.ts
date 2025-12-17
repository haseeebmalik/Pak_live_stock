/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { serverSession } from "@package/auth"
import { db } from "@package/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const checkDeviceSchema = z.object({
  endpoint: z.string().url(),
})

/**
 * POST /api/push/check-device
 * Check if the current device's subscription exists in the database
 * Returns the subscription if it exists, or null if not
 */
export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await serverSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = checkDeviceSchema.parse(body)

    // Check if this device's subscription exists in database
    const subscription = await db.pushSubscription.findUnique({
      where: { endpoint: data.endpoint },
    })

    if (!subscription) {
      return NextResponse.json({
        exists: false,
        subscription: null,
      })
    }

    // Verify it belongs to the current user
    if (subscription.userId !== session.user.id) {
      return NextResponse.json({
        exists: false,
        subscription: null,
        message: "Subscription belongs to another user",
      })
    }

    return NextResponse.json({
      exists: true,
      subscription: {
        id: subscription.id,
        endpoint: subscription.endpoint,
        userId: subscription.userId,
      },
    })
  } catch (error) {
    // console.error("Error checking device subscription:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: "Failed to check device subscription",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
