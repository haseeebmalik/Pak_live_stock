import { createHash, randomUUID } from "crypto"

import { verifyTurnstileToken } from "@package/auth"
import { db } from "@package/db"
import { PasswordResetEmail, sendEmail } from "@package/email"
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
    const { email, "cf-turnstile-response": turnstileToken } = parsed.data as {
      email: string
      "cf-turnstile-response"?: string | null
    }

    // Verify Turnstile token early
    const verify = await verifyTurnstileToken({
      token: turnstileToken || undefined,
    })
    if (!verify.success) {
      // Log Turnstile verification failure for debugging
      console.log("Turnstile verification failed in password reset:", {
        errorCodes: verify["error-codes"],
        errorMessage: verify.errorMessage,
        skipped: verify.skipped,
        bypassed: verify.bypassed,
      })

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

    // Only allow password reset for users with passwords (not OAuth-only users)
    if (!user.password) {
      return NextResponse.json({ message: successMessage })
    }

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

    // Send reset email
    try {
      if (process.env.NEXT_PUBLIC_APP_ENV === "development") {
        // eslint-disable-next-line no-console
        console.log(`[DEV][Auth] Password reset for ${email} → ${resetUrl}`)
      } else {
        await sendEmail({
          email: [email],
          subject: "Reset your password",
          react: PasswordResetEmail({
            resetLink: resetUrl,
            userName: user.name || email,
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
