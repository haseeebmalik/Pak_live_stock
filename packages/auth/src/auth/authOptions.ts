/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable import/no-default-export, max-depth*/
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { db, ReferralType } from "@package/db"
// eslint-disable-next-line import/order
import {
  getEmailTranslations,
  logDevEmailState,
  MagicLinkSignIn,
  sendEmail,
  shouldSendEmail,
} from "@package/email"

// Import EmailProvider as default export
// eslint-disable-next-line import/no-named-as-default
import { signinSchema } from "@package/validations"
import { cookies } from "next/headers"
import Credentials from "next-auth/providers/credentials"
import Email from "next-auth/providers/email"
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

import { verifyPassword } from "./password"
import { verifyTurnstileToken } from "../utils/turnstile"

export type ExtendedSession = {
  id: string
  role: $Enums.Role
  hasOnboarded: boolean
  isBanned: boolean
  phone?: string | null
  countryCode?: string | null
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
    // eslint-disable-next-line no-console
    // console.error("Error updating refresh token", error)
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
    // eslint-disable-next-line no-console
    // console.error("Error refreshing access token", error)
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
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  jwt: {
    maxAge: 30 * 24 * 60 * 60, // 30 days
    secret: process.env.NEXTAUTH_SECRET, // Ensure JWT secret is properly set
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        turnstileToken: { label: "Turnstile Token", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials) {
          return null
        }

        // Validate and normalize input
        const parsed = signinSchema.safeParse({
          email: credentials.email,
          password: credentials.password,
          turnstileToken: credentials.turnstileToken,
        })
        if (!parsed.success) {
          return null
        }

        try {
          // Verify Turnstile token when enabled
          const verifyResult = await verifyTurnstileToken({
            token: parsed.data.turnstileToken,
          })
          if (!verifyResult.success) {
            // Log Turnstile verification failure for debugging
            // console.error("Turnstile verification failed:", {
            //   errorCodes: verifyResult["error-codes"],
            //   errorMessage: verifyResult.errorMessage,
            //   skipped: verifyResult.skipped,
            //   bypassed: verifyResult.bypassed,
            // })
            return null
          }

          const user = await db.user.findUnique({
            where: { email: parsed.data.email },
          })

          if (!user?.password) {
            return null
          }

          // Check if email is verified (uncomment if you want to enforce email verification)
          // if (!user.emailVerified) {
          //   throw new Error("Please verify your email address before signing in")
          // }

          const isValid = await verifyPassword(
            parsed.data.password,
            user.password
          )

          if (!isValid) {
            return null
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
          }
        } catch (error) {
          // Authentication error
          return null
        }
      },
    }),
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
      // Allow linking Google accounts to existing accounts with same email
      // Note: This can be risky if users can sign up with unverified emails
      allowDangerousEmailAccountLinking: true,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    }),
    Email({
      type: "email",
      sendVerificationRequest: async ({ identifier: email, url }) => {
        // Call the cloud Email provider API for sending emails
        // In dev, send only if SEND_EMAIL_IN_DEV=true; otherwise log link
        const willSend = shouldSendEmail()
        logDevEmailState("magic link")
        try {
          if (!willSend) {
            // eslint-disable-next-line no-console
            console.log("[DEV][Auth] Magic link for", email, "→", url)
            return
          }
          const t = getEmailTranslations(undefined).magicLink
          await sendEmail({
            email: [email],
            subject: t.subject,
            react: MagicLinkSignIn({
              email: email,
              url,
              locale: undefined,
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
    async jwt({ token, user, account, trigger }) {
      // User and account is only returned on sign in
      // Token is returned for every authentication session

      // Handle session update trigger immediately - this is the key for instant updates
      if (trigger === "update" && token?.id) {
        try {
          // Session update triggered, fetching fresh user data
          const dbUser = await db.user.findUnique({
            where: { id: token.id },
            select: {
              name: true,
              role: true,
              hasOnboarded: true,
              isBanned: true,
              phone: true,
              countryCode: true,
            },
          })
          if (dbUser) {
            token.name = dbUser.name ?? token.name
            token.role = dbUser.role
            token.hasOnboarded = dbUser.hasOnboarded
            token.isBanned = dbUser.isBanned
            token.phone = dbUser.phone ?? null
            token.countryCode = dbUser.countryCode ?? null

            // Onboarding status updated
          }
          // Return immediately - no further processing needed
          return token
        } catch (error) {
          // Error refreshing user data on session update
          return token
        }
      }

      // On initial sign in, populate token with user data
      if (user) {
        // For credentials provider, fetch complete user data from database
        if (account?.provider === "credentials") {
          const dbUser = await db.user.findUnique({
            where: { id: user.id },
          })

          if (dbUser) {
            return {
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              picture: dbUser.image,
              role: dbUser.role,
              hasOnboarded: dbUser.hasOnboarded,
              isBanned: dbUser.isBanned,
              phone: dbUser.phone,
              countryCode: dbUser.countryCode,
            }
          }
        }

        // For OAuth providers (google, github), verify Turnstile token if enabled
        if (account?.provider === "google" || account?.provider === "github") {
          try {
            const cookieStore = await cookies()
            const turnstileToken = cookieStore.get(
              "oauth_turnstileToken"
            )?.value

            // Always verify Turnstile token (this will return success: true, skipped: true if Turnstile is disabled)
            const verifyResult = await verifyTurnstileToken({
              token: turnstileToken
                ? decodeURIComponent(turnstileToken)
                : undefined,
            })

            // Only reject if verification explicitly failed (not skipped/bypassed)
            // If Turnstile is enabled but no token provided, verification will fail
            if (
              !verifyResult.success &&
              !verifyResult.skipped &&
              !verifyResult.bypassed
            ) {
              // Log Turnstile verification failure for debugging
              // console.error("Turnstile verification failed for OAuth:", {
              //   provider: account.provider,
              //   errorCodes: verifyResult["error-codes"],
              //   errorMessage: verifyResult.errorMessage,
              //   skipped: verifyResult.skipped,
              //   bypassed: verifyResult.bypassed,
              // })

              // Clear the cookie if it exists
              if (turnstileToken) {
                cookieStore.delete("oauth_turnstileToken")
              }

              // Throw error to reject authentication (JWT callback must return JWT, not null)
              throw new Error(
                verifyResult.errorMessage || "Turnstile verification failed"
              )
            }

            // Clear the cookie after verification (successful or skipped)
            if (turnstileToken) {
              cookieStore.delete("oauth_turnstileToken")
            }
          } catch (error) {
            // If it's a Turnstile verification error, re-throw it
            if (error instanceof Error && error.message.includes("Turnstile")) {
              throw error
            }
            // If cookie access fails, log but don't reject (might be disabled or cookie API issue)
            // console.error("Error verifying Turnstile token for OAuth:", error)
            // Don't reject on error - let it proceed (Turnstile might be disabled or cookie access failed)
          }
        }

        // For other providers (email, google, github), fetch from database
        const dbUser = await db.user.findFirst({
          where: {
            email: user.email,
          },
        })

        if (!dbUser) {
          if (user) {
            token.id = user.id
          }
          return token
        }

        // Handle parentRef for OAuth signups (google, github)
        // Only process if user doesn't already have a parentRefKey (new signup, not existing user)
        if (
          (account?.provider === "google" || account?.provider === "github") &&
          !dbUser.parentRefKey
        ) {
          try {
            const cookieStore = await cookies()
            const parentRefCookie = cookieStore.get("oauth_parentRef")?.value

            if (parentRefCookie) {
              const parentRef = decodeURIComponent(parentRefCookie)

              // Find the user with this refKey
              const parentUser = await db.user.findUnique({
                where: { refKey: parentRef },
                select: { id: true, role: true },
              })

              if (parentUser) {
                // Use transaction to ensure atomicity of user update and referral creation
                // This ensures both operations succeed or both fail together
                await db.$transaction(
                  async (tx) => {
                    // Update user with parentRefKey
                    await tx.user.update({
                      where: { id: dbUser.id },
                      data: { parentRefKey: parentRef },
                    })

                    // Create Referral record
                    // NOTE: Referral type is initially set to BUYER (default for CLIENT role)
                    // It will be updated to SELLER when user completes onboarding and selects SELLER role
                    await tx.referral.create({
                      data: {
                        referrerId: parentUser.id,
                        refereeId: dbUser.id,
                        referralType: ReferralType.BUYER, // Default to BUYER, will be updated during onboarding if user becomes SELLER
                      },
                    })
                  },
                  {
                    maxWait: 10000, // Maximum time to wait for a transaction slot (10 seconds)
                    timeout: 30000, // Maximum time the transaction can run (30 seconds)
                  }
                )

                // Update dbUser object for return value
                dbUser.parentRefKey = parentRef
              }

              // Clear the cookie after processing (successful or not)
              cookieStore.delete("oauth_parentRef")
            }
          } catch (error) {
            // Log error but don't fail authentication
            // Silently ignore if parentRef processing fails
            // console.error("Error processing parentRef for OAuth signup:", error)
          }
        }

        if (account?.provider === "google") {
          await updateRefreshToken(account)
        }

        return {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          picture: dbUser.image,
          role: dbUser.role,
          hasOnboarded: dbUser.hasOnboarded,
          isBanned: dbUser.isBanned,
          phone: dbUser.phone,
          countryCode: dbUser.countryCode,
        }
      }

      // For subsequent requests, refresh critical fields from DB occasionally
      // Only refresh every 5 minutes to reduce DB load (session updates are handled above)
      const shouldRefresh =
        !token.iat || Date.now() - (token.iat as number) * 1000 > 5 * 60 * 1000

      if (token?.id && shouldRefresh) {
        try {
          const dbUser = await db.user.findUnique({
            where: { id: token.id },
            select: {
              name: true,
              role: true,
              hasOnboarded: true,
              isBanned: true,
              phone: true,
              countryCode: true,
            },
          })
          if (dbUser) {
            token.name = dbUser.name ?? token.name
            token.role = dbUser.role
            token.hasOnboarded = dbUser.hasOnboarded
            token.isBanned = dbUser.isBanned
            token.phone = dbUser.phone ?? null
            token.countryCode = dbUser.countryCode ?? null

            // Onboarding status updated
          }
        } catch (error) {
          // Log error but don't fail the token - use cached values
        }
      }

      return token
    },
    async session({ token, session }) {
      // Only check for token refresh for OAuth providers, not for credentials
      try {
        const dbAccount = await db.account.findFirst({
          where: {
            userId: token.id,
          },
          select: {
            expires_at: true,
            provider: true,
            refresh_token: true,
            providerAccountId: true,
          },
        })

        if (
          dbAccount?.expires_at &&
          dbAccount.expires_at * 1000 < Date.now() &&
          dbAccount.provider === "google" &&
          dbAccount.refresh_token
        ) {
          await refreshAccessToken(dbAccount as Account, session)
        }
      } catch (error) {
        // Log error but don't fail the session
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
        // propagate phone and countryCode to session
        ;(session.user as UserSession).phone = (
          token as unknown as UserSession
        ).phone
        ;(session.user as UserSession).countryCode = (
          token as unknown as UserSession
        ).countryCode

        // Session updated
      }

      return session
    },
  },
}

export default authOptions
