/*eslint-disable import/order, sort-imports*/
"use client"

import { useCallback, useMemo } from "react"
import { useTranslation } from "react-i18next"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { signOut } from "next-auth/react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

type UseDeleteUserProps = {
  userEmail: string
}

export function useDeleteMyAccount({ userEmail }: UseDeleteUserProps) {
  const { t } = useTranslation("profile")
  const { toast } = useToast()
  const { locale } = useLocale()

  const deleteUserMutation = api.user.deleteMe.useMutation({
    onSuccess: async () => {
      toast({
        title: t("toast.deleteAccountSuccess"),
      })
      await new Promise((resolve) => setTimeout(resolve, 3000))
      await signOut({ redirect: true, callbackUrl: `/${locale}/` })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.deleteAccountErrorTitle"),
        description: error.message || t("toast.deleteAccountErrorDescription"),
      })
    },
  })

  const deleteAccountSchema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, "Email is required")
          .refine(
            (value) => value === userEmail,
            "Email must match your account email"
          ),
      }),
    [userEmail]
  )

  const form = useForm<z.infer<typeof deleteAccountSchema>>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: {
      email: "",
    },
  })

  const onSubmit = useCallback(async () => {
    await deleteUserMutation.mutateAsync()
  }, [deleteUserMutation])

  return { form, onSubmit, deleteUserMutation }
}
