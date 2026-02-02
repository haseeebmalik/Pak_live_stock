/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, sort-imports */
"use client"

import { useCallback, useEffect, useMemo, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { editFarmSchema } from "@package/validations"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import type { FieldErrors, Resolver } from "react-hook-form"
import type { UseFormReturn } from "react-hook-form"
import type { z } from "zod"

import { useLocale } from "@/hooks/useLocale"
import { checkAddressRestriction } from "@/lib/addressRestrictionUtils"
import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"

export type EditFarmFormData = z.infer<typeof editFarmSchema>

/** Translates validation keys (validation.xxx) in form errors using editFarm namespace */
function translateEditFarmErrors(
  errors: FieldErrors<EditFarmFormData>,
  t: (key: string) => string
): FieldErrors<EditFarmFormData> {
  const out: FieldErrors<EditFarmFormData> = {}
  for (const path of Object.keys(errors) as (keyof EditFarmFormData)[]) {
    const err = errors[path]
    if (err?.message && typeof err.message === "string") {
      const msg = err.message.startsWith("validation.")
        ? t(err.message)
        : err.message
      out[path] = { ...err, message: msg }
    } else {
      out[path] = err
    }
  }
  return out
}

export type UseEditFarmFormReturn = {
  form: UseFormReturn<EditFarmFormData>
  loading: boolean
  initialLoading: boolean
  error: string | null
  farmType: "CHICKEN" | "EGG" | "MILK"
  addressRestriction: {
    isRestricted: boolean
    remainingDays: number
    message: string | null
  }
  watchedProvince: string
  watchedDistrict: string
  watchedTehsil: string
  watchedAddress: string
  handleFarmTypeChange: (value: "CHICKEN" | "EGG" | "MILK") => void
  handleProvinceChange: (value: string) => void
  handleDistrictChange: (value: string) => void
  handleTehsilChange: (value: string) => void
  handleAddressChange: (value: string) => void
  getStatusColor: (status: string) => string
  onSubmit: (data: EditFarmFormData) => Promise<void>
  handleFormSubmit: (data: EditFarmFormData) => Promise<void>
}

export function useEditFarmForm(farmId: string): UseEditFarmFormReturn {
  const router = useRouter()
  const { toast } = useToast()
  const { locale } = useLocale()
  const utils = api.useUtils()
  const { t } = useTranslation("editFarm")

  const [initialLoading, setInitialLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [farmType, setFarmType] = useState<"CHICKEN" | "EGG" | "MILK">(
    "CHICKEN"
  )
  const [addressRestriction, setAddressRestriction] = useState<{
    isRestricted: boolean
    remainingDays: number
    message: string | null
  }>({ isRestricted: false, remainingDays: 0, message: null })

  // Location state management
  const [watchedProvince, setWatchedProvince] = useState("")
  const [watchedDistrict, setWatchedDistrict] = useState("")
  const [watchedTehsil, setWatchedTehsil] = useState("")
  const [watchedAddress, setWatchedAddress] = useState("")

  const baseResolver = useMemo(() => zodResolver(editFarmSchema), [])
  const resolver: Resolver<EditFarmFormData> = useCallback(
    async (values, formContext, options) => {
      const result = await baseResolver(values, formContext, options)
      if (result.errors && Object.keys(result.errors).length > 0) {
        return {
          values: result.values,
          errors: translateEditFarmErrors(result.errors, t),
        }
      }
      return result
    },
    [baseResolver, t]
  )

  const form = useForm<EditFarmFormData>({
    resolver,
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

  // Function to scroll to first error field
  const scrollToFirstError = useCallback(() => {
    const firstErrorField = Object.keys(form.formState.errors)[0]
    if (firstErrorField) {
      setTimeout(() => {
        let errorElement = document.querySelector(`[name="${firstErrorField}"]`)
        if (!errorElement) {
          errorElement = document.querySelector(
            `[data-field="${firstErrorField}"]`
          )
        }
        if (!errorElement) {
          errorElement = document.querySelector(
            `[data-name="${firstErrorField}"]`
          )
        }
        if (!errorElement) {
          errorElement = document.querySelector(
            `input[name="${firstErrorField}"], select[name="${firstErrorField}"], textarea[name="${firstErrorField}"]`
          )
        }
        if (errorElement) {
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          // @ts-ignore
          errorElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          })
          if (errorElement instanceof HTMLElement) {
            errorElement.focus()
          }
        }
      }, 100)
    }
  }, [form.formState.errors])

  // Handle scrolling to first error field when validation fails
  useEffect(() => {
    if (
      form.formState.isSubmitted &&
      Object.keys(form.formState.errors).length > 0
    ) {
      scrollToFirstError()
    }
  }, [form.formState.isSubmitted, form.formState.errors, scrollToFirstError])

  // Load farm data using real API - always refetch fresh data when component mounts
  const {
    data: farmData,
    isLoading: farmLoading,
    error: farmError,
  } = api.farm.getById.useQuery(
    { farmId },
    {
      enabled: !!farmId,
      refetchOnMount: "always", // Always refetch regardless of staleTime
      refetchOnWindowFocus: false,
      staleTime: 0, // Always consider data stale to force refetch
    }
  )

  useEffect(() => {
    if (farmData) {
      // Populate form with existing data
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

      // Set form values
      Object.entries(formData).forEach(([key, value]) => {
        if (value !== undefined) {
          form.setValue(key as keyof EditFarmFormData, value)
        }
      })

      setFarmType(farmData.type)

      // Initialize watched values
      setWatchedProvince(farmData.province || "")
      setWatchedDistrict(farmData.district || "")
      setWatchedTehsil(farmData.tehsil || "")
      setWatchedAddress(farmData.location || "")

      // Check address restriction
      const restriction = checkAddressRestriction(
        farmData.locationUpdatedAt?.toISOString()
      )
      setAddressRestriction(restriction)
    }
  }, [farmData, form])

  // Set loading and error states
  useEffect(() => {
    setInitialLoading(farmLoading)
    if (farmError) {
      setError(farmError.message || "Failed to load farm data")
    } else if (farmData === null) {
      setError("Farm not found")
    } else {
      setError(null)
    }
  }, [farmLoading, farmError, farmData])

  // Handle farm type change
  const handleFarmTypeChange = (value: "CHICKEN" | "EGG" | "MILK") => {
    setFarmType(value)
    form.setValue("type", value)

    // Update capacity unit based on farm type
    const unitMap = {
      CHICKEN: "KG" as const,
      EGG: "DOZEN" as const,
      MILK: "LITER" as const,
    }
    form.setValue("capacityUnit", unitMap[value])
  }

  // Location change handlers
  const handleProvinceChange = (value: string) => {
    setWatchedProvince(value)
    form.setValue("province", value)
  }

  const handleDistrictChange = (value: string) => {
    setWatchedDistrict(value)
    form.setValue("district", value)
  }

  const handleTehsilChange = (value: string) => {
    setWatchedTehsil(value)
    form.setValue("tehsil", value)
  }

  const handleAddressChange = (value: string) => {
    setWatchedAddress(value)
    form.setValue("location", value)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "bg-green-100 text-green-800"
      case "INACTIVE":
        return "bg-gray-100 text-gray-800"
      case "SUSPENDED":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // tRPC mutation for updating farm
  const updateFarmMutation = api.farm.update.useMutation({
    onSuccess: async () => {
      toast({
        title: t("toast.farmUpdated"),
      })

      // Invalidate and refetch farm queries
      await utils.farm.getMyFarms.invalidate()
      await utils.farm.getById.invalidate({ farmId })
      await utils.farm.getDetail.invalidate({ farmId })
      await utils.farm.getCapacityData.invalidate({ farmId })

      // Navigate to farm detail page immediately - queries are invalidated so fresh data will be fetched
      router.push(`/${locale}/seller/farms/${farmId}`)
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.updateFailedTitle"),
        description: error.message || t("toast.updateFailedDescription"),
      })
    },
  })

  // Handle form submission
  const onSubmit = async (
    data: EditFarmFormData & {
      capacityAdjustment?: number
      capacityAdjustmentReason?: string
    }
  ) => {
    try {
      // Transform form data to match API schema
      // IMPORTANT:
      // We MUST send the current capacity fields, otherwise the server-side schema
      // will default them to 0 and overwrite the real values.
      const updateFarmData: EditFarmFormData & {
        capacityAdjustment?: number
        capacityAdjustmentReason?: string
      } = {
        name: data.name,
        type: data.type,
        subType: data.subType,
        location: data.location,
        province: data.province,
        district: data.district,
        tehsil: data.tehsil,
        capacityMode: data.capacityMode,
        capacityUnit: data.capacityUnit,
        // Keep existing capacity values so they are not reset to defaults
        availableSellingCapacity: data.availableSellingCapacity,
        availableDailyCapacity: data.availableDailyCapacity,
        totalDailyCapacity: data.totalDailyCapacity,
        ownerPhone: data.ownerPhone,
        farmStatus: data.farmStatus,
      }

      // Include capacity adjustment if provided
      if (data.capacityAdjustment !== undefined) {
        updateFarmData.capacityAdjustment = data.capacityAdjustment
        if (data.capacityAdjustmentReason) {
          updateFarmData.capacityAdjustmentReason =
            data.capacityAdjustmentReason
        }
      }

      await updateFarmMutation.mutateAsync({
        farmId,
        data: updateFarmData,
      })
    } catch (error) {
      // Error handling is done in onError callback
    }
  }

  // Handle form submission with error scrolling
  const handleFormSubmit = async (data: EditFarmFormData) => {
    try {
      await onSubmit(data)
    } catch (error) {
      // Error handling is now done in useEffect
    }
  }

  const returnValue: UseEditFarmFormReturn = {
    form,
    loading: updateFarmMutation.isPending,
    initialLoading,
    error,
    farmType,
    addressRestriction,
    watchedProvince,
    watchedDistrict,
    watchedTehsil,
    watchedAddress,
    handleFarmTypeChange,
    handleProvinceChange,
    handleDistrictChange,
    handleTehsilChange,
    handleAddressChange,
    getStatusColor,
    onSubmit,
    handleFormSubmit,
  }
  return returnValue
}
