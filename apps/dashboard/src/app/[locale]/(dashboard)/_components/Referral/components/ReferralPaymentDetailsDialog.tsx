/* eslint-disable react/jsx-max-depth, import/order, @typescript-eslint/no-unnecessary-condition, react/jsx-sort-props */
"use client"

import { useEffect } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { useToast } from "@package/ui/toast"
import { referralPaymentDetailsSchema } from "@package/validations"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import type { ReferralPaymentDetails } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"

interface ReferralPaymentDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function ReferralPaymentDetailsDialog({
  open,
  onOpenChange,
  onSuccess,
}: ReferralPaymentDetailsDialogProps) {
  const { userQuery } = useAuth()
  const { toast } = useToast()
  const utils = api.useUtils()

  const form = useForm<ReferralPaymentDetails>({
    resolver: zodResolver(referralPaymentDetailsSchema),
    defaultValues: {
      referralPaymentAccNo: "",
      referralPaymentAccName: "",
      referralPaymentBankName: "easypaisa",
    },
  })

  // Update form when user data loads or dialog opens
  useEffect(() => {
    if (open && userQuery.data) {
      const userData = userQuery.data
      form.setValue(
        "referralPaymentAccNo",
        (userData as { referralPaymentAccNo?: string | null })
          .referralPaymentAccNo ?? ""
      )
      form.setValue(
        "referralPaymentAccName",
        (userData as { referralPaymentAccName?: string | null })
          .referralPaymentAccName ?? ""
      )
      form.setValue(
        "referralPaymentBankName",
        ((
          userData as { referralPaymentBankName?: string | null }
        ).referralPaymentBankName?.toLowerCase() as "easypaisa" | "jazzcash") ??
          "easypaisa"
      )
    } else if (!open) {
      // Reset form when dialog closes
      form.reset()
    }
  }, [open, userQuery.data, form])

  const updatePaymentDetailsMutation =
    api.user.updateReferralPaymentDetails.useMutation({
      onSuccess: () => {
        toast({
          title: "Payment details updated",
          description:
            "Your referral payment details have been updated successfully.",
          variant: "success",
        })
        void utils.user.getMe.invalidate()
        onOpenChange(false)
        onSuccess?.()
      },
      onError: (error) => {
        toast({
          title: "Error",
          description: error.message || "Failed to update payment details",
          variant: "destructive",
        })
      },
    })

  const onSubmit = async (values: ReferralPaymentDetails) => {
    await updatePaymentDetailsMutation.mutateAsync(values)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-auto w-[calc(100%-2rem)] max-w-[500px] rounded-2xl sm:w-[calc(100%-3rem)] sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle>Update Payment Details</DialogTitle>
          <DialogDescription>
            Add your payment account details to receive referral earnings. We
            need your account number, account name, and payment method
            (EasyPaisa or JazzCash).
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              const submitHandler = form.handleSubmit(onSubmit)
              void submitHandler(e)
            }}
          >
            <FormField
              control={form.control}
              name="referralPaymentBankName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Method</FormLabel>
                  <Select
                    disabled={userQuery.isPending}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="easypaisa">EasyPaisa</SelectItem>
                      <SelectItem value="jazzcash">JazzCash</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="referralPaymentAccNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <Input
                      disabled={userQuery.isPending}
                      placeholder="Enter your account number"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="referralPaymentAccName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Holder Name</FormLabel>
                  <FormControl>
                    <Input
                      disabled={userQuery.isPending}
                      placeholder="Enter account holder name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                disabled={updatePaymentDetailsMutation.isPending}
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={updatePaymentDetailsMutation.isPending}
                isLoading={updatePaymentDetailsMutation.isPending}
                type="submit"
              >
                Save Payment Details
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
