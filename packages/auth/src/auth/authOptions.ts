/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable import/no-default-export */
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { db } from "@package/db"
// eslint-disable-next-line import/order
import { MagicLinkSignIn, sendEmail } from "@package/email"

// eslint-disable-next-line import/no-named-as-default
import EmailProvider from "next-auth/providers/email"
import GitHubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"

import type { UserSession } from "../types"
import type { $Enums, Account } from "@package/db"
import type {
  Account as AuthAccount,
  DefaultSession,
  NextAuthOptions,
  Session,
  TokenSet,
} from "next-auth"
import type { Adapter } from "next-auth/adapters"
import type { DefaultJWT } from "next-auth/jwt"

export type ExtendedSession = {
  id: string
  role: $Enums.Role
  hasOnboarded: boolean
  isBanned: boolean
}

type RefreshAccessTokenError = "RefreshAccessTokenError"

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT, ExtendedSession {
    error?: RefreshAccessTokenError
  }
}

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: UserSession
    error?: RefreshAccessTokenError
  }
}

async function updateRefreshToken(account: AuthAccount) {
  try {
    await db.account.update({
      where: {
        provider_providerAccountId: {
          provider: account.provider,
          providerAccountId: account.providerAccountId,
        },
      },
      data: {
        refresh_token: account.refresh_token,
        access_token: account.access_token,
        expires_at: account.expires_at,
      },
    })
  } catch (error) {
    console.error("Error updating refresh token", error)
  }
}

/**
 * Takes a token, and returns a new token with updated
 * `accessToken` and `accessTokenExpires`. If an error occurs,
 * returns the old token and an error property
 */
async function refreshAccessToken(dbAccount: Account, session: Session) {
  try {
    // https://accounts.google.com/.well-known/openid-configuration
    // We need the `token_endpoint`.
    const response = await fetch("https://oauth2.googleapis.com/token", {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        grant_type: "refresh_token",
        refresh_token: dbAccount.refresh_token!,
      }),
      method: "POST",
    })

    const tokens: TokenSet = await response.json()

    if (!response.ok) throw tokens

    await db.account.update({
      data: {
        access_token: tokens.access_token,
        expires_at: Math.floor(
          Date.now() / 1000 + (tokens.expires_in as number)
        ),
        refresh_token: tokens.refresh_token ?? dbAccount.refresh_token,
      },
      where: {
        provider_providerAccountId: {
          provider: "google",
          providerAccountId: dbAccount.providerAccountId,
        },
      },
    })
  } catch (error) {
    console.error("Error refreshing access token", error)
    // The error property will be used client-side to handle the refresh token error
    session.error = "RefreshAccessTokenError"
  }
}

const scopes = [
  "openid",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
]

const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db) as Adapter,
  session: {
    strategy: "jwt",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          scope: scopes.join(" "),
        },
      },
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    EmailProvider({
      type: "email",
      sendVerificationRequest: async ({ identifier: email, url }) => {
        // Call the cloud Email provider API for sending emails

        try {
          if (process.env.NEXT_PUBLIC_APP_ENV === "development") {
            console.log("[DEV][Auth] Magic link for", email, "→", url)
            return
          }
          await sendEmail({
            email: [email],
            subject: "Magic Link Sign In/Register",
            react: MagicLinkSignIn({
              email: email,
              url,
            }),
          })
        } catch (error) {
          throw new Error(JSON.stringify(error))
        }
      },
    }),
  ],
  // Note: NextAuth pages config doesn't support dynamic values
  // Middleware will handle locale-specific redirects
  pages: {
    signIn: "/signin", // Will be redirected by middleware to /{locale}/signin
    signOut: "/signin",
  },
  callbacks: {
    async jwt({ token, user, account }) {
      // User and account is only returned on sign in
      // Token is returned for every authentication session

      const dbUser = await db.user.findFirst({
        where: {
          email: token.email,
        },
      })

      if (!dbUser) {
        if (user) {
          token.id = user.id
        }
        return token
      }

      if (account?.provider === "google") {
        await updateRefreshToken(account)
      }

      // These are forwarded to the session in the token object
      return {
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        picture: dbUser.image,
        role: dbUser.role,
        hasOnboarded: dbUser.hasOnboarded,
        isBanned: dbUser.isBanned,
      }
    },
    async session({ token, session }) {
      const dbAccount = await db.account.findFirst({
        where: {
          userId: token.id,
        },
      })

      if (
        dbAccount?.expires_at &&
        dbAccount.expires_at * 1000 < Date.now() &&
        dbAccount.provider === "google"
      ) {
        await refreshAccessToken(dbAccount, session)
      }

      // Forward the content of the token to the session so it's available client-side
      if (token) {
        session.user.id = token.id
        session.user.name = token.name
        session.user.email = token.email
        session.user.image = token.picture
        session.user.role = token.role
        session.user.hasOnboarded = token.hasOnboarded
        session.user.isBanned = token.isBanned
      }

      return session
    },
  },
}

export default authOptions
