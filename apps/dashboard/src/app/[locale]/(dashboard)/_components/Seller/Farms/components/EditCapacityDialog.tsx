"use client"

import { useEffect, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Form } from "@package/ui/form"
import { useToast } from "@package/ui/toast"
import { editFarmSchema } from "@package/validations"
import { Save } from "lucide-react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import type { z } from "zod"

import { api } from "@/lib/trpc/react"

import { ProductionCapacityFields } from "./ProductionCapacityFields"

type EditFarmFormData = z.infer<typeof editFarmSchema>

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
  const [farmType, setFarmType] = useState<"CHICKEN" | "EGG" | "MILK">(
    "CHICKEN"
  )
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

  const form = useForm<EditFarmFormData>({
    resolver: zodResolver(editFarmSchema),
    defaultValues: {
      name: "",
      type: "CHICKEN",
      subType: "",
      location: "",
      province: "",
      tehsil: "",
      district: "",
      capacityMode: "ONE_TIME",
      capacityUnit: "KG",
      availableSellingCapacity: 0,
      availableDailyCapacity: 0,
      totalDailyCapacity: 0,
      ownerPhone: "",
      farmStatus: "ACTIVE",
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
    }
  }, [open, farmId, refetchFarmData, utils])

  // Populate form with farm data - reset form first to clear old values
  useEffect(() => {
    if (farmData && open) {
      const formData: EditFarmFormData = {
        name: farmData.name,
        type: farmData.type,
        subType: farmData.subType || "",
        location: farmData.location || "",
        province: farmData.province || "",
        tehsil: farmData.tehsil || "",
        district: farmData.district || "",
        availableSellingCapacity: Number(farmData.availableSellingCapacity),
        availableDailyCapacity: Number(farmData.availableDailyCapacity),
        totalDailyCapacity: Number(farmData.totalDailyCapacity || 0),
        capacityUnit: farmData.capacityUnit,
        farmStatus: farmData.farmStatus,
        capacityMode: farmData.capacityMode,
        ownerPhone: farmData.ownerPhone,
      }

      // Reset form with new data to ensure old values are cleared
      form.reset(formData)
      setFarmType(farmData.type)
    }
  }, [farmData, open, form])

  // Update farm mutation - only update capacity fields
  const updateFarmMutation = api.farm.update.useMutation({
    onSuccess: async () => {
      toast({
        variant: "success",
        title: "🎉 Capacity Updated Successfully!",
        description: "Your farm capacity has been updated successfully!",
      })

      // Clear all localStorage state
      localStorage.removeItem("pak-livestock-show-add-capacity")
      localStorage.removeItem("pak-livestock-scroll-to-farm-id")

      // Get return URL before clearing it
      const returnUrl = localStorage.getItem("pak-livestock-return-url")
      localStorage.removeItem("pak-livestock-return-url")

      // Invalidate and refetch farm queries
      await utils.farm.getMyFarms.invalidate()
      await utils.farm.getById.invalidate({ farmId })

      // Close dialog
      onOpenChange(false)

      // Navigate back to the order negotiation page if return URL exists
      if (returnUrl) {
        // Small delay to ensure dialog closes smoothly
        timeoutRef.current = setTimeout(() => {
          router.push(returnUrl)
        }, 300)
      }
    },
    onError: (error) => {
      // Don't close dialog on error - keep it open so user can retry
      toast({
        variant: "destructive",
        title: "Failed to Update Capacity",
        description:
          error.message ||
          "An error occurred while updating your farm capacity. Please try again.",
      })
      // Dialog stays open, button is automatically re-enabled by isPending state
    },
  })

  // Cleanup timeout on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Handle form submission
  const onSubmit = async (data: EditFarmFormData) => {
    try {
      // Only update capacity-related fields, keep other fields unchanged
      const updateFarmData = {
        name: data.name,
        type: data.type,
        subType: data.subType,
        location: data.location,
        province: data.province,
        district: data.district,
        tehsil: data.tehsil,
        capacityMode: data.capacityMode,
        capacityUnit: data.capacityUnit,
        availableSellingCapacity: data.availableSellingCapacity,
        availableDailyCapacity: data.availableDailyCapacity,
        totalDailyCapacity: data.totalDailyCapacity,
        ownerPhone: data.ownerPhone,
        farmStatus: data.farmStatus,
      }

      await updateFarmMutation.mutateAsync({
        farmId,
        data: updateFarmData,
      })
    } catch (error) {
      // Error handling is done in onError callback
    }
  }

  if (farmLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[calc(100%-2rem)] rounded-2xl sm:w-[calc(100%-3rem)]">
          <div className="flex min-h-[200px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-4 size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-muted-foreground">Loading farm data...</p>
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl rounded-2xl sm:w-[calc(100%-3rem)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Save className="size-5" />
            Update Farm Capacity
          </DialogTitle>
          <DialogDescription>
            Update your farm&apos;s production and selling capacity
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
            {/* Capacity Fields */}
            <ProductionCapacityFields farmType={farmType} form={form} />

            <DialogFooter>
              <Button
                disabled={updateFarmMutation.isPending}
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                className="bg-orange-600 text-white hover:bg-orange-700"
                disabled={updateFarmMutation.isPending}
                type="submit"
              >
                {updateFarmMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <svg
                      className="size-4 animate-spin"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        fill="currentColor"
                      />
                    </svg>
                    Updating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Save className="size-4" />
                    Update Capacity
                  </div>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
