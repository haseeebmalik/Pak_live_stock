import { createHash, randomUUID } from "crypto"

import { hashPassword } from "@package/auth"
import { db } from "@package/db"
import { EmailVerificationEmail, sendEmail } from "@package/email"
import { NextResponse } from "next/server"

// Hash the token to match NextAuth's format
function hashToken(token: string) {
  return createHash("sha256")
    .update(`${token}${process.env.NEXTAUTH_SECRET}`)
    .digest("hex")
}

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json()

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { message: "User with this email already exists" },
        { status: 409 }
      )
    }

    // Hash the password
    const hashedPassword = await hashPassword(password)

    // Create new user
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || email.split("@")[0], // Use part of email as name if not provided
        emailVerified: null, // Email not verified yet
      },
    })

    // Generate verification token
    const verificationToken = randomUUID()

    const hashedToken = hashToken(verificationToken)
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + 24) // Token expires in 24 hours

    // Save verification token to database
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

    // Send verification email
    try {
      if (process.env.NEXT_PUBLIC_APP_ENV === "development") {
        // In development, we skip sending emails and just log for debugging
        // TODO: Replace with proper logging service in production
        const devLog = `[Auth] Email verification for ${email} → ${verificationUrl}`
        // eslint-disable-next-line no-console
        console.info(devLog)
      } else {
        await sendEmail({
          email: [email],
          subject: "Verify your email address",
          react: EmailVerificationEmail({
            verificationLink: verificationUrl,
            userName: user.name || email,
          }),
        })
      }
    } catch (emailError) {
      // Log email sending failure but continue with registration
      const errorLog = `[Auth] Failed to send verification email to ${email}: ${emailError instanceof Error ? emailError.message : String(emailError)}`
      // eslint-disable-next-line no-console
      console.error(errorLog)
    }

    // Remove sensitive data from response (password field is intentionally unused)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: passwordField, ...userWithoutPassword } = user

    return NextResponse.json(
      {
        message:
          "Registration successful. Please check your email to verify your account.",
        user: userWithoutPassword,
        emailSent: true,
      },
      { status: 201 }
    )
  } catch (error) {
    // Log registration failure
    const errorLog = `[Auth] Registration failed: ${error instanceof Error ? error.message : String(error)}`
    // eslint-disable-next-line no-console
    console.error(errorLog)

    return NextResponse.json(
      { message: "Failed to register user" },
      { status: 500 }
    )
  }
}
