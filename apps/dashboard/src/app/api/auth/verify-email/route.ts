/* eslint-disable import/order, @typescript-eslint/no-unnecessary-condition */
import { createHash } from "crypto"

import { db } from "@package/db"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const token = url.searchParams.get("token")

    if (!token) {
      return NextResponse.json(
        { message: "Verification token is required" },
        { status: 400 }
      )
    }

    // Hash the token to match stored version
    const hashedToken = createHash("sha256")
      .update(`${token}${process.env.NEXTAUTH_SECRET}`)
      .digest("hex")

    // Find verification token
    const verificationToken = await db.verificationToken.findUnique({
      where: { token: hashedToken },
    })

    if (!verificationToken) {
      return NextResponse.json(
        { message: "Invalid verification token" },
        { status: 400 }
      )
    }

    // Check if token has expired
    if (verificationToken.expires < new Date()) {
      // Clean up expired token
      await db.verificationToken.delete({
        where: { token: hashedToken },
      })

      return NextResponse.json(
        {
          message: "Verification token has expired",
          email: verificationToken.identifier, // Return email so user can resend
          expired: true,
        },
        { status: 400 }
      )
    }

    // Find user by email (identifier)
    const user = await db.user.findUnique({
      where: { email: verificationToken.identifier },
    })

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    // Check if email is already verified
    if (user.emailVerified) {
      // Clean up token since email is already verified
      await db.verificationToken.delete({
        where: { token: hashedToken },
      })

      return NextResponse.json({
        message: "Email is already verified",
        alreadyVerified: true,
      })
    }

    // Verify email and clean up token
    await db.$transaction(async (tx) => {
      // Mark email as verified
      await tx.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      })

      // Remove the verification token
      await tx.verificationToken.delete({
        where: { token: hashedToken },
      })
    })

    return NextResponse.json({
      message: "Email verified successfully",
      verified: true,
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Email verification error:", error)
    return NextResponse.json(
      { message: "Failed to verify email" },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const email = body?.email
    const bodyLocale =
      typeof body?.locale === "string" ? body.locale : undefined
    const acceptLanguage = req.headers.get("accept-language")
    const preferredLocale = acceptLanguage
      ?.split(",")?.[0]
      ?.split("-")?.[0]
      ?.toLowerCase()
    const locale = bodyLocale ?? (preferredLocale === "ur" ? "ur" : undefined)

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      )
    }

    // Find user by email
    const user = await db.user.findUnique({
      where: { email },
    })

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    // Check if email is already verified
    if (user.emailVerified) {
      return NextResponse.json({
        message: "Email is already verified",
        alreadyVerified: true,
      })
    }

    // Clean up any existing verification tokens for this email
    await db.verificationToken.deleteMany({
      where: { identifier: email },
    })

    // Generate new verification token
    const { randomUUID } = await import("crypto")
    const verificationToken = randomUUID()

    // Hash the token for secure storage
    const hashedToken = createHash("sha256")
      .update(`${verificationToken}${process.env.NEXTAUTH_SECRET}`)
      .digest("hex")

    // Set expiration time (24 hours)
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

    // Store verification token
    await db.verificationToken.create({
      data: {
        identifier: email,
        token: hashedToken,
        expires: expiresAt,
      },
    })

    // Create verification URL
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
    const verificationUrl = `${baseUrl}/verify-email?token=${verificationToken}`

    // Send verification email (in dev, send only if SEND_EMAIL_IN_DEV=true; otherwise log link)
    const { shouldSendEmail: shouldSend, logDevEmailState } = await import(
      "@package/email"
    )
    const willSend = shouldSend()
    logDevEmailState("verify-email resend")
    try {
      if (!willSend) {
        // eslint-disable-next-line no-console
        console.log(
          `[DEV][Auth] Email verification resent for ${email} → ${verificationUrl}`
        )
      } else {
        const { sendEmail, EmailVerificationEmail, getEmailTranslations } =
          await import("@package/email")
        const t = getEmailTranslations(locale).verification
        await sendEmail({
          email: [email],
          subject: t.subject,
          react: EmailVerificationEmail({
            verificationLink: verificationUrl,
            userName: user.name || email,
            locale,
          }),
        })
      }
    } catch (emailError) {
      // eslint-disable-next-line no-console
      console.error("Failed to send verification email:", emailError)
      return NextResponse.json(
        { message: "Failed to send verification email" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      message: "Verification email sent successfully",
      emailSent: true,
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Resend verification email error:", error)
    return NextResponse.json(
      { message: "Failed to resend verification email" },
      { status: 500 }
    )
  }
}
