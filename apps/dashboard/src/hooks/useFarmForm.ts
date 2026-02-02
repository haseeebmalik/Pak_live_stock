/* eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { farmFormSchema } from "@package/validations"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"

import type { FieldErrors, Resolver } from "react-hook-form"
import type { z } from "zod"

import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"

/** Translates validation keys (validation.xxx) in form errors using createFarm namespace */
function translateFieldErrors(
  errors: FieldErrors<FarmFormData>,
  t: (key: string) => string
): FieldErrors<FarmFormData> {
  const out: FieldErrors<FarmFormData> = {}
  for (const path of Object.keys(errors) as (keyof FarmFormData)[]) {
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

export type FarmFormData = z.infer<typeof farmFormSchema>

export function useFarmForm() {
  const { t } = useTranslation("createFarm")
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const { locale } = useLocale()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const utils = api.useUtils()

  const [farmType, setFarmType] = useState<"CHICKEN" | "EGG" | "MILK">(
    "CHICKEN"
  )

  // Location state management
  const [watchedProvince, setWatchedProvince] = useState("")
  const [watchedDistrict, setWatchedDistrict] = useState("")
  const [watchedTehsil, setWatchedTehsil] = useState("")
  const [watchedAddress, setWatchedAddress] = useState("")

  const baseResolver = useMemo(() => zodResolver(farmFormSchema), [])
  const resolver: Resolver<FarmFormData> = useCallback(
    async (values, formContext, options) => {
      const result = await baseResolver(values, formContext, options)
      if (result.errors && Object.keys(result.errors).length > 0) {
        return {
          values: result.values,
          errors: translateFieldErrors(result.errors, t),
        }
      }
      return result
    },
    [baseResolver, t]
  )

  const form = useForm<FarmFormData>({
    resolver,
    defaultValues: {
      name: "",
      type: "CHICKEN", // Always CHICKEN for MVP
      subType: "",
      location: "",
      province: "",
      tehsil: "",
      district: "",
      availableSellingCapacity: 0,
      totalDailyCapacity: 0,
      capacityUnit: "KG",
      ownerPhone: user?.phone || "",
    },
  })

  // Ensure type is always CHICKEN for MVP
  useEffect(() => {
    if (form.watch("type") !== "CHICKEN") {
      form.setValue("type", "CHICKEN")
      setFarmType("CHICKEN")
      form.setValue("capacityUnit", "KG")
    }
  }, [form])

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

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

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

    // Reset capacity fields when type changes
    form.setValue("availableSellingCapacity", 0)
    form.setValue("totalDailyCapacity", 0)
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

  // tRPC mutation for creating farm
  const createFarmMutation = api.farm.create.useMutation({
    onSuccess: async (data) => {
      toast({
        title: t("toast.farmCreated"),
      })

      // Clear any existing timeout to prevent bugs
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Invalidate and refetch farm queries
      await utils.farm.getMyFarms.invalidate()

      // Check if user came from order negotiation page (place offer form)
      const returnOrderId = localStorage.getItem(
        "pak-livestock-create-farm-return-order-id"
      )

      // Navigate after toast disappears (default is 5 seconds)
      timeoutRef.current = setTimeout(() => {
        if (returnOrderId) {
          // Remove the localStorage item
          localStorage.removeItem("pak-livestock-create-farm-return-order-id")
          // Redirect to order negotiation page
          router.push(`/${locale}/seller/orders/${returnOrderId}/negotiate`)
        } else {
          // Default: Navigate to farm detail page
          router.push(`/${locale}/seller/farms/${data.id}`)
        }
      }, 5000)
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.createFailedTitle"),
        description: error.message || t("toast.createFailedDescription"),
      })
    },
  })

  // Handle form submission
  const onSubmit = async (
    data: FarmFormData & { "cf-turnstile-response"?: string }
  ) => {
    try {
      // Transform form data to match API schema
      // Always use CHICKEN for MVP (type selector is commented out)
      const createFarmData = {
        name: data.name,
        type: "CHICKEN" as const, // Always CHICKEN for MVP
        subType: data.subType,
        location: data.location,
        province: data.province,
        district: data.district,
        tehsil: data.tehsil,
        capacityMode: "ONE_TIME" as const, // Always ONE_TIME for CHICKEN (MVP)
        capacityUnit: data.capacityUnit,
        availableSellingCapacity: data.availableSellingCapacity,
        availableDailyCapacity: 0, // Always 0 for CHICKEN (ONE_TIME mode)
        totalDailyCapacity: undefined, // Always undefined for CHICKEN (ONE_TIME mode)
        ownerPhone: data.ownerPhone,
        // Include Turnstile token if present
        "cf-turnstile-response": data["cf-turnstile-response"],
      }

      await createFarmMutation.mutateAsync(createFarmData)
    } catch (error) {
      // Error handling is done in onError callback
    }
  }

  // Handle form submission with error scrolling
  const handleFormSubmit = async (
    data: FarmFormData & { "cf-turnstile-response"?: string }
  ) => {
    try {
      await onSubmit(data)
    } catch (error) {
      // Error handling is now done in useEffect
    }
  }

  return {
    form,
    loading: createFarmMutation.isPending,
    farmType,
    watchedProvince,
    watchedDistrict,
    watchedTehsil,
    watchedAddress,
    handleFarmTypeChange,
    handleProvinceChange,
    handleDistrictChange,
    handleTehsilChange,
    handleAddressChange,
    onSubmit,
    handleFormSubmit,
  }
}
