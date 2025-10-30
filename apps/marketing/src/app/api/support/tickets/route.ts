import { verifyTurnstileToken } from "@package/auth"
import { db } from "@package/db"
import { NextResponse } from "next/server"

import type { SupportTicketCategory, SupportTicketPriority } from "@package/db"

function derivePriority(
  category: SupportTicketCategory | undefined
): SupportTicketPriority {
  const mapping: Record<SupportTicketCategory, SupportTicketPriority> = {
    GENERAL: "MEDIUM",
    TECHNICAL: "HIGH",
    PAYMENTS: "HIGH",
    PARTNERSHIP: "MEDIUM",
  }
  if (!category) return "MEDIUM"
  return mapping[category]
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      phone,
      subject,
      message,
      category,
      userId,
      source,
      tags,
      attachments,
      "cf-turnstile-response": turnstileToken,
    } = body ?? {}

    // Verify Turnstile token first (if enabled)
    const verification = await verifyTurnstileToken({ token: turnstileToken })
    if (!verification.success) {
      console.error(
        "Turnstile verification failed in support ticket creation:",
        {
          errorCodes: verification["error-codes"],
          errorMessage: verification.errorMessage,
          skipped: verification.skipped,
          bypassed: verification.bypassed,
        }
      )

      return NextResponse.json(
        {
          error:
            verification.errorMessage ||
            "Verification failed. Please try again.",
          code: "TURNSTILE_VERIFICATION_FAILED",
        },
        { status: 400 }
      )
    }

    if (!name || !subject || !message) {
      return NextResponse.json(
        { error: "Missing required fields: name, subject, message" },
        { status: 400 }
      )
    }

    // Require at least one contact method
    if (!email && !phone) {
      return NextResponse.json(
        { error: "Provide at least one contact: email or phone" },
        { status: 400 }
      )
    }

    const normalizedCategory =
      (category as SupportTicketCategory | undefined) ?? "GENERAL"
    const computedPriority = derivePriority(normalizedCategory)

    const created = await db.customerSupport.create({
      data: {
        name,
        email,
        phone,
        subject,
        message,
        category: normalizedCategory,
        priority: computedPriority,
        userId,
        source: source ?? "marketing_site",
        tags: Array.isArray(tags) ? tags : [],
        attachments: Array.isArray(attachments) ? attachments : [],
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        subject: true,
        message: true,
        category: true,
        priority: true,
        status: true,
        responseCount: true,
        lastResponseAt: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ ticket: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to create ticket" },
      { status: 500 }
    )
  }
}
