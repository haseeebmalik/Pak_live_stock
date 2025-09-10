import { db } from "@package/db"

import type {
  ChangeNameByIdData,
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

  public updateUserOnboardingById(data: UpdateUserOnboardingByIdData) {
    return db.user.update({
      where: { id: data.userId },
      data: {
        hasOnboarded: true,
        name: data.onboardingData.name,
        // THIS IS COMMENTED: Persist selected role if provided during single-step onboarding
        role: data.onboardingData.role as Role,
      },
    })
  }
}

export const userRepository = new UserRepository()
