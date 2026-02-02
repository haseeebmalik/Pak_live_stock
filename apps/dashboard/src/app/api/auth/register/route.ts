import { createHash, randomBytes, randomUUID } from "crypto"

import { hashPassword, verifyTurnstileToken } from "@package/auth"
import { db, ReferralType } from "@package/db"
import {
  EmailVerificationEmail,
  getEmailTranslations,
  logDevEmailState,
  sendEmail,
  shouldSendEmail,
} from "@package/email"
import { signupSchema } from "@package/validations"
import { NextResponse } from "next/server"

// Hash the token to match NextAuth's format
function hashToken(token: string) {
  return createHash("sha256")
    .update(`${token}${process.env.NEXTAUTH_SECRET}`)
    .digest("hex")
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = signupSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid input" }, { status: 400 })
    }

    // Safely extract data - parsed.data is already validated and typed correctly
    const {
      email,
      password,
      name,
      "cf-turnstile-response": turnstileToken,
      parentRef,
      locale: bodyLocale,
    } = parsed.data

    // Verify Turnstile token
    const verify = await verifyTurnstileToken({
      token: turnstileToken || undefined,
    })
    if (!verify.success) {
      return NextResponse.json(
        {
          message:
            verify.errorMessage || "Verification failed. Please try again.",
          code: "TURNSTILE_VERIFICATION_FAILED",
        },
        { status: 400 }
      )
    }

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      )
    }

    // Check if user already exists
    // Note: email is already trimmed and lowercased by signupSchema validation
    const existingUser = await db.user.findUnique({
      where: { email },
    })

    // If user exists but email is not verified, delete the old record to allow re-signup
    if (existingUser) {
      if (existingUser.emailVerified === null) {
        // User exists but email is not verified - delete old record and allow re-signup
        // This handles the case where verification link expired and user wants to try again
        await db.$transaction(async (tx) => {
          // Delete all verification tokens for this email
          await tx.verificationToken.deleteMany({
            where: { identifier: email },
          })
          // Delete the unverified user (cascade will handle related records)
          await tx.user.delete({
            where: { id: existingUser.id },
          })
        })
      } else {
        // User exists and email is verified - cannot sign up again
        // Check if user has a password (OAuth-only users can set password via forgot password)
        const hasPassword = !!existingUser.password
        const message = hasPassword
          ? "User with this email already exists. Please sign in instead."
          : "An account with this email already exists. If you signed up with Google, you can set a password using the 'Forgot Password' option."

        return NextResponse.json({ message }, { status: 409 })
      }
    }

    // Hash the password
    const hashedPassword = await hashPassword(password)

    // Generate unique referral key for the new user
    const generateRefKey = (): string => {
      const randomPart = randomBytes(8).toString("hex").toUpperCase()
      return `PK-${randomPart}`
    }

    let refKey = generateRefKey()
    // Ensure refKey is unique (retry if collision)
    let refKeyExists = await db.user.findUnique({
      where: { refKey },
    })
    while (refKeyExists) {
      refKey = generateRefKey()
      refKeyExists = await db.user.findUnique({
        where: { refKey },
      })
    }

    // Validate and find parent referrer if parentRef is provided
    let parentRefKey: string | undefined = undefined
    let referrerId: string | undefined = undefined

    if (parentRef) {
      // Find the user with this refKey
      const parentUser = await db.user.findUnique({
        where: { refKey: parentRef },
        select: { id: true },
      })

      if (parentUser) {
        parentRefKey = parentRef
        referrerId = parentUser.id
      }
      // If parentRef is invalid, silently ignore it (don't fail registration)
    }

    // Create new user with referral information
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || email.split("@")[0], // Use part of email as name if not provided
        emailVerified: null, // Email not verified yet
        refKey,
        parentRefKey,
      },
    })

    // Create Referral record if parent referrer exists
    // NOTE: Referral type is initially set to BUYER (default for CLIENT role)
    // It will be updated to SELLER when user completes onboarding and selects SELLER role
    if (referrerId) {
      try {
        await db.referral.create({
          data: {
            referrerId,
            refereeId: user.id,
            referralType: ReferralType.BUYER, // Default to BUYER, will be updated during onboarding if user becomes SELLER
          },
        })
      } catch {
        // Referral creation failed - don't fail registration
        // Referral is optional and shouldn't block user creation
      }
    }

    // Generate verification token
    const verificationToken = randomUUID()

    const hashedToken = hashToken(verificationToken)
    const expiresAt = new Date()
    expiresAt.setHours(expiresAt.getHours() + 24) // Token expires in 24 hours

    // Save verification token to database
    try {
      await db.verificationToken.create({
        data: {
          identifier: email,
          token: hashedToken,
          expires: expiresAt,
        },
      })
    } catch {
      // Token creation failed - don't fail registration
      // User can request a new verification email if needed
    }

    // Create verification URL
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
    const verificationUrl = `${baseUrl}/verify-email?token=${verificationToken}`

    // Send verification email (in dev, send only if SEND_EMAIL_IN_DEV=true; otherwise log link)
    const willSend = shouldSendEmail()
    logDevEmailState("register verification")
    try {
      if (!willSend) {
        // eslint-disable-next-line no-console
        console.log(
          `[DEV][Auth] Email verification for ${email} → ${verificationUrl}`
        )
      } else {
        const locale = bodyLocale ?? undefined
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
    } catch (err) {
      // Email sending failed - don't fail registration; user can resend
      // eslint-disable-next-line no-console
      console.error("[DEV][Auth] Verification email send failed:", err)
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
    return NextResponse.json(
      { message: "Failed to register user" },
      { status: 500 }
    )
  }
}
