"use client"

import { useCallback, useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { profileSchema } from "@package/validations"
import { useForm } from "react-hook-form"

import type { Profile } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { defaultCountryCode } from "@/lib/countryCodes"
import { api } from "@/lib/trpc/react"

export function useUpdateProfile() {
  const { user } = useAuth()
  const { toast } = useToast()
  const utils = api.useUtils()

  const form = useForm<Profile>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      countryCode: defaultCountryCode.phoneCode,
      phone: "",
    },
  })

  useEffect(() => {
    if (user?.name || user?.phone || user?.countryCode) {
      form.setValue("name", user.name || "")

      // Use separate countryCode and phone fields from database
      form.setValue(
        "countryCode",
        user.countryCode || defaultCountryCode.phoneCode
      )
      form.setValue("phone", user.phone || "")
    }
  }, [form, user?.name, user?.phone, user?.countryCode])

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
          name: values.name,
          countryCode: values.countryCode,
          phone: values.phone,
        })
      }
    },
    [updateProfileMutation, user?.id]
  )

  return { form, onUpdateProfile, updateProfileMutation }
}
