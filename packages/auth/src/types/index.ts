import { $Enums } from "@package/db"

import type { ExtendedSession } from "../auth/authOptions"
import type { Prisma } from "@package/db"
import type { Session, User } from "next-auth"

export const ROLES = $Enums.Role

export type RoleTypes = keyof typeof ROLES

export type FullUser = Prisma.UserGetPayload<{
  include: {
    subscription: true
  }
}>

export type UserSession = User & ExtendedSession

export type SessionUser = Session["user"]
