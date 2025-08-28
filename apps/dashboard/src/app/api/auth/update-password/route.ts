import { authOptions, hashPassword, verifyPassword } from "@package/auth"
import { db } from "@package/db"
import { updatePasswordSchema } from "@package/validations"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"

export async function POST(req: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session?.user.id) {
      return NextResponse.json(
        { message: "Unauthorized. Please sign in." },
        { status: 401 }
      )
    }

    const body = await req.json()
    const parsed = updatePasswordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ message: "Invalid input" }, { status: 400 })
    }
    const { currentPassword, newPassword } = parsed.data

    // Validate input
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { message: "Current password and new password are required" },
        { status: 400 }
      )
    }

    // Validate new password strength
    if (newPassword.length < 8) {
      return NextResponse.json(
        { message: "New password must be at least 8 characters long" },
        { status: 400 }
      )
    }

    // Get current user from database
    const user = await db.user.findUnique({
      where: { id: session.user.id },
    })

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 })
    }

    // Check if user has a password (might be OAuth-only user)
    if (!user.password) {
      return NextResponse.json(
        { message: "Cannot update password for OAuth-only accounts" },
        { status: 400 }
      )
    }

    // Verify current password
    const isCurrentPasswordValid = await verifyPassword(
      currentPassword,
      user.password
    )
    if (!isCurrentPasswordValid) {
      return NextResponse.json(
        { message: "Current password is incorrect" },
        { status: 400 }
      )
    }

    // Check if new password is different from current
    const isSamePassword = await verifyPassword(newPassword, user.password)
    if (isSamePassword) {
      return NextResponse.json(
        {
          message: "New password must be different from your current password",
        },
        { status: 400 }
      )
    }

    // Hash the new password
    const hashedNewPassword = await hashPassword(newPassword)

    // Update password and invalidate all password reset tokens
    await db.$transaction(async (tx) => {
      // Update user's password
      await tx.user.update({
        where: { id: user.id },
        data: { password: hashedNewPassword },
      })

      // Invalidate all password reset tokens for this user
      await tx.passwordReset.updateMany({
        where: {
          userId: user.id,
          used: false,
        },
        data: { used: true },
      })
    })

    return NextResponse.json({
      message: "Password updated successfully",
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Password update error:", error)
    return NextResponse.json(
      { message: "Failed to update password" },
      { status: 500 }
    )
  }
}
