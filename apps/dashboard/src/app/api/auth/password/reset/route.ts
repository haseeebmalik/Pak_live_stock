import { createHash, randomUUID } from "crypto"

import { verifyTurnstileToken } from "@package/auth"
import { db } from "@package/db"
import {
  getEmailTranslations,
  logDevEmailState,
  PasswordResetEmail,
  sendEmail,
  shouldSendEmail,
} from "@package/email"
import { forgotPasswordSchema } from "@package/validations"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = forgotPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid input" }, { status: 400 })
    }

    // Safely extract data with proper type handling
    const {
      email,
      "cf-turnstile-response": turnstileToken,
      locale: bodyLocale,
    } = parsed.data

    // Verify Turnstile token early
    const verify = await verifyTurnstileToken({
      token: turnstileToken || undefined,
    })
    if (!verify.success) {
      // Log Turnstile verification failure for debugging
      // eslint-disable-next-line no-console

      return NextResponse.json(
        {
          message:
            verify.errorMessage || "Verification failed. Please try again.",
          code: "TURNSTILE_VERIFICATION_FAILED",
        },
        { status: 400 }
      )
    }

    // Validate input
    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await db.user.findUnique({
      where: { email },
    })

    // Security: Don't reveal if user exists or not
    // Always return success message to prevent user enumeration
    const successMessage =
      "If your email exists in our system, you will receive a password reset link"

    if (!user) {
      return NextResponse.json({ message: successMessage })
    }

    // Allow password reset for all users (including OAuth-only users who want to set a password)
    // OAuth users can use this flow to set a password for the first time

    // Generate secure reset token
    const resetToken = randomUUID()

    // Hash the token for secure storage
    const hashedToken = createHash("sha256")
      .update(`${resetToken}${process.env.NEXTAUTH_SECRET}`)
      .digest("hex")

    // Set expiration time (1 hour)
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000)

    // Store reset token in database
    await db.passwordReset.create({
      data: {
        userId: user.id,
        token: hashedToken,
        expiresAt,
        used: false,
      },
    })

    // Create reset URL
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
    const resetUrl = `${baseUrl}/reset-password/${resetToken}`

    // Send reset email (in dev, send only if SEND_EMAIL_IN_DEV=true; otherwise log link)
    const willSend = shouldSendEmail()
    logDevEmailState("password reset")
    const isSettingPassword = !user.password
    try {
      if (!willSend) {
        // eslint-disable-next-line no-console
        console.log(
          `[DEV][Auth] Password ${isSettingPassword ? "set" : "reset"} for ${email} → ${resetUrl}`
        )
      } else {
        const locale = bodyLocale ?? undefined
        const t = getEmailTranslations(locale).passwordReset
        await sendEmail({
          email: [email],
          subject: isSettingPassword ? t.setSubject : t.resetSubject,
          react: PasswordResetEmail({
            resetLink: resetUrl,
            userName: user.name || email,
            isSettingPassword,
            locale,
          }),
        })
      }
    } catch (emailError) {
      // eslint-disable-next-line no-console
      console.error("Failed to send password reset email:", emailError)
      // Don't fail the request if email sending fails
    }

    return NextResponse.json({ message: successMessage })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Password reset error:", error)
    return NextResponse.json(
      { message: "Failed to process password reset request" },
      { status: 500 }
    )
  }
}
