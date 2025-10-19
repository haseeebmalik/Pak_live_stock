"use client"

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

import { useUpdateProfile } from "../../_hooks/useUpdateProfile"
import { CountryCodeSelector } from "../CountryCodeSelector/CountryCodeSelector"

export function UpdateProfile() {
  const { user, userQuery } = useAuth()
  const { form, onUpdateProfile, updateProfileMutation } = useUpdateProfile()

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
                          onValueChange={field.onChange}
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
                          placeholder="Enter phone number"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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
