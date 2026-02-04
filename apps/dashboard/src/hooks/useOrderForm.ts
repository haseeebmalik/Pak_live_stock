"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { getEggSubtypesFor, getSubtypesFor } from "@package/utils"
import { orderSchema } from "@package/validations"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { useTranslation } from "react-i18next"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"
import type { OrderInput } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

export function useOrderForm() {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("orderCreate")
  const { toast } = useToast()
  const { user } = useAuth()
  const utils = api.useUtils()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Turnstile state management
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()
  // Flag to track if phone number is being updated programmatically
  const isUpdatingPhoneProgrammatically = useRef(false)

  const form = useForm<OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      productType: "CHICKEN",
      productSubType: "BROILER",
      weightRangeInKgPerUnit: "1-2kg",
      quantity: "250",
      deliveryDate: undefined,
      deliveryTimeSlotStart: "",
      deliveryTimeSlotEnd: "",
      deliveryLocation: "",
      hasOwnVehicle: undefined,
      eggCategory: undefined,
      deliveryProvince: "",
      deliveryDistrict: "",
      deliveryTehsil: "",
      buyerPhone: user?.phone || "",
    },
  })

  // tRPC mutation for creating order
  const createOrderMutation = api.order.createOrder.useMutation({
    onSuccess: async (order) => {
      // Set redirecting state to keep button disabled
      setIsRedirecting(true)

      // Invalidate cache to ensure new order appears in recent orders and activities
      await utils.buyer.getRecentOrders.invalidate()
      await utils.buyer.getAllOrders.invalidate()
      await utils.buyer.getAnalytics.invalidate()
      await utils.buyer.getActivities.invalidate()

      toast({
        title: t("toast.successTitle"),
        description: t("toast.successDescription"),
      })

      // Clear any existing timeout to prevent bugs
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Navigate to order detail page after toast disappears (default is 5 seconds)
      // Preserve current locale so user stays in Urdu if they had Urdu selected
      timeoutRef.current = setTimeout(() => {
        router.push(`/${locale}/client/orders/${order.id}`)
        // Keep isRedirecting true until navigation completes
        // It will be reset when component unmounts or on error
      }, 5000)
    },
    onError: (error) => {
      // Reset redirecting state on error
      setIsRedirecting(false)
      toast({
        variant: "destructive",
        title: t("toast.errorTitle"),
        description: error.message || t("toast.errorDescription"),
      })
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

  // Update phone number when user data loads
  // Only update if form field is empty to prevent overwriting user input
  useEffect(() => {
    if (user?.phone) {
      const currentPhone = form.getValues("buyerPhone")
      // Only set if the field is empty to prevent overwriting user input
      // Use shouldValidate: false and shouldTouch: false to prevent triggering form validation/submission
      if (!currentPhone || currentPhone.trim() === "") {
        isUpdatingPhoneProgrammatically.current = true
        form.setValue("buyerPhone", user.phone, {
          shouldValidate: false,
          shouldDirty: false,
          shouldTouch: false,
        })
        // Reset flag after a short delay to allow form to process the update
        setTimeout(() => {
          isUpdatingPhoneProgrammatically.current = false
        }, 100)
      }
    }
  }, [user?.phone, form])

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

  // Get minimum order quantities based on product type
  const getMinQuantity = (productType: $Enums.FarmType) => {
    switch (productType) {
      case "CHICKEN":
        return "250"
      case "EGG":
        return "250"
      case "MILK":
        return "250"
      default:
        return "250"
    }
  }

  // Handle product type change
  const handleProductTypeChange = (value: $Enums.FarmType) => {
    const subtypes = getSubtypesFor(value)
    const defaultSubtype =
      value === "EGG" ? getEggSubtypesFor("TABLE_EGGS")[0] : subtypes[0]

    // Update all form values
    form.setValue("productType", value)
    form.setValue("productSubType", defaultSubtype)
    form.setValue("eggSize", value === "EGG" ? "MEDIUM" : undefined)
    form.setValue("weightRangeInKgPerUnit", undefined)
    form.setValue("quantity", getMinQuantity(value))
    form.setValue("eggCategory", value === "EGG" ? "TABLE_EGGS" : undefined)
  }

  const handleEggCategoryChange = (value: "TABLE_EGGS" | "HATCHING_EGGS") => {
    const subtypes = getEggSubtypesFor(value)
    form.setValue("eggCategory", value)
    form.setValue("productSubType", subtypes[0])
  }

  // Handle form submission with Turnstile token
  const onSubmit = async (data: OrderInput, turnstileToken?: string) => {
    // Prevent submission if already redirecting
    if (isRedirecting) {
      return
    }
    try {
      // If we have a turnstile token, verification is complete
      if (turnstileToken) {
        setIsVerifying(false)
      }
      const orderData = turnstileToken
        ? { ...data, "cf-turnstile-response": turnstileToken }
        : data
      await createOrderMutation.mutateAsync(orderData)
    } catch (error) {
      // Error handling is done in the mutation's onError callback
    } finally {
      setIsVerifying(false)
    }
  }

  // Handle form submission with error scrolling
  const handleFormSubmit = async (data: OrderInput) => {
    // Prevent submission if already redirecting or if phone is being updated programmatically
    if (isRedirecting || isUpdatingPhoneProgrammatically.current) {
      return
    }
    try {
      if (enabled) {
        setIsVerifying(true) // Start Turnstile verification
        executeTurnstile.current?.()
      } else {
        await onSubmit(data)
      }
    } catch (error) {
      // Error handling is now done in useEffect
    }
  }

  return {
    form,
    turnstileStatus,
    setTurnstileStatus,
    isVerifying,
    isRedirecting,
    executeTurnstile,
    enabled,
    createOrderMutation,
    handleProductTypeChange,
    handleEggCategoryChange,
    onSubmit,
    handleFormSubmit,
    getMinQuantity,
  }
}
