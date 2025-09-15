"use client"

import { useSession } from "next-auth/react"

import { api } from "@/lib/trpc/react"

export function useFinishOnboarding() {
  const { update } = useSession()

  return api.user.updateUserOnboarding.useMutation({
    onSuccess: async () => {
      try {
        await update()
        window.location.href = "/"
      } catch (_error) {
        window.location.href = "/"
      }
    },
    onError: () => {
      // error handling is managed by the mutation consumer/UI
    },
  })
}
