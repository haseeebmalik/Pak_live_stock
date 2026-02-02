/*eslint-disable import/order*/
"use client"

import { useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { nameSchema } from "@package/validations"
import { useForm } from "react-hook-form"

import type { Name } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"

export function useChangeName() {
  const { t } = useTranslation("profile")
  const { user } = useAuth()
  const { toast } = useToast()
  const utils = api.useUtils()

  const form = useForm<Name>({
    resolver: zodResolver(nameSchema),
    defaultValues: {
      name: user?.name || "",
    },
  })

  useEffect(() => {
    if (user?.name) {
      form.setValue("name", user.name)
    }
  }, [form, user?.name])

  const changeNameMutation = api.user.changeName.useMutation({
    onSuccess: async () => {
      form.reset()
      await utils.user.getMe.invalidate()
      toast({
        title: t("toast.changeNameSuccess"),
      })
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.changeNameErrorTitle"),
        description: error.message || t("toast.changeNameErrorDescription"),
      })
    },
  })

  const onChangeName = useCallback(
    async (values: Name) => {
      if (user?.id) {
        await changeNameMutation.mutateAsync({
          ...values,
        })
      }
    },
    [changeNameMutation, user?.id]
  )

  return { form, onChangeName, changeNameMutation }
}
