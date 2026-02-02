/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect, useState } from "react"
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
import { Input } from "@package/ui/input"
import { useToast } from "@package/ui/toast"
import { Loader2 } from "lucide-react"

import { api } from "@/lib/trpc/react"

interface SimpleCapacityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  farmId: string
  onSuccess?: () => void
}

export function SimpleCapacityDialog({
  open,
  onOpenChange,
  farmId,
  onSuccess,
}: SimpleCapacityDialogProps) {
  const { t } = useTranslation("farms")
  const { toast } = useToast()
  const utils = api.useUtils()
  const [capacityDelta, setCapacityDelta] = useState<string>("")

  // Load farm data - refetch when dialog opens to get fresh data
  const {
    data: farmData,
    isLoading: farmLoading,
    error: farmError,
    refetch: refetchFarmData,
  } = api.farm.getById.useQuery(
    { farmId },
    {
      enabled: !!farmId && open,
      refetchOnMount: true,
      refetchOnWindowFocus: false,
      staleTime: 0,
    }
  )

  // Update farm capacity mutation
  const updateFarmMutation = api.farm.update.useMutation({
    onSuccess: async () => {
      toast({
        title: t("capacityDialog.toastSuccess"),
      })

      // Clear input
      setCapacityDelta("")

      // Invalidate and refetch farm queries
      await utils.farm.getMyFarms.invalidate()
      await utils.farm.getById.invalidate({ farmId })
      await utils.farm.getDetail.invalidate({ farmId })
      await utils.farm.getCapacityData.invalidate({ farmId })

      // Refetch current farm data to show updated capacity
      await refetchFarmData()

      // Call onSuccess callback if provided (e.g., to invalidate order queries)
      if (onSuccess) {
        onSuccess()
      }

      // Close dialog
      onOpenChange(false)
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("capacityDialog.toastFailedTitle"),
        description:
          error.message || t("capacityDialog.toastFailedDescription"),
      })
    },
  })

  // Reset capacity delta when dialog opens
  useEffect(() => {
    if (open && farmId) {
      setCapacityDelta("")
      void utils.farm.getById.invalidate({ farmId })
      void refetchFarmData()
    }
  }, [open, farmId, refetchFarmData, utils])

  // Handle capacity adjustment
  const handleCapacityChange = async () => {
    if (!farmData) {
      toast({
        variant: "destructive",
        title: t("capacityDialog.toastFarmNotLoadedTitle"),
        description: t("capacityDialog.toastFarmNotLoadedDescription"),
      })
      return
    }

    const amount = Number(capacityDelta)
    if (!Number.isFinite(amount)) {
      toast({
        variant: "destructive",
        title: t("capacityDialog.toastInvalidAmountTitle"),
        description: t("capacityDialog.toastInvalidAmountDescription"),
      })
      return
    }

    try {
      await updateFarmMutation.mutateAsync({
        farmId,
        data: {
          name: farmData.name,
          type: farmData.type,
          subType: farmData.subType ?? "",
          location: farmData.location,
          province: farmData.province,
          district: farmData.district,
          tehsil: farmData.tehsil,
          capacityMode: farmData.capacityMode,
          capacityUnit: farmData.capacityUnit,
          availableSellingCapacity: Number(farmData.availableSellingCapacity),
          availableDailyCapacity: Number(farmData.availableDailyCapacity),
          totalDailyCapacity: farmData.totalDailyCapacity
            ? Number(farmData.totalDailyCapacity)
            : undefined,
          ownerPhone: farmData.ownerPhone,
          farmStatus: farmData.farmStatus,
          capacityAdjustment: amount,
          capacityAdjustmentReason:
            "Manual capacity adjustment from capacity dialog",
        } as Parameters<typeof updateFarmMutation.mutateAsync>[0]["data"],
      })
    } catch {
      // Error handling is done in onError callback
    }
  }

  if (farmLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-2xl rounded-2xl sm:w-[calc(100%-3rem)]">
          <DialogHeader>
            <DialogTitle>{t("capacityDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("capacityDialog.loadingFarmData")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex min-h-[200px] items-center justify-center">
            <div className="text-center">
              <Loader2 className="mx-auto mb-4 size-8 animate-spin text-green-600" />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (farmError || !farmData) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-2xl rounded-2xl sm:w-[calc(100%-3rem)]">
          <DialogHeader>
            <DialogTitle>{t("capacityDialog.failedToLoadTitle")}</DialogTitle>
            <DialogDescription>
              {farmError?.message ||
                t("capacityDialog.failedToLoadDescription")}
            </DialogDescription>
          </DialogHeader>
          <div className="py-8 text-center">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              {t("capacityDialog.close")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  const capacityMode = farmData.capacityMode
  const capacityUnit = farmData.capacityUnit

  // Determine which capacity field to show based on capacity mode
  const currentCapacity =
    capacityMode === "ONE_TIME"
      ? Number(farmData.availableSellingCapacity)
      : Number(farmData.availableDailyCapacity)

  const capacityLabelKey =
    capacityMode === "ONE_TIME"
      ? "capacityDialog.availableSellingCapacity"
      : "capacityDialog.availableDailyCapacity"
  const capacityLabel = t(capacityLabelKey)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl rounded-2xl sm:w-[calc(100%-3rem)]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {t("capacityDialog.title")}
          </DialogTitle>
          <DialogDescription>
            {t("capacityDialog.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50 p-6 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                {t("capacityDialog.currentCapacity", { label: capacityLabel })}
              </p>
              <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-3 text-base font-semibold text-gray-900 shadow-sm">
                <span className="text-green-600">
                  {currentCapacity.toLocaleString()}
                </span>
                <span className="text-sm font-normal text-gray-500">
                  {capacityUnit}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">
                {t("capacityDialog.adjustmentAmount")}
              </p>
              <div className="relative">
                <Input
                  className="h-12 border-gray-300 text-base focus:border-green-500 focus:ring-green-500"
                  placeholder={t("capacityDialog.placeholder")}
                  step="1"
                  type="number"
                  value={capacityDelta}
                  onChange={(e) => setCapacityDelta(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      void handleCapacityChange()
                    }
                  }}
                />
                {capacityDelta && Number.isFinite(Number(capacityDelta)) && (
                  <div className="mt-2 flex items-center gap-2 text-sm">
                    <span className="text-gray-600">
                      {t("capacityDialog.newCapacityWillBe")}
                    </span>
                    <span className="font-semibold text-green-700">
                      {(
                        currentCapacity + Number(capacityDelta)
                      ).toLocaleString()}{" "}
                      {capacityUnit}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            disabled={updateFarmMutation.isPending}
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("capacityDialog.cancel")}
          </Button>
          <Button
            className="bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg hover:from-green-600 hover:to-green-700"
            disabled={updateFarmMutation.isPending || !capacityDelta}
            type="button"
            onClick={handleCapacityChange}
          >
            {updateFarmMutation.isPending ? (
              <div className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                {t("capacityDialog.updating")}
              </div>
            ) : (
              t("capacityDialog.update")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
