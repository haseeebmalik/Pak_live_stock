/* eslint-disable no-nested-ternary, import/order, sort-imports, react/jsx-sort-props, react/jsx-max-depth, react/no-unescaped-entities, max-lines */
"use client"

import type React from "react"
import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import { useToast } from "@package/ui/toast"
import { Play, Truck, User, X } from "lucide-react"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"

type StartDispatchModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  orderId: string
  onSuccess: () => void
}

type DriverType = "seller" | "third-party"

export function StartDispatchModal({
  open,
  onOpenChange,
  orderId,
  onSuccess,
}: StartDispatchModalProps) {
  const { toast } = useToast()
  const { user } = useAuth()
  const { t } = useTranslation("orderDetail")
  const [driverType, setDriverType] = useState<DriverType>("seller")
  const [driverName, setDriverName] = useState("")
  const [driverPhone, setDriverPhone] = useState("")
  const [vehicleNumber, setVehicleNumber] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const utils = api.useUtils()

  // Pre-fill seller info when "seller" is selected
  useEffect(() => {
    if (driverType === "seller" && user) {
      setDriverName(user.name || "")
      setDriverPhone(user.phone || "")
      setVehicleNumber("")
    } else {
      setDriverName("")
      setDriverPhone("")
      setVehicleNumber("")
    }
  }, [driverType, user])

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setDriverType("seller")
      setDriverName("")
      setDriverPhone("")
      setVehicleNumber("")
    }
  }, [open])

  const createTransportAssignment =
    api.seller.createTransportAssignment.useMutation({
      onSuccess: () => {
        toast({
          title: t("seller.startDispatchModal.toastAssignmentCreated"),
        })
        void utils.seller.getOrderDetail.invalidate({ orderId })
        onSuccess()
        onOpenChange(false)
        // Reset form
        setDriverType("seller")
        setDriverName("")
        setDriverPhone("")
        setVehicleNumber("")
      },
      onError: (error) => {
        toast({
          title: t("seller.startDispatchModal.toastError"),
          description:
            error.message ||
            t("seller.startDispatchModal.toastFailedAssignment"),
          variant: "destructive",
        })
      },
      onSettled: () => {
        setIsSubmitting(false)
      },
    })

  // Create transport assignment and start dispatch in a single atomic transaction
  // For seller-offered transport when seller is transporting themselves
  const createTransportAssignmentAndStartDispatch =
    api.seller.createTransportAssignmentAndStartDispatch.useMutation({
      onSuccess: () => {
        toast({
          title: t("seller.startDispatchModal.toastDispatchStarted"),
        })
        void utils.seller.getOrderDetail.invalidate({ orderId })
        onSuccess()
        onOpenChange(false)
        // Reset form
        setDriverType("seller")
        setDriverName("")
        setDriverPhone("")
        setVehicleNumber("")
      },
      onError: (error) => {
        toast({
          title: t("seller.startDispatchModal.toastError"),
          description:
            error.message || t("seller.startDispatchModal.toastFailedDispatch"),
          variant: "destructive",
        })
      },
      onSettled: () => {
        setIsSubmitting(false)
      },
    })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate based on driver type
    if (driverType === "third-party") {
      if (!driverName.trim() || !driverPhone.trim() || !vehicleNumber.trim()) {
        toast({
          title: t("seller.startDispatchModal.toastError"),
          description: t("seller.startDispatchModal.validationFillAll"),
          variant: "destructive",
        })
        return
      }
      // For third-party driver: create transport assignment and generate code
      setIsSubmitting(true)
      createTransportAssignment.mutate({
        orderId,
        driverName: driverName.trim(),
        driverPhone: driverPhone.trim(),
        vehicleNumber: vehicleNumber.trim(),
        isSellerDriver: false,
      })
    } else {
      // For seller as driver: use atomic transaction to create transport assignment and start dispatch
      if (!vehicleNumber.trim()) {
        toast({
          title: t("seller.startDispatchModal.toastError"),
          description: t("seller.startDispatchModal.validationVehicle"),
          variant: "destructive",
        })
        return
      }
      if (!user?.name || !user.phone) {
        toast({
          title: t("seller.startDispatchModal.toastError"),
          description: t("seller.startDispatchModal.validationProfile"),
          variant: "destructive",
        })
        return
      }

      setIsSubmitting(true)
      // Use atomic transaction: create transport assignment and start dispatch in one call
      createTransportAssignmentAndStartDispatch.mutate({
        orderId,
        driverName: user.name,
        driverPhone: user.phone,
        vehicleNumber: vehicleNumber.trim(),
      })
    }
  }

  // Add backdrop blur to dialog overlay
  useEffect(() => {
    if (open) {
      const style = document.createElement("style")
      style.textContent = `
        [data-radix-dialog-overlay] {
          backdrop-filter: blur(8px) !important;
          -webkit-backdrop-filter: blur(8px) !important;
        }
      `
      document.head.appendChild(style)
      return () => {
        document.head.removeChild(style)
      }
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-2xl border-0 bg-white p-0 shadow-2xl sm:w-[calc(100%-3rem)] sm:max-w-[600px] [&>button]:hidden">
        <div className="relative max-h-[90vh] overflow-y-auto rounded-2xl bg-white [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:hover:bg-gray-400 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-2">
          {/* Close button */}
          <button
            aria-label={t("seller.startDispatchModal.closeAria")}
            className="absolute right-4 top-4 z-10 rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500"
            type="button"
            onClick={() => onOpenChange(false)}
          >
            <X className="size-5" />
          </button>

          {/* Header with gradient */}
          <DialogHeader className="rounded-t-2xl border-b border-gray-100 bg-gradient-to-r from-orange-50 via-amber-50 to-yellow-50 px-6 py-5">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg">
                <Truck className="size-6 text-white" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-2xl font-bold text-gray-900">
                  {t("seller.startDispatchModal.title")}
                </DialogTitle>
                <DialogDescription className="mt-1.5 text-sm text-gray-600">
                  {t("seller.startDispatchModal.description")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form className="space-y-6 p-6 pb-8" onSubmit={handleSubmit}>
            {/* Driver Type Selection */}
            <div className="space-y-4">
              <Label className="text-lg font-bold text-gray-900">
                {t("seller.startDispatchModal.whoWillTransport")}
              </Label>
              <RadioGroup
                className="space-y-3"
                value={driverType}
                onValueChange={(value) => setDriverType(value as DriverType)}
              >
                <label
                  htmlFor="seller"
                  className={`group relative flex cursor-pointer items-start gap-4 rounded-xl border-2 p-5 transition-all duration-200 ${
                    driverType === "seller"
                      ? "border-orange-500 bg-orange-50 shadow-md ring-2 ring-orange-200 ring-offset-2"
                      : "border-gray-200 bg-white hover:border-orange-300 hover:bg-orange-50/50"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    <RadioGroupItem
                      className="size-5 border-2 data-[state=checked]:border-orange-600 data-[state=checked]:bg-orange-600"
                      id="seller"
                      value="seller"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex size-10 items-center justify-center rounded-lg transition-colors ${
                          driverType === "seller"
                            ? "bg-orange-100 text-orange-600"
                            : "bg-gray-100 text-gray-600 group-hover:bg-orange-100 group-hover:text-orange-600"
                        }`}
                      >
                        <User className="size-5" />
                      </div>
                      <span
                        className={`text-lg font-bold transition-colors ${
                          driverType === "seller"
                            ? "text-orange-900"
                            : "text-gray-900 group-hover:text-orange-900"
                        }`}
                      >
                        {t("seller.startDispatchModal.iAmTheDriver")}
                      </span>
                    </div>
                    <p
                      className={`text-sm transition-colors ${
                        driverType === "seller"
                          ? "text-orange-700"
                          : "text-gray-600 group-hover:text-orange-700"
                      }`}
                    >
                      {t("seller.startDispatchModal.iAmTheDriverDesc")}
                    </p>
                  </div>
                </label>

                <label
                  htmlFor="third-party"
                  className={`group relative flex cursor-pointer items-start gap-4 rounded-xl border-2 p-5 transition-all duration-200 ${
                    driverType === "third-party"
                      ? "border-orange-500 bg-orange-50 shadow-md ring-2 ring-orange-200 ring-offset-2"
                      : "border-gray-200 bg-white hover:border-orange-300 hover:bg-orange-50/50"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    <RadioGroupItem
                      className="size-5 border-2 data-[state=checked]:border-orange-600 data-[state=checked]:bg-orange-600"
                      id="third-party"
                      value="third-party"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex size-10 items-center justify-center rounded-lg transition-colors ${
                          driverType === "third-party"
                            ? "bg-orange-100 text-orange-600"
                            : "bg-gray-100 text-gray-600 group-hover:bg-orange-100 group-hover:text-orange-600"
                        }`}
                      >
                        <Truck className="size-5" />
                      </div>
                      <span
                        className={`text-lg font-bold transition-colors ${
                          driverType === "third-party"
                            ? "text-orange-900"
                            : "text-gray-900 group-hover:text-orange-900"
                        }`}
                      >
                        {t("seller.startDispatchModal.thirdPartyDriver")}
                      </span>
                    </div>
                    <p
                      className={`text-sm transition-colors ${
                        driverType === "third-party"
                          ? "text-orange-700"
                          : "text-gray-600 group-hover:text-orange-700"
                      }`}
                    >
                      {t("seller.startDispatchModal.thirdPartyDriverDesc")}
                    </p>
                  </div>
                </label>
              </RadioGroup>
            </div>

            {/* Driver Details Form */}
            <div className="space-y-5 border-t border-gray-200 pt-6">
              {driverType === "seller" ? (
                <>
                  {/* Seller Info Display (Read-only) */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("seller.startDispatchModal.driverName")}
                    </Label>
                    <div className="rounded-lg border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-900">
                      {user?.name || t("seller.startDispatchModal.notSet")}
                    </div>
                    <p className="text-xs text-gray-500">
                      {t("seller.startDispatchModal.usingProfileName")}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">
                      {t("seller.startDispatchModal.driverPhone")}
                    </Label>
                    <div className="rounded-lg border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-900">
                      {user?.phone || t("seller.startDispatchModal.notSet")}
                    </div>
                    <p className="text-xs text-gray-500">
                      {t("seller.startDispatchModal.usingProfilePhone")}
                    </p>
                    <div className="mt-2 rounded-md border border-blue-200 bg-blue-50 p-2 text-xs text-blue-700">
                      <p className="font-medium">
                        {t("seller.startDispatchModal.noteTitle")}
                      </p>
                      <p>{t("seller.startDispatchModal.noteWhatsApp")}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-sm font-semibold text-gray-700"
                      htmlFor="vehicleNumber"
                    >
                      {t("seller.startDispatchModal.vehicleNumber")}{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      required
                      className="h-11 border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                      disabled={isSubmitting}
                      id="vehicleNumber"
                      placeholder={t(
                        "seller.startDispatchModal.placeholderVehicle"
                      )}
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label
                      className="text-sm font-semibold text-gray-700"
                      htmlFor="driverName"
                    >
                      {t("seller.startDispatchModal.driverName")}{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      required
                      className="h-11 border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                      disabled={isSubmitting}
                      id="driverName"
                      placeholder={t(
                        "seller.startDispatchModal.placeholderDriverName"
                      )}
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-sm font-semibold text-gray-700"
                      htmlFor="driverPhone"
                    >
                      {t("seller.startDispatchModal.driverPhone")}{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      required
                      className="h-11 border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                      disabled={isSubmitting}
                      id="driverPhone"
                      placeholder={t(
                        "seller.startDispatchModal.placeholderDriverPhone"
                      )}
                      type="tel"
                      value={driverPhone}
                      onChange={(e) => setDriverPhone(e.target.value)}
                    />
                    <div className="mt-2 rounded-md border border-blue-200 bg-blue-50 p-2 text-xs text-blue-700">
                      <p className="font-medium">
                        {t("seller.startDispatchModal.noteTitle")}
                      </p>
                      <p>{t("seller.startDispatchModal.noteWhatsApp")}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-sm font-semibold text-gray-700"
                      htmlFor="vehicleNumber"
                    >
                      {t("seller.startDispatchModal.vehicleNumber")}{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      required
                      className="h-11 border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200"
                      disabled={isSubmitting}
                      id="vehicleNumber"
                      placeholder={t(
                        "seller.startDispatchModal.placeholderVehicleThird"
                      )}
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Footer with buttons */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-200 pt-6">
              <Button
                className="h-11 border-2 px-6 hover:bg-gray-50"
                disabled={isSubmitting}
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                {t("seller.startDispatchModal.cancel")}
              </Button>
              <Button
                className="h-11 bg-gradient-to-r from-orange-600 to-orange-500 px-8 font-semibold text-white shadow-lg hover:from-orange-700 hover:to-orange-600 hover:shadow-xl disabled:opacity-50"
                disabled={isSubmitting}
                type="submit"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    {driverType === "seller"
                      ? t("seller.startDispatchModal.starting")
                      : t("seller.startDispatchModal.verifying")}
                  </span>
                ) : driverType === "seller" ? (
                  <span className="flex items-center gap-2">
                    <Play className="size-4" />
                    {t("seller.startDispatchModal.startDispatch")}
                  </span>
                ) : (
                  t("seller.startDispatchModal.verifyDriver")
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
