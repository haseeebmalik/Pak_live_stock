import { createHash } from "crypto"

import {
  hashPassword,
  verifyPassword,
  verifyTurnstileToken,
} from "@package/auth"
import { db } from "@package/db"
import { resetPasswordSchema } from "@package/validations"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = resetPasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid input" }, { status: 400 })
    }

    // Safely extract data with proper type handling
    const {
      token,
      password,
      "cf-turnstile-response": turnstileToken,
    } = parsed.data as {
      token: string
      password: string
      "cf-turnstile-response"?: string | null
    }

    // Optional: verify Turnstile for final step as well
    const verify = await verifyTurnstileToken({
      token: turnstileToken || undefined,
    })
    if (!verify.success) {
      // Log Turnstile verification failure for debugging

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
    if (!token || !password) {
      return NextResponse.json(
        { message: "Token and password are required" },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters long" },
        { status: 400 }
      )
    }

    // Hash the token to match stored version
    const hashedToken = createHash("sha256")
      .update(`${token}${process.env.NEXTAUTH_SECRET}`)
      .digest("hex")

    // Find valid password reset token
    const passwordReset = await db.passwordReset.findFirst({
      where: {
        token: hashedToken,
        expiresAt: { gt: new Date() },
        used: false,
      },
      include: { user: true },
    })

    if (!passwordReset) {
      return NextResponse.json(
        { message: "Invalid or expired reset token" },
        { status: 400 }
      )
    }

    // Security: Prevent setting the same password
    if (passwordReset.user.password) {
      const isSamePassword = await verifyPassword(
        password,
        passwordReset.user.password
      )
      if (isSamePassword) {
        return NextResponse.json(
          {
            message:
              "New password must be different from your current password",
          },
          { status: 400 }
        )
      }
    }

    // Hash the new password
    const hashedPassword = await hashPassword(password)

    // Update password and invalidate all reset tokens for this user
    await db.$transaction(async (tx) => {
      // Update user's password
      await tx.user.update({
        where: { id: passwordReset.userId },
        data: {
          password: hashedPassword,
          // Mark email as verified if it wasn't already
          emailVerified: passwordReset.user.emailVerified || new Date(),
        },
      })

      // Mark all password reset tokens for this user as used
      await tx.passwordReset.updateMany({
        where: {
          userId: passwordReset.userId,
          used: false,
        },
        data: { used: true },
      })
    })

    // Determine if this was setting a password for the first time or resetting
    const wasSettingPassword = !passwordReset.user.password

    return NextResponse.json({
      message: wasSettingPassword
        ? "Password set successfully. You can now sign in with your email and password."
        : "Password reset successful. You can now sign in with your new password.",
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Password reset verification error:", error)
    return NextResponse.json(
      { message: "Failed to reset password" },
      { status: 500 }
    )
  }
}
