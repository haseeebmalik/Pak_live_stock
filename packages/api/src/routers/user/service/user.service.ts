import { TRPCError } from "@trpc/server"

import type {
  ChangeNameArgs,
  ChangePhoneArgs,
  UpdateProfileArgs,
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
    // Get current user to check if phone number already exists
    const currentUser = await userRepository.getUserById(args.session.id)

    if (currentUser?.phone) {
      throw new TRPCError({
        message:
          "Mobile number cannot be changed once set. It is permanently linked to your account for security purposes.",
        code: "FORBIDDEN",
      })
    }

    await userRepository.changePhoneById({
      phone: args.input.phone,
      userId: args.session.id,
    })
  }

  public async updateProfile(args: UpdateProfileArgs) {
    // Get current user to check if phone number already exists
    const currentUser = await userRepository.getUserById(args.session.id)

    if (currentUser?.phone && args.input.phone !== currentUser.phone) {
      throw new TRPCError({
        message:
          "Mobile number cannot be changed once set. It is permanently linked to your account for security purposes.",
        code: "FORBIDDEN",
      })
    }

    await userRepository.updateProfileById({
      name: args.input.name,
      phone: args.input.phone,
      countryCode: args.input.countryCode,
      userId: args.session.id,
    })
  }

  public async deleteUserById(session: UserSession) {
    await adminUserRepository.deleteUserById(session.id)
  }
}

export const userService = new UserService()
