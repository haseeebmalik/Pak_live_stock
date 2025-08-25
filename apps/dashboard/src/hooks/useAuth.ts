import { useCallback } from "react"

import { isSubscribed } from "@package/utils"
import { signIn, signOut, useSession } from "next-auth/react"

import type { RouterOutputs } from "@package/api"

import { api } from "@/lib/trpc/react"

type UserInitializerProps = {
  initialUser?: RouterOutputs["user"]["getMe"]
}

export function useAuth({ initialUser }: UserInitializerProps = {}) {
  const { data: session, status } = useSession()
  const isAuthenticated = status === "authenticated"

  const userQuery = api.user.getMe.useQuery(undefined, {
    enabled: !!session && isAuthenticated,
    initialData: initialUser,
    retry: 1,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })

  const handleAuth = useCallback(async () => {
    if (isAuthenticated) {
      await signOut()
    } else {
      // await signIn(undefined, { callbackUrl: "/" })  // Always redirect to listings
      await signIn()
    }
  }, [isAuthenticated])

  // Merge session data with query data for immediate availability
  const user =
    userQuery.data ||
    (session?.user
      ? {
          ...session.user,
          subscription: undefined, // Will be loaded by query
        }
      : undefined)

  return {
    isAuthenticated,
    isSubscribed: isSubscribed(userQuery.data?.subscription),
    userQuery,
    user,
    handleAuth,
    signIn,
    signOut,
  }
}
