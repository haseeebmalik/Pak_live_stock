"use client"

import { useState } from "react"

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
  formatPhoneForDisplay,
  getPhoneHelpText,
  getPhonePlaceholder,
  validatePhoneNumber,
} from "@/lib/phoneUtils"

import { useUpdateProfile } from "../../_hooks/useUpdateProfile"
import { CountryCodeSelector } from "../CountryCodeSelector/CountryCodeSelector"

export function UpdateProfile() {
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
      setPhoneError(validation.errorMessage || "Invalid phone number")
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
          Profile Information
        </CardTitle>
        <CardDescription className="text-base">
          Update your name and phone number.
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
                  <FormLabel className="text-sm font-medium">Name</FormLabel>
                  <FormControl>
                    <Input
                      className="h-11"
                      disabled={userQuery.isPending}
                      placeholder={user?.name || "Enter your name"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <FormLabel className="text-sm font-medium">
                Phone Number
              </FormLabel>
              {user?.phone ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 rounded-md border bg-muted/50 p-3">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-medium">
                        {formatPhoneForDisplay(
                          user.countryCode || "+92",
                          user.phone
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 text-amber-600">
                        <svg
                          className="size-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            clipRule="evenodd"
                            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                            fillRule="evenodd"
                          />
                        </svg>
                      </div>
                      <div className="text-sm text-amber-800">
                        <p className="font-medium">
                          Mobile number cannot be changed
                        </p>
                        <p className="mt-1 text-xs">
                          Your mobile number is permanently linked to your
                          account for security purposes. Please ensure you enter
                          the correct number as it cannot be updated later.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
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
                              onChange={(e) =>
                                handlePhoneChange(e.target.value)
                              }
                            />
                          </FormControl>
                          {phoneError && (
                            <p className="text-sm text-red-600">{phoneError}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {getPhoneHelpText(watchedCountryCode)}
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5 text-amber-600">
                        <svg
                          className="size-4"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            clipRule="evenodd"
                            d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                            fillRule="evenodd"
                          />
                        </svg>
                      </div>
                      <div className="text-sm text-amber-800">
                        <p className="font-medium">
                          Important: Mobile number is one-time only
                        </p>
                        <p className="mt-1 text-xs">
                          Once you save your mobile number, it cannot be changed
                          later. Please double-check that you enter the correct
                          number.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="border-t bg-muted/30 p-6">
        <Button
          className="h-11 w-full px-8 sm:w-auto"
          disabled={updateProfileMutation.isPending}
          isLoading={updateProfileMutation.isPending}
          size="lg"
          onClick={form.handleSubmit(onUpdateProfile)}
        >
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  )
}
