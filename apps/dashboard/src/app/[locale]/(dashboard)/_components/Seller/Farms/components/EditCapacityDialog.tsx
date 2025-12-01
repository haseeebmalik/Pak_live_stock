/* eslint-disable no-nested-ternary, react/jsx-max-depth */
"use client"

import { useEffect, useRef, useState } from "react"

import { Button } from "@package/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@package/ui/card"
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
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Minus,
  Plus,
  TrendingUp,
  X,
} from "lucide-react"
import { useRouter } from "next/navigation"

import { api } from "@/lib/trpc/react"

interface EditCapacityDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  farmId: string
}

export function EditCapacityDialog({
  open,
  onOpenChange,
  farmId,
}: EditCapacityDialogProps) {
  const { toast } = useToast()
  const router = useRouter()
  const utils = api.useUtils()
  const [capacityDelta, setCapacityDelta] = useState<string>("")
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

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
      staleTime: 0, // Always consider data stale to force refetch
    }
  )

  // Update farm capacity mutation (using integrated updateFarm API)
  const updateFarmMutation = api.farm.update.useMutation({
    onSuccess: async () => {
      toast({
        variant: "success",
        title: "🎉 Capacity Updated Successfully!",
        description: "Your farm capacity has been updated successfully!",
      })

      // Clear input
      setCapacityDelta("")

      // Clear all localStorage state
      localStorage.removeItem("pak-livestock-show-add-capacity")
      localStorage.removeItem("pak-livestock-scroll-to-farm-id")

      // Get return URL before clearing it
      const returnUrl = localStorage.getItem("pak-livestock-return-url")
      localStorage.removeItem("pak-livestock-return-url")

      // Invalidate and refetch farm queries
      await utils.farm.getMyFarms.invalidate()
      await utils.farm.getById.invalidate({ farmId })
      await utils.farm.getCapacityData.invalidate({ farmId })

      // Refetch current farm data to show updated capacity
      await refetchFarmData()

      // Navigate back to the order negotiation page if return URL exists
      if (returnUrl) {
        // Small delay to ensure dialog closes smoothly
        timeoutRef.current = setTimeout(() => {
          onOpenChange(false)
          router.push(returnUrl)
        }, 500)
      }
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to Update Capacity",
        description:
          error.message ||
          "An error occurred while updating your farm capacity. Please try again.",
      })
    },
  })

  // Refetch farm data when dialog opens to ensure fresh data
  useEffect(() => {
    if (open && farmId) {
      // Invalidate cache first, then refetch
      const refreshFarmData = async () => {
        await utils.farm.getById.invalidate({ farmId })
        await refetchFarmData()
      }

      void refreshFarmData()
      // Reset capacity delta when dialog opens
      setCapacityDelta("")
    }
  }, [open, farmId, refetchFarmData, utils])

  // Cleanup timeout on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Handle capacity adjustment
  const handleCapacityChange = async () => {
    if (!farmData) {
      toast({
        variant: "destructive",
        title: "Farm Data Not Loaded",
        description:
          "Please wait for farm data to load before updating capacity.",
      })
      return
    }

    const amount = Number(capacityDelta)
    if (!Number.isFinite(amount)) {
      toast({
        variant: "destructive",
        title: "Invalid Amount",
        description:
          "Please enter a valid number. Use positive to add, negative to reduce.",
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

  // Quick action handlers
  const handleQuickAdd = (amount: number) => {
    setCapacityDelta(amount.toString())
  }

  const handleQuickSubtract = (amount: number) => {
    setCapacityDelta(`-${amount}`)
  }

  if (farmLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] rounded-2xl sm:w-[calc(100%-3rem)]">
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="text-center">
              <Loader2 className="mx-auto mb-4 size-8 animate-spin text-orange-600" />
              <p className="text-sm text-muted-foreground">
                Loading farm data...
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (farmError) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] rounded-2xl sm:w-[calc(100%-3rem)]">
          <div className="py-12 text-center">
            <h3 className="mb-2 text-lg font-semibold">
              Failed to load farm data
            </h3>
            <p className="mb-4 text-muted-foreground">
              {farmError.message || "An error occurred"}
            </p>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (!farmData) {
    return null
  }

  const capacityMode = farmData.capacityMode
  const capacityUnit = farmData.capacityUnit

  // Determine which capacity field to show based on capacity mode
  const currentCapacity =
    capacityMode === "ONE_TIME"
      ? Number(farmData.availableSellingCapacity)
      : Number(farmData.availableDailyCapacity)

  const capacityLabel =
    capacityMode === "ONE_TIME"
      ? "Available Selling Capacity"
      : "Available Daily Capacity"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-3xl rounded-2xl sm:w-[calc(100%-3rem)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
            <div className="flex size-10 items-center justify-center rounded-lg bg-gradient-to-r from-orange-500 to-orange-600">
              <TrendingUp className="size-5 text-white" />
            </div>
            Update Farm Capacity
          </DialogTitle>
          <DialogDescription className="text-base">
            Adjust your farm&apos;s capacity by adding or subtracting amounts.
            Current capacity is read-only and reflects the latest server values.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Capacity Display Card */}
          <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-orange-100/50 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg font-semibold text-orange-900">
                <div className="flex size-8 items-center justify-center rounded-lg bg-white/80">
                  <TrendingUp className="size-4 text-orange-600" />
                </div>
                Current {capacityLabel}
              </CardTitle>
              <CardDescription className="text-orange-800">
                This value is read-only and shows your current available
                capacity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-3">
                <div className="text-4xl font-bold text-orange-900">
                  {currentCapacity.toLocaleString()}
                </div>
                <div className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-orange-700">
                  {capacityUnit}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Capacity Adjustment Card */}
          <Card className="border border-gray-200 bg-white shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                <div className="flex size-8 items-center justify-center rounded-lg bg-gradient-to-r from-green-500 to-green-600">
                  <Plus className="size-4 text-white" />
                </div>
                Adjust Capacity
              </CardTitle>
              <CardDescription>
                Enter a positive number to add capacity or a negative number to
                reduce capacity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Input Section */}
              <div className="space-y-3">
                <label
                  className="text-sm font-semibold text-gray-700"
                  htmlFor="capacity-delta"
                >
                  Amount to Add or Subtract
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <Input
                      className="h-12 border-2 border-gray-300 pr-12 text-lg font-semibold focus:border-orange-500 focus:ring-orange-500"
                      id="capacity-delta"
                      placeholder="e.g. 100 or -50"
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
                    {capacityDelta && (
                      <button
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                        type="button"
                        onClick={() => setCapacityDelta("")}
                      >
                        <X className="size-4" />
                      </button>
                    )}
                  </div>
                  <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm font-medium text-gray-600">
                    {capacityUnit}
                  </div>
                </div>
                {capacityDelta && (
                  <div className="rounded-lg bg-blue-50 p-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-blue-900">
                      {Number(capacityDelta) > 0 ? (
                        <>
                          <ArrowUp className="size-4 text-green-600" />
                          <span>
                            New capacity will be:{" "}
                            <span className="font-bold">
                              {(
                                currentCapacity + Number(capacityDelta)
                              ).toLocaleString()}{" "}
                              {capacityUnit}
                            </span>
                          </span>
                        </>
                      ) : Number(capacityDelta) < 0 ? (
                        <>
                          <ArrowDown className="size-4 text-red-600" />
                          <span>
                            New capacity will be:{" "}
                            <span className="font-bold">
                              {(
                                currentCapacity + Number(capacityDelta)
                              ).toLocaleString()}{" "}
                              {capacityUnit}
                            </span>
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Action Buttons */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-gray-700">
                  Quick Actions
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <Button
                    className="h-10 border-2 border-green-300 bg-green-50 text-green-700 hover:border-green-400 hover:bg-green-100"
                    type="button"
                    variant="outline"
                    onClick={() => handleQuickAdd(10)}
                  >
                    <Plus className="mr-1 size-4" />
                    +10
                  </Button>
                  <Button
                    className="h-10 border-2 border-green-300 bg-green-50 text-green-700 hover:border-green-400 hover:bg-green-100"
                    type="button"
                    variant="outline"
                    onClick={() => handleQuickAdd(50)}
                  >
                    <Plus className="mr-1 size-4" />
                    +50
                  </Button>
                  <Button
                    className="h-10 border-2 border-green-300 bg-green-50 text-green-700 hover:border-green-400 hover:bg-green-100"
                    type="button"
                    variant="outline"
                    onClick={() => handleQuickAdd(100)}
                  >
                    <Plus className="mr-1 size-4" />
                    +100
                  </Button>
                  <Button
                    className="h-10 border-2 border-red-300 bg-red-50 text-red-700 hover:border-red-400 hover:bg-red-100"
                    type="button"
                    variant="outline"
                    onClick={() => handleQuickSubtract(50)}
                  >
                    <Minus className="mr-1 size-4" />
                    -50
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            disabled={updateFarmMutation.isPending}
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button
            className="bg-gradient-to-r from-orange-600 to-orange-700 text-white shadow-lg hover:from-orange-700 hover:to-orange-800"
            disabled={updateFarmMutation.isPending || !capacityDelta}
            type="button"
            onClick={handleCapacityChange}
          >
            {updateFarmMutation.isPending ? (
              <div className="flex items-center gap-2">
                <Loader2 className="size-4 animate-spin" />
                Updating...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <TrendingUp className="size-4" />
                Apply Change
              </div>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
