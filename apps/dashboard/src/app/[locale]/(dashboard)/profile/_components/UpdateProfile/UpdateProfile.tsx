/* eslint-disable react/jsx-max-depth, import/order */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"

import { useAuth } from "@/hooks/useAuth"
import {
  getPhoneHelpText,
  getPhonePlaceholder,
  validatePhoneNumber,
} from "@/lib/phoneUtils"

import { useUpdateProfile } from "../../_hooks/useUpdateProfile"
import { CountryCodeSelector } from "../CountryCodeSelector/CountryCodeSelector"

export function UpdateProfile() {
  const { t } = useTranslation("profile")
  const { user, userQuery } = useAuth()
  const { form, onUpdateProfile, updateProfileMutation } = useUpdateProfile()
  const [phoneError, setPhoneError] = useState<string>("")

  // Watch country code and phone number for real-time validation
  const watchedCountryCode = form.watch("countryCode")

  // Handle phone number input with country-specific formatting
  const handlePhoneChange = (value: string) => {
    setPhoneError("")

    // Validate the phone number
    const validation = validatePhoneNumber(watchedCountryCode, value)
    if (!validation.isValid) {
      setPhoneError(validation.errorMessage || t("updateProfile.invalidPhone"))
    }

    form.setValue("phone", value)
  }

  // Handle country code change
  const handleCountryCodeChange = (countryCode: string) => {
    setPhoneError("")
    form.setValue("countryCode", countryCode)

    // Clear phone number when country changes to avoid confusion
    form.setValue("phone", "")
  }

  // Format phone number for display - this will be handled in the useEffect in the hook

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader className="pb-4">
        <CardTitle className="text-2xl font-semibold">
          {t("updateProfile.title")}
        </CardTitle>
        <CardDescription className="text-base">
          {t("updateProfile.description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Form {...form}>
          <form className="w-full space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-medium">
                    {t("updateProfile.nameLabel")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="h-11"
                      disabled={userQuery.isPending}
                      placeholder={
                        user?.name || t("updateProfile.namePlaceholder")
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <FormLabel className="text-sm font-medium">
                {t("updateProfile.phoneLabel")}
              </FormLabel>
              <div className="space-y-2">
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
                            className="h-11 w-full"
                            disabled={userQuery.isPending}
                            value={field.value}
                            placeholder={getPhonePlaceholder(
                              watchedCountryCode
                            )}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                          />
                        </FormControl>
                        {phoneError && (
                          <p className="text-sm text-red-600">{phoneError}</p>
                        )}
                        {getPhoneHelpText(watchedCountryCode, () =>
                          t("updateProfile.phoneHelpPakistan")
                        ) && (
                          <p className="text-xs text-muted-foreground">
                            {getPhoneHelpText(watchedCountryCode, () =>
                              t("updateProfile.phoneHelpPakistan")
                            )}
                          </p>
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-700">
                  <p className="font-medium">{t("updateProfile.noteTitle")}</p>
                  <p>{t("updateProfile.note")}</p>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="border-t bg-muted/30 p-6">
        <Button
          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:shadow-xl sm:w-auto"
          disabled={updateProfileMutation.isPending}
          isLoading={updateProfileMutation.isPending}
          size="lg"
          onClick={form.handleSubmit(onUpdateProfile)}
        >
          {t("updateProfile.saveChanges")}
        </Button>
      </CardFooter>
    </Card>
  )
}
