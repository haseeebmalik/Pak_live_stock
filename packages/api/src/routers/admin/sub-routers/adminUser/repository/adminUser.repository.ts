import { createHash } from "crypto"

import { db } from "@package/db"

import type {
  BanUserByIdData,
  UnbanUserByIdData,
} from "./adminUser.repository.types"
import type {
  CreateVerificationTokenArgs,
  GetPaginatedUsersArgs,
} from "../service/adminUser.service.types"
import type { Role } from "@package/db"

class AdminUserRepository {
  public getUserById(userId: string) {
    return db.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        subscription: true,
        accounts: {
          select: {
            provider: true,
          },
        },
        bans: {
          include: {
            bannedBy: { select: { email: true } },
            unbannedBy: { select: { email: true } },
          },
        },
        performedBans: {
          include: {
            user: { select: { email: true } },
            unbannedBy: { select: { email: true } },
          },
        },
        performedUnbans: {
          include: {
            user: { select: { email: true } },
            bannedBy: { select: { email: true } },
          },
        },
      },
    })
  }

  public getUsersByEmail(email: string) {
    return db.user.findMany({
      where: {
        email: {
          contains: email,
        },
      },
      select: {
        id: true,
        email: true,
      },
      take: 10,
    })
  }

  public getPaginatedUsers(data: GetPaginatedUsersArgs["input"]) {
    const { page, limit } = data

    return db.user.findMany({
      include: {
        subscription: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
    })
  }

  public getTotalUsers() {
    return db.user.count()
  }

  public getTotalReferredUsers() {
    return db.user.count({
      where: {
        parentRefKey: {
          not: null,
        },
      },
    })
  }

  public getTotalUsersByRole(role: Role) {
    return db.user.count({
      where: {
        role,
      },
    })
  }

  public async banUserById(data: BanUserByIdData) {
    const userIdToBan = data.userId

    await db.$transaction([
      db.user.update({
        where: { id: userIdToBan },
        data: { isBanned: true },
      }),
      db.ban.create({
        data: {
          bannedByUserId: data.bannedByUserId,
          userId: userIdToBan,
          banReason: data.reason,
        },
      }),
    ])
  }

  public async getLatestBan(userId: string) {
    return db.ban.findFirst({
      where: {
        userId,
        unbannedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    })
  }

  public async unbanUserById(data: UnbanUserByIdData) {
    const userIdToUnban = data.userId

    await db.$transaction([
      db.user.update({
        where: { id: userIdToUnban },
        data: { isBanned: false },
      }),
      db.ban.update({
        where: {
          id: data.latestBanId,
        },
        data: {
          unbannedAt: new Date(),
          unbannedByUserId: data.unbannedByUserId,
          unbanReason: data.reason,
        },
      }),
    ])
  }

  public async deleteUserById(userId: string) {
    return db.user.delete({
      where: {
        id: userId,
      },
    })
  }

  public async createVerificationToken(
    data: CreateVerificationTokenArgs["input"]
  ) {
    function hashToken(token: string) {
      return createHash("sha256")
        .update(`${token}${process.env.NEXTAUTH_SECRET}`)
        .digest("hex")
    }

    await db.verificationToken.create({
      data: {
        identifier: data.email,
        token: hashToken(data.token),
        // expire in 1 minute
        expires: new Date(Date.now() + 60000),
      },
    })
  }

  public getReferralCountWithOnboarding(userId: string) {
    return db.referral.count({
      where: {
        referrerId: userId,
        referee: {
          hasOnboarded: true,
        },
      },
    })
  }
}

export const adminUserRepository = new AdminUserRepository()
