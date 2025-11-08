"use client"

import { useCallback, useEffect } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { profileSchema } from "@package/validations"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import type { Profile } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"
import { defaultCountryCode } from "@/lib/countryCodes"
import {
  formatPhoneForDisplay,
  formatPhoneForStorage,
  parsePhoneNumber,
} from "@/lib/phoneUtils"
import { api } from "@/lib/trpc/react"

export function useUpdateProfile() {
  const { user } = useAuth()
  const { toast } = useToast()
  const utils = api.useUtils()
  const router = useRouter()
  const { locale } = useLocale()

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

      // Parse existing phone number to extract country code and local number
      if (user.phone) {
        const { countryCode, phoneNumber } = parsePhoneNumber(user.phone)
        form.setValue("countryCode", countryCode)
        // Format phone number for display (with leading zero for Pakistan)
        const displayPhone = formatPhoneForDisplay(countryCode, phoneNumber)
        form.setValue("phone", displayPhone)
      } else {
        form.setValue(
          "countryCode",
          user.countryCode || defaultCountryCode.phoneCode
        )
        form.setValue("phone", "")
      }
    }
  }, [form, user?.name, user?.phone, user?.countryCode])

  const updateProfileMutation = api.user.updateProfile.useMutation({
    onSuccess: async () => {
      // Don't reset the form - keep the current values
      await utils.user.getMe.invalidate()
      toast({
        variant: "success",
        title: "Success",
        description: "Profile updated successfully!",
      })

      // Check if user came from order create page
      if (typeof window !== "undefined") {
        const redirectToOrderCreate = localStorage.getItem(
          "redirectToOrderCreate"
        )
        if (redirectToOrderCreate === "true") {
          // Clear the redirect flag
          localStorage.removeItem("redirectToOrderCreate")
          // Set flag to scroll to phone section after redirect
          localStorage.setItem("scrollToPhoneSection", "true")
          // Redirect to order create page
          router.push(`/${locale}/client/orders/new`)
        }
      }
    },
  })

  const onUpdateProfile = useCallback(
    async (values: Profile) => {
      if (user?.id) {
        // If user already has a phone number, don't allow changing it
        if (user.phone) {
          await updateProfileMutation.mutateAsync({
            name: values.name,
            countryCode: user.countryCode || "+92", // Keep existing country code
            phone: user.phone, // Keep existing phone number
          })
        } else {
          // Store the phone number with country code in the phone field
          // and keep the countryCode field for UI purposes
          const phoneWithCountryCode = values.phone
            ? formatPhoneForStorage(values.countryCode, values.phone)
            : ""

          await updateProfileMutation.mutateAsync({
            name: values.name,
            countryCode: values.countryCode,
            phone: phoneWithCountryCode,
          })

          // After successful save, update the form with the formatted phone for display
          if (phoneWithCountryCode) {
            const { countryCode, phoneNumber } =
              parsePhoneNumber(phoneWithCountryCode)
            const displayPhone = formatPhoneForDisplay(countryCode, phoneNumber)
            form.setValue("phone", displayPhone)
          }
        }
      }
    },
    [updateProfileMutation, user?.id, user?.phone, user?.countryCode, form]
  )

  return { form, onUpdateProfile, updateProfileMutation }
}
