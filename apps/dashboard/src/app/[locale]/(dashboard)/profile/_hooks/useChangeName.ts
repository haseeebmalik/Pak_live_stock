"use client"

import { useCallback, useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { nameSchema } from "@package/validations"
import { useForm } from "react-hook-form"

import type { Name } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"

export function useChangeName() {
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
        variant: "success",
        title: "Success",
        description: "Name changed successfully!",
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
