/*eslint-disable import/order, sort-imports*/
import { db, ReferralType } from "@package/db"
import { FREE_ORDERS_ON_SIGNUP } from "@package/utils"

import type {
  ChangeNameByIdData,
  ChangePhoneByIdData,
  UpdateProfileByIdData,
  UpdatePreferredLocaleByIdData,
  UpdateReferralPaymentDetailsByIdData,
  UpdateUserOnboardingByIdData,
} from "./user.repository.types"
import type { Role } from "@package/db"

class UserRepository {
  public getUserById(userId: string) {
    return db.user.findUnique({
      where: {
        id: userId,
      },
      include: { subscription: true },
    })
  }

  getSubscriptionByUserId(userId: string) {
    return db.subscription.findUnique({
      where: { userId },
    })
  }

  public async changeNameById(data: ChangeNameByIdData) {
    await db.user.update({
      where: {
        id: data.userId,
      },
      data: {
        name: data.name,
      },
    })
  }

  public async changePhoneById(data: ChangePhoneByIdData) {
    await db.user.update({
      where: {
        id: data.userId,
      },
      data: {
        phone: data.phone,
      },
    })
  }

  public async updateProfileById(data: UpdateProfileByIdData) {
    await db.user.update({
      where: {
        id: data.userId,
      },
      data: {
        name: data.name,
        phone: data.phone,
        countryCode: data.countryCode,
      },
    })
  }

  public async updateUserOnboardingById(data: UpdateUserOnboardingByIdData) {
    const selectedRole = data.onboardingData.role as Role

    // Determine if user is a buyer (CLIENT role)
    const isBuyer = selectedRole === "CLIENT"

    // Update user role and onboarding status
    // If user is a buyer, give them free orders on signup
    await db.user.update({
      where: { id: data.userId },
      data: {
        hasOnboarded: true,
        name: data.onboardingData.name,
        // Persist selected role
        role: selectedRole,
        // Give free orders to buyers on signup
        freeOrdersRemaining: isBuyer ? FREE_ORDERS_ON_SIGNUP : 0,
        // Set preferred locale for push notifications (from URL at onboarding)
        preferredLocale: data.onboardingData.preferredLocale ?? "en",
      },
    })

    // CRITICAL: Update referral type based on the user's selected role
    // If user becomes SELLER, update referral type to SELLER
    // If user becomes CLIENT, update referral type to BUYER
    // This ensures referral counts and earnings are calculated correctly
    const referralType =
      selectedRole === "SELLER" ? ReferralType.SELLER : ReferralType.BUYER

    // Update all referral records where this user is the referee
    // Only update if the referral type needs to change (to avoid unnecessary updates)
    await db.referral.updateMany({
      where: {
        refereeId: data.userId,
        referralType: {
          not: referralType, // Only update if current type is different from target type
        },
      },
      data: {
        referralType,
      },
    })
  }

  public async updateReferralPaymentDetailsById(
    data: UpdateReferralPaymentDetailsByIdData
  ) {
    await db.user.update({
      where: {
        id: data.userId,
      },
      data: {
        referralPaymentAccNo: data.referralPaymentAccNo,
        referralPaymentAccName: data.referralPaymentAccName,
        referralPaymentBankName: data.referralPaymentBankName,
        referralPaymentUpdatedAt: new Date(),
      },
    })
  }

  public async updatePreferredLocaleById(data: UpdatePreferredLocaleByIdData) {
    await db.user.update({
      where: { id: data.userId },
      data: { preferredLocale: data.preferredLocale },
    })
  }
}

export const userRepository = new UserRepository()
