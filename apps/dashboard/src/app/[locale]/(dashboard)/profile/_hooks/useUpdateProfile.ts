"use client"

import { useCallback, useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { profileSchema } from "@package/validations"
import { useForm } from "react-hook-form"

import type { Profile } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"

export function useUpdateProfile() {
  const { user } = useAuth()
  const { toast } = useToast()
  const utils = api.useUtils()

  const form = useForm<Profile>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phone: user?.phone || "",
    },
  })

  useEffect(() => {
    if (user?.name || user?.phone) {
      form.setValue("name", user.name || "")
      form.setValue("phone", user.phone || "")
    }
  }, [form, user?.name, user?.phone])

  const updateProfileMutation = api.user.updateProfile.useMutation({
    onSuccess: async () => {
      form.reset()
      await utils.user.getMe.invalidate()
      toast({
        variant: "success",
        title: "Success",
        description: "Profile updated successfully!",
      })
    },
  })

  const onUpdateProfile = useCallback(
    async (values: Profile) => {
      if (user?.id) {
        await updateProfileMutation.mutateAsync({
          ...values,
        })
      }
    },
    [updateProfileMutation, user?.id]
  )

  return { form, onUpdateProfile, updateProfileMutation }
}
