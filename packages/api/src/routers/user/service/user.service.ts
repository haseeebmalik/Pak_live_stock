import { db } from "@package/db"
import { TRPCError } from "@trpc/server"

import type {
  ChangeNameArgs,
  ChangePhoneArgs,
  UpdateProfileArgs,
  UpdateReferralPaymentDetailsArgs,
  UpdateUserOnboardingArgs,
} from "./user.service.types"
import type { UserSession } from "@package/auth/types"

import { adminUserRepository } from "../../admin/sub-routers/adminUser/repository/adminUser.repository"
// import { paymentsService } from "../../payments/service/payments.service"
import { safePayService } from "../../payments/adapters/safepay/service/safepay.service"
import { userRepository } from "../repository/user.repository"

class UserService {
  public async updateUserOnboarding(args: UpdateUserOnboardingArgs) {
    if (!args.session) {
      throw new TRPCError({
        message: "You need to be logged in to onboard.",
        code: "UNAUTHORIZED",
      })
    }

    if (args.session.hasOnboarded) {
      throw new TRPCError({
        message: "You have already onboarded.",
        code: "FORBIDDEN",
      })
    }

    // THIS IS COMMENTED: Stripe free trial is disabled for single-step onboarding.
    // Keep for future re-enable.
    // await paymentsService.giveFreeTrial({
    //   input: args.input,
    //   session: args.session,
    // })

    // update user with onboarding data
    await userRepository.updateUserOnboardingById({
      userId: args.session.id,
      onboardingData: args.input,
    })

    // Create SafePay customer for the user
    // This ensures the same customer ID is reused for the same user
    // so we can filter things easily in SafePay UI
    try {
      await this.createSafePayCustomer(args.session)
    } catch (error) {
      // Log error but don't fail onboarding if SafePay customer creation fails
      // The customer can be created later if needed
      console.error("Failed to create SafePay customer during onboarding:", {
        userId: args.session.id,
        error: error instanceof Error ? error.message : String(error),
      })
      // Note: We don't throw here to avoid blocking onboarding
      // The customer can be created later via the createSafePayCustomer endpoint
    }
  }

  public getUserMe(session: UserSession) {
    return userRepository.getUserById(session.id)
  }

  public async changeName(args: ChangeNameArgs) {
    await userRepository.changeNameById({
      name: args.input.name,
      userId: args.session.id,
    })
  }

  public async changePhone(args: ChangePhoneArgs) {
    // Check if phone number is already taken by another user
    const existingUser = await db.user.findUnique({
      where: { phone: args.input.phone },
    })

    if (existingUser && existingUser.id !== args.session.id) {
      throw new TRPCError({
        message: "This phone number is already registered to another account.",
        code: "CONFLICT",
      })
    }

    await userRepository.changePhoneById({
      phone: args.input.phone,
      userId: args.session.id,
    })
  }

  public async updateProfile(args: UpdateProfileArgs) {
    // Check if phone number is already taken by another user (only if phone is being changed)
    const currentUser = await userRepository.getUserById(args.session.id)

    if (currentUser?.phone !== args.input.phone) {
      const existingUser = await db.user.findUnique({
        where: { phone: args.input.phone },
      })

      if (existingUser && existingUser.id !== args.session.id) {
        throw new TRPCError({
          message:
            "This phone number is already registered to another account.",
          code: "CONFLICT",
        })
      }
    }

    await userRepository.updateProfileById({
      name: args.input.name,
      phone: args.input.phone,
      countryCode: args.input.countryCode,
      userId: args.session.id,
    })
  }

  public async updateReferralPaymentDetails(
    args: UpdateReferralPaymentDetailsArgs
  ) {
    await userRepository.updateReferralPaymentDetailsById({
      userId: args.session.id,
      referralPaymentAccNo: args.input.referralPaymentAccNo,
      referralPaymentAccName: args.input.referralPaymentAccName,
      referralPaymentBankName: args.input.referralPaymentBankName,
    })
  }

  public async deleteUserById(session: UserSession) {
    await adminUserRepository.deleteUserById(session.id)
  }

  /**
   * Create or get SafePay customer for the user
   *
   * Creates a SafePay customer if one doesn't exist, or returns the existing customer ID.
   * This ensures the same customer ID is reused for the same user.
   *
   * @param session - User session
   * @returns SafePay customer ID (token)
   */
  public async createSafePayCustomer(session: UserSession): Promise<string> {
    // Get user data
    const user = await userRepository.getUserById(session.id)

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      })
    }

    // If user already has a SafePay customer ID, return it
    if (user.safepayCustomerId) {
      return user.safepayCustomerId
    }

    // Validate required fields for customer creation
    if (!user.email) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "User email is required to create SafePay customer",
      })
    }

    if (!user.name) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "User name is required to create SafePay customer",
      })
    }

    // Use full name as first_name, let SafePay auto-fill last_name
    const firstName = user.name || user.email.split("@")[0]

    // Determine country from countryCode if available
    // countryCode is like "+92", we need "PK" for SafePay
    // Country is optional - will be collected later with phone number
    let country: string | undefined = undefined
    if (user.countryCode) {
      // Map country codes to ISO 3166-1 Alpha-2 codes
      const countryCodeMap: Record<string, string> = {
        "+92": "PK", // Pakistan
        // Add more mappings as needed
      }
      country = countryCodeMap[user.countryCode]
    }

    // Create SafePay customer
    // Note: last_name, phone_number and country are optional and will be auto-filled by SafePay
    const customerResponse = await safePayService.createCustomer({
      first_name: firstName,
      // last_name is not provided - SafePay will auto-fill it using synthetic data
      email: user.email,
      phone_number: user.phone || undefined, // Optional, may be null
      country: country, // Optional, will be collected later with phone number
      is_guest: false, // Default to false (not a guest)
    })

    if (!customerResponse.success || !customerResponse.data?.token) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create SafePay customer",
      })
    }

    const customerId = customerResponse.data.token

    // Check if this customer ID already exists for another user (should be rare but handle it)
    // Using findFirst since Prisma Client may not have regenerated with the unique constraint yet
    const existingUser = await db.user.findFirst({
      where: {
        safepayCustomerId: customerId,
        id: { not: session.id }, // Exclude current user
      },
      select: { id: true },
    })

    if (existingUser && existingUser.id !== session.id) {
      // This customer ID is already assigned to another user
      // This should not happen with SafePay's unique IDs, but handle it gracefully
      console.error("⚠️ [SafePay] Customer ID collision detected:", {
        customerId,
        existingUserId: existingUser.id,
        currentUserId: session.id,
      })
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "SafePay customer ID conflict. Please try again.",
      })
    }

    // Store the customer ID in the database
    // The unique constraint in the schema will prevent duplicates at the database level
    try {
      await userRepository.updateSafePayCustomerIdById({
        userId: session.id,
        safepayCustomerId: customerId,
      })
    } catch (error: unknown) {
      // Handle unique constraint violation
      if (
        typeof error === "object" &&
        error !== null &&
        ("code" in error || "message" in error)
      ) {
        const err = error as { code?: string; message?: string }
        if (
          err.code === "P2002" ||
          err.message?.includes("Unique constraint")
        ) {
          console.error(
            "⚠️ [SafePay] Unique constraint violation for customer ID:",
            {
              customerId,
              userId: session.id,
            }
          )
          throw new TRPCError({
            code: "CONFLICT",
            message:
              "This SafePay customer ID is already assigned to another user.",
          })
        }
      }
      throw error
    }

    return customerId
  }
}

export const userService = new UserService()
