"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { useToast } from "@package/ui/toast"
import { getEggSubtypesFor, getSubtypesFor } from "@package/utils"
import { orderSchema } from "@package/validations"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"
import type { OrderInput } from "@package/validations"

import { useAuth } from "@/hooks/useAuth"
import { api } from "@/lib/trpc/react"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

export function useOrderForm() {
  const router = useRouter()
  const { toast } = useToast()
  const { user } = useAuth()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Turnstile state management
  const [turnstileStatus, setTurnstileStatus] =
    useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)
  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()

  const form = useForm<OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      productType: "CHICKEN",
      productSubType: "BROILER",
      weightRangeInKgPerUnit: "1-2kg",
      quantity: "100",
      deliveryDate: undefined,
      deliveryTimeSlotStart: "",
      deliveryTimeSlotEnd: "",
      deliveryLocation: "",
      hasOwnVehicle: "no",
      eggCategory: undefined,
      deliveryProvince: "",
      deliveryDistrict: "",
      deliveryTehsil: "",
      buyerPhone: user?.phone || "",
    },
  })

  // tRPC mutation for creating order
  const createOrderMutation = api.order.createOrder.useMutation({
    onSuccess: (order) => {
      toast({
        variant: "success",
        title: "🎉 Congratulations! Order Placed Successfully!",
        description:
          "Your order has been placed and is now live! Sellers will start sending offers soon. Get ready for some amazing deals!",
      })

      // Clear any existing timeout to prevent bugs
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Navigate to order detail page after toast disappears (default is 5 seconds)
      timeoutRef.current = setTimeout(() => {
        router.push(`/client/orders/${order.id}`)
      }, 5000)
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to Place Order",
        description:
          error.message ||
          "An error occurred while placing your order. Please try again.",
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
  useEffect(() => {
    if (user?.phone && !form.getValues("buyerPhone")) {
      form.setValue("buyerPhone", user.phone)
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
        return "100"
      case "EGG":
        return "100"
      case "MILK":
        return "100"
      default:
        return "100"
    }
  }

  // Handle product type change
  const handleProductTypeChange = (value: $Enums.FarmType) => {
    const subtypes = getSubtypesFor(value)
    form.setValue("productType", value)
    form.setValue(
      "productSubType",
      value === "EGG" ? getEggSubtypesFor("TABLE_EGGS")[0] : subtypes[0]
    )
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

  // Handle quantity adjustment
  const adjustQuantity = (delta: number) => {
    const currentQuantity = parseInt(form.getValues("quantity"), 10)
    const minQuantityNum = parseInt(
      getMinQuantity(form.getValues("productType")),
      10
    )
    const newQuantity = Math.max(minQuantityNum, currentQuantity + delta)
    form.setValue("quantity", newQuantity.toString())
  }

  // Handle form submission with Turnstile token
  const onSubmit = async (data: OrderInput, turnstileToken?: string) => {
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
    executeTurnstile,
    enabled,
    createOrderMutation,
    handleProductTypeChange,
    handleEggCategoryChange,
    adjustQuantity,
    onSubmit,
    handleFormSubmit,
    getMinQuantity,
  }
}
