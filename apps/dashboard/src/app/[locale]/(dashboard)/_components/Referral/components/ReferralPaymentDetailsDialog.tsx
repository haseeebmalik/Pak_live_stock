/* eslint-disable react/jsx-max-depth, import/order, @typescript-eslint/no-unnecessary-condition, react/jsx-sort-props */
"use client"

import { useEffect } from "react"
import { useTranslation } from "react-i18next"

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
  const { t } = useTranslation("common")
  const { t: tDashboard } = useTranslation("dashboard")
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
          title: t("toast.paymentDetailsUpdated"),
        })
        void utils.user.getMe.invalidate()
        onOpenChange(false)
        onSuccess?.()
      },
      onError: (error) => {
        toast({
          title: t("toast.errorTitle"),
          description: error.message || t("toast.failedToUpdatePaymentDetails"),
          variant: "destructive",
        })
      },
    })

  const onSubmit = async (values: ReferralPaymentDetails) => {
    await updatePaymentDetailsMutation.mutateAsync(values)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-auto w-[calc(100%-2rem)] max-w-[500px] gap-0 overflow-y-auto rounded-2xl p-2.5 sm:w-[calc(100%-3rem)] sm:max-h-[calc(100vh-4rem)] sm:rounded-2xl sm:p-3.5 lg:max-h-[calc(100vh-6rem)]">
        <DialogHeader className="space-y-0.5 pb-1.5">
          <DialogTitle className="text-sm font-medium sm:text-base">
            {tDashboard("referral.updatePaymentDetailsTitle")}
          </DialogTitle>
          <DialogDescription className="text-xs leading-tight">
            {tDashboard("referral.updatePaymentDetailsDescription")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-2"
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
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs sm:text-sm">
                    {tDashboard("referral.paymentMethodLabel")}
                  </FormLabel>
                  <Select
                    disabled={userQuery.isPending}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-8 text-sm sm:h-9">
                        <SelectValue
                          placeholder={tDashboard(
                            "referral.paymentMethodPlaceholder"
                          )}
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="z-[100]">
                      <SelectItem value="easypaisa">
                        {tDashboard("referral.easypaisa")}
                      </SelectItem>
                      <SelectItem value="jazzcash">
                        {tDashboard("referral.jazzcash")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="referralPaymentAccNo"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs sm:text-sm">
                    {tDashboard("referral.accountNumberLabel")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="h-8 text-sm sm:h-9"
                      disabled={userQuery.isPending}
                      placeholder={tDashboard(
                        "referral.accountNumberPlaceholder"
                      )}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="referralPaymentAccName"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs sm:text-sm">
                    {tDashboard("referral.accountHolderNameLabel")}
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="h-8 text-sm sm:h-9"
                      disabled={userQuery.isPending}
                      placeholder={tDashboard(
                        "referral.accountHolderNamePlaceholder"
                      )}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 pt-1 sm:gap-2 sm:pt-1.5">
              <Button
                className="h-8 text-xs sm:h-9 sm:text-sm"
                disabled={updatePaymentDetailsMutation.isPending}
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {tDashboard("referral.cancel")}
              </Button>
              <Button
                className="h-8 text-xs sm:h-9 sm:text-sm"
                disabled={updatePaymentDetailsMutation.isPending}
                isLoading={updatePaymentDetailsMutation.isPending}
                type="submit"
              >
                {tDashboard("referral.savePaymentDetails")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
