/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"
import { useToast } from "@package/ui/toast"
import { profileSchema } from "@package/validations"
import { useForm } from "react-hook-form"

import type { Profile } from "@package/validations"

import { CountryCodeSelector } from "@/app/[locale]/(dashboard)/profile/_components/CountryCodeSelector/CountryCodeSelector"
import { useAuth } from "@/hooks/useAuth"
import { defaultCountryCode } from "@/lib/countryCodes"
import {
  formatPhoneForDisplay,
  formatPhoneForStorage,
  getPhoneHelpText,
  getPhonePlaceholder,
  parsePhoneNumber,
  validatePhoneNumber,
} from "@/lib/phoneUtils"
import { api } from "@/lib/trpc/react"

interface PhoneUpdateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: (newPhone?: string) => void
}

export function PhoneUpdateDialog({
  open,
  onOpenChange,
  onSuccess,
}: PhoneUpdateDialogProps) {
  const { t } = useTranslation("common")
  const { user, userQuery } = useAuth()
  const { toast } = useToast()
  const utils = api.useUtils()
  const [phoneError, setPhoneError] = useState<string>("")

  const form = useForm<Profile>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      countryCode: defaultCountryCode.phoneCode,
      phone: "",
    },
  })

  // Update form when user data loads or dialog opens
  useEffect(() => {
    if (open && user) {
      form.setValue("name", user.name || "")
      setPhoneError("")

      if (user.phone) {
        const { countryCode, phoneNumber } = parsePhoneNumber(user.phone)
        form.setValue("countryCode", countryCode)
        const displayPhone = formatPhoneForDisplay(countryCode, phoneNumber)
        form.setValue("phone", displayPhone)
      } else {
        form.setValue(
          "countryCode",
          user.countryCode || defaultCountryCode.phoneCode
        )
        form.setValue("phone", "")
      }
    } else if (!open) {
      // Reset form and errors when dialog closes
      setPhoneError("")
      form.reset()
    }
  }, [open, user, form])

  const watchedCountryCode = form.watch("countryCode")

  const updateProfileMutation = api.user.updateProfile.useMutation({
    onSuccess: (_, variables) => {
      // Show success toast
      toast({
        title: t("phoneUpdateDialog.toastSuccess"),
      })
      // Invalidate queries to refresh user data
      void utils.user.getMe.invalidate()
      // Close dialog
      onOpenChange(false)
      // Call success callback with the new phone number
      onSuccess?.(variables.phone)
    },
    onError: (error) => {
      toast({
        title: t("phoneUpdateDialog.toastErrorTitle"),
        description:
          error.message || t("phoneUpdateDialog.toastErrorDescription"),
        variant: "destructive",
      })
    },
  })

  const handlePhoneChange = (value: string) => {
    setPhoneError("")
    const validation = validatePhoneNumber(watchedCountryCode, value)
    if (!validation.isValid) {
      setPhoneError(
        validation.errorMessage || t("phoneUpdateDialog.invalidPhone")
      )
    }
    form.setValue("phone", value)
  }

  const handleCountryCodeChange = (countryCode: string) => {
    setPhoneError("")
    form.setValue("countryCode", countryCode)
    form.setValue("phone", "")
  }

  const onSubmit = async (values: Profile) => {
    if (!user?.id) return

    const phoneWithCountryCode = values.phone
      ? formatPhoneForStorage(values.countryCode, values.phone)
      : ""

    if (!phoneWithCountryCode) {
      setPhoneError(t("phoneUpdateDialog.phoneRequired"))
      return
    }

    await updateProfileMutation.mutateAsync({
      name: values.name,
      countryCode: values.countryCode,
      phone: phoneWithCountryCode,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-auto w-[calc(100%-2rem)] max-w-[500px] sm:w-[calc(100%-3rem)]">
        <DialogHeader>
          <DialogTitle>{t("phoneUpdateDialog.title")}</DialogTitle>
          <DialogDescription>
            {t("phoneUpdateDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              // Use handleSubmit which will call onSubmit with validated data
              // Pass the event to handleSubmit, but it will be handled internally
              const submitHandler = form.handleSubmit(onSubmit)
              void submitHandler(e)
            }}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("phoneUpdateDialog.nameLabel")}</FormLabel>
                  <FormControl>
                    <Input
                      disabled={userQuery.isPending}
                      placeholder={t("phoneUpdateDialog.namePlaceholder")}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <FormLabel>{t("phoneUpdateDialog.phoneLabel")}</FormLabel>
              <div className="flex flex-col gap-2 sm:flex-row">
                <FormField
                  control={form.control}
                  name="countryCode"
                  render={({ field }) => (
                    <FormItem className="w-full sm:w-auto sm:min-w-[140px]">
                      <FormControl>
                        <CountryCodeSelector
                          disabled={userQuery.isPending}
                          value={field.value}
                          onValueChange={handleCountryCodeChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem className="min-w-0 flex-1">
                      <FormControl>
                        <Input
                          disabled={userQuery.isPending}
                          placeholder={getPhonePlaceholder(watchedCountryCode)}
                          value={field.value}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                        />
                      </FormControl>
                      {phoneError && (
                        <p className="text-sm text-red-600">{phoneError}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {watchedCountryCode === "+92"
                          ? t("phoneUpdateDialog.phoneHelpPakistan")
                          : getPhoneHelpText(watchedCountryCode)}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-700">
                <p className="font-medium">
                  {t("phoneUpdateDialog.noteTitle")}
                </p>
                <p>{t("phoneUpdateDialog.note")}</p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                disabled={updateProfileMutation.isPending}
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t("phoneUpdateDialog.cancel")}
              </Button>
              <Button
                disabled={updateProfileMutation.isPending}
                isLoading={updateProfileMutation.isPending}
                type="submit"
                onClick={(e) => {
                  e.stopPropagation()
                }}
              >
                {t("phoneUpdateDialog.update")}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
