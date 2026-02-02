import { db } from "@package/db"
import { TRPCError } from "@trpc/server"

import type {
  ChangeNameArgs,
  ChangePhoneArgs,
  SetPreferredLocaleArgs,
  UpdateProfileArgs,
  UpdateReferralPaymentDetailsArgs,
  UpdateUserOnboardingArgs,
} from "./user.service.types"
import type { UserSession } from "@package/auth/types"

import { adminUserRepository } from "../../admin/sub-routers/adminUser/repository/adminUser.repository"
// import { paymentsService } from "../../payments/service/payments.service"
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

  public async setPreferredLocale(args: SetPreferredLocaleArgs) {
    await userRepository.updatePreferredLocaleById({
      userId: args.session.id,
      preferredLocale: args.input.preferredLocale,
    })
  }

  public async deleteUserById(session: UserSession) {
    await adminUserRepository.deleteUserById(session.id)
  }
}

export const userService = new UserService()
