/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { serverSession } from "@package/auth"
import { db } from "@package/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string(),
    auth: z.string(),
  }),
  userAgent: z.string().optional(),
})

/**
 * POST /api/push/subscribe
 * Subscribe a user to push notifications
 */
export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await serverSession()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const data = subscribeSchema.parse(body)

    // Check if subscription already exists
    const existingSubscription = await db.pushSubscription.findUnique({
      where: { endpoint: data.endpoint },
    })

    if (existingSubscription) {
      // Update existing subscription if it belongs to the same user
      if (existingSubscription.userId === session.user.id) {
        const updated = await db.pushSubscription.update({
          where: { endpoint: data.endpoint },
          data: {
            p256dh: data.keys.p256dh,
            auth: data.keys.auth,
            userAgent:
              data.userAgent || request.headers.get("user-agent") || null,
            updatedAt: new Date(),
          },
        })

        return NextResponse.json({
          success: true,
          message: "Subscription updated",
          subscription: {
            id: updated.id,
            endpoint: updated.endpoint,
          },
        })
      } else {
        return NextResponse.json(
          { error: "Subscription endpoint already exists for another user" },
          { status: 409 }
        )
      }
    }

    // Create new subscription
    const subscription = await db.pushSubscription.create({
      data: {
        userId: session.user.id,
        endpoint: data.endpoint,
        p256dh: data.keys.p256dh,
        auth: data.keys.auth,
        userAgent: data.userAgent || request.headers.get("user-agent") || null,
      },
    })

    return NextResponse.json({
      success: true,
      message: "Successfully subscribed to push notifications",
      subscription: {
        id: subscription.id,
        endpoint: subscription.endpoint,
      },
    })
  } catch (error) {
    // console.error("Error subscribing to push notifications:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request data", details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        error: "Failed to subscribe to push notifications",
        message: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    )
  }
}
