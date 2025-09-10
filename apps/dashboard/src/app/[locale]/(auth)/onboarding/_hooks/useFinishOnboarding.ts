"use client"

import { useSession } from "next-auth/react"

import { api } from "@/lib/trpc/react"

export function useFinishOnboarding() {
  const { update } = useSession()

  return api.user.updateUserOnboarding.useMutation({
    onSuccess: async () => {
      // Force session refresh to update hasOnboarded status
      await update()
      // Use window.location.href to force a full page reload and bypass middleware cache
      window.location.href = "/"
    },
  })
}
