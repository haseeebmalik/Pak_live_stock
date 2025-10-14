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

export function UpdateProfile() {
  const { user, userQuery } = useAuth()
  const { form, onUpdateProfile, updateProfileMutation } = useUpdateProfile()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <CardDescription>Update your name and phone number.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form className="w-full space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      disabled={userQuery.isPending}
                      placeholder={user?.name || "Name"}
                      {...field}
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
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      disabled={userQuery.isPending}
                      placeholder={user?.phone ?? "Phone number"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>
      <CardFooter className="border-t px-6 py-4">
        <Button
          disabled={updateProfileMutation.isPending}
          isLoading={updateProfileMutation.isPending}
          onClick={form.handleSubmit(onUpdateProfile)}
        >
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  )
}
