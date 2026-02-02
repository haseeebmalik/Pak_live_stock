/*eslint-disable import/order, sort-imports, react/jsx-sort-props*/
"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Form } from "@package/ui/form"
import { useToast } from "@package/ui/toast"
import { getSubtypesFor } from "@package/utils"
import { type ContractInput, contractSchema } from "@package/validations"
import { ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"

import type { TurnstileStatus } from "@/hooks/useTurnstile"
import type { $Enums } from "@package/db"
import type { UseFormReturn } from "react-hook-form"

import { useAuth } from "@/hooks/useAuth"
import { useLocale } from "@/hooks/useLocale"
import { api } from "@/lib/trpc/react"
import { useTranslation } from "react-i18next"
import { isTurnstileEnabled } from "@/lib/turnstile.client"

import { AddressTransportSection } from "./AddressTransportSection"
import { ContractSummary } from "./ContractSummary"
import { DeliveryScheduleSection } from "./DeliveryScheduleSection"
import { ProductQuantitySection } from "./ProductQuantitySection"

function ContractHeader() {
  const router = useRouter()
  const { t } = useTranslation("common")

  return (
    <div className="relative overflow-hidden rounded-2xl bg-orange-600 p-4 text-white shadow-2xl sm:p-6 lg:p-8">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      {/* Navigation */}
      <div className="relative mb-4 sm:mb-6">
        <Button
          className="border-white/20 bg-white/10 text-sm text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:text-base"
          variant="outline"
          onClick={() => router.back()}
        >
          <ArrowLeft className="mr-2 size-4" />
          <span className="hidden sm:inline">{t("back")}</span>
          <span className="sm:hidden">{t("back")}</span>
        </Button>
      </div>

      {/* Main Title Section */}
      <div className="relative space-y-3 sm:space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm sm:size-12">
              <svg
                className="size-5 text-white sm:size-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                Create Contract
              </h1>
              <p className="text-lg font-medium text-orange-100 sm:text-xl">
                Set up recurring supply agreements
              </p>
            </div>
          </div>
        </div>

        <p className="max-w-2xl text-base text-orange-100/90 sm:text-lg">
          Define your recurring supply needs and establish long-term
          partnerships with reliable suppliers
        </p>
      </div>
    </div>
  )
}

function ContractFormContent({
  form,
  minQuantity,
  parseGoogleMapsUrl,
  isTimeSlotValid,
}: {
  form: UseFormReturn<ContractInput>
  watchedProductType: $Enums.FarmType
  watchedQuantity: string
  watchedStartDate: Date | undefined
  watchedEndDate: Date | undefined
  watchedDeliveryTimeStart: string
  watchedDeliveryTimeEnd: string
  watchedDeliveryAddress: string
  watchedDeliveryProvince: string
  watchedDeliveryDistrict: string
  watchedDeliveryTehsil: string
  minQuantity: number
  parseGoogleMapsUrl: (url: string) => { lat: number; lng: number } | null
  isTimeSlotValid: boolean
}) {
  return (
    <div className="space-y-6 lg:col-span-2">
      <ProductQuantitySection form={form} minQuantity={minQuantity} />

      <DeliveryScheduleSection form={form} isTimeSlotValid={isTimeSlotValid} />

      <Card>
        <CardHeader>
          <CardTitle>Address & Transport</CardTitle>
        </CardHeader>
        <CardContent>
          <AddressTransportSection
            form={form}
            parseGoogleMapsUrl={parseGoogleMapsUrl}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export function ContractCreateForm() {
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useTranslation("common")
  const { user } = useAuth()
  const { locale } = useLocale()
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Turnstile state management
  const [turnstileStatus] = useState<TurnstileStatus>("idle")
  const [isVerifying, setIsVerifying] = useState(false)
  const executeTurnstile = useRef<() => void>()
  const enabled = isTurnstileEnabled()
  // Flag to track if phone number is being updated programmatically
  const isUpdatingPhoneProgrammatically = useRef(false)

  // Button text logic
  const getButtonText = () => {
    if (isVerifying) return "Verifying..."
    if (createContractMutation.isPending) return "Creating Contract..."
    return "Create Contract"
  }

  const form = useForm<ContractInput>({
    resolver: zodResolver(contractSchema),
    defaultValues: {
      productType: "CHICKEN",
      productSubType: getSubtypesFor("CHICKEN")[0],
      weightRangeInKgPerUnit: "1-2kg",
      quantity: "100",
      startDate: undefined,
      endDate: undefined,
      deliveryFrequency: "DAILY",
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

  const watchedProductType = form.watch("productType")
  const watchedQuantity = form.watch("quantity")
  const watchedStartDate = form.watch("startDate")
  const watchedEndDate = form.watch("endDate")
  const watchedDeliveryTimeStart = form.watch("deliveryTimeSlotStart")
  const watchedDeliveryTimeEnd = form.watch("deliveryTimeSlotEnd")
  const watchedDeliveryAddress = form.watch("deliveryLocation")
  const watchedDeliveryProvince = form.watch("deliveryProvince")
  const watchedDeliveryDistrict = form.watch("deliveryDistrict")
  const watchedDeliveryTehsil = form.watch("deliveryTehsil")

  // Update phone number when user data loads (same as OrderPlacement)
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

  // Parse coordinates from various Google Maps URL formats (same as OrderPlacement)
  function parseGoogleMapsUrl(
    url: string
  ): { lat: number; lng: number } | null {
    if (!url) return null
    const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (atMatch)
      return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
    const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (qMatch)
      return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
    const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
    if (llMatch)
      return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) }
    return null
  }

  // Align min quantity logic with OrderPlacement
  const getMinQuantity = (type: $Enums.FarmType) => {
    switch (type) {
      case "CHICKEN":
        return 300
      case "EGG":
        return 300
      case "MILK":
        return 300
      default:
        return 1
    }
  }
  const minQuantity = getMinQuantity(watchedProductType)

  // Validate time slot duration (minimum 2 hours) - same logic as OrderPlacement
  const isTimeSlotValid = (() => {
    if (!watchedDeliveryTimeStart || !watchedDeliveryTimeEnd) return false

    // Parse time strings (handle both HH:MM and HH:MM:SS formats)
    const parseTime = (timeStr: string) => {
      const parts = timeStr.split(":")
      const hours = parseInt(parts[0], 10)
      const minutes = parseInt(parts[1], 10)
      return hours * 60 + minutes
    }

    const startMinutes = parseTime(watchedDeliveryTimeStart)
    const endMinutes = parseTime(watchedDeliveryTimeEnd)

    // Calculate difference in minutes
    let diffInMinutes = endMinutes - startMinutes

    // Handle case where end time is next day (crossing midnight)
    if (diffInMinutes <= 0) {
      diffInMinutes += 24 * 60 // Add 24 hours in minutes
    }

    // Must be at least 2 hours (120 minutes) and not the same time
    return diffInMinutes >= 120 && startMinutes !== endMinutes
  })()

  // Function to scroll to first error field
  const scrollToFirstError = useCallback(() => {
    const firstErrorField = Object.keys(form.formState.errors)[0]
    if (firstErrorField) {
      setTimeout(() => {
        // Try multiple selectors to find the error field
        let errorElement = document.querySelector(`[name="${firstErrorField}"]`)

        // If not found, try to find by data attribute or form field
        if (!errorElement) {
          errorElement = document.querySelector(
            `[data-field="${firstErrorField}"]`
          )
        }

        // If still not found, try to find the form field container
        if (!errorElement) {
          errorElement = document.querySelector(
            `[data-name="${firstErrorField}"]`
          )
        }

        // If still not found, try to find by the field name in a form control
        if (!errorElement) {
          errorElement = document.querySelector(
            `input[name="${firstErrorField}"], select[name="${firstErrorField}"], textarea[name="${firstErrorField}"]`
          )
        }

        if (errorElement) {
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- scrollIntoView expects Element
          // @ts-ignore
          errorElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          })
          // Focus the field for better UX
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

  // tRPC mutation for creating contract
  const createContractMutation = api.contract.createContract.useMutation({
    onSuccess: (contract) => {
      toast({
        title: t("toast.contractCreated"),
      })

      // Clear any existing timeout to prevent bugs
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }

      // Navigate to contract detail page after toast disappears (default is 5 seconds)
      timeoutRef.current = setTimeout(() => {
        router.push(`/${locale}/client/contracts/${contract.id}`)
      }, 5000)
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: t("toast.failedToCreateContract"),
        description:
          error.message || t("toast.failedToCreateContractDescription"),
      })
    },
  })

  // Handle form submission with Turnstile token
  const onSubmit = async (data: ContractInput, turnstileToken?: string) => {
    try {
      // Add Turnstile token to the data if provided
      const contractData = turnstileToken
        ? { ...data, "cf-turnstile-response": turnstileToken }
        : data

      // Call the tRPC mutation with the form data
      await createContractMutation.mutateAsync(contractData)
    } catch (error) {
      // Error handling is done in the mutation's onError callback
      // console.log('Contract creation failed:', error)
    }
  }

  // Handle form submission with error scrolling
  const handleFormSubmit = async (data: ContractInput) => {
    // Prevent submission if phone is being updated programmatically
    if (isUpdatingPhoneProgrammatically.current) {
      return
    }
    try {
      if (enabled) {
        // If Turnstile is enabled, trigger the widget
        setIsVerifying(true) // Start Turnstile verification
        executeTurnstile.current?.()
      } else {
        // If Turnstile is disabled, submit directly
        await onSubmit(data)
      }
    } catch (error) {
      // Error handling is now done in useEffect
      // console.error('Form submission error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-amber-50/30">
      <div className="container mx-auto space-y-8 p-4">
        <ContractHeader />

        <Form {...form}>
          <form
            className="grid grid-cols-1 gap-6 lg:grid-cols-3"
            onSubmit={form.handleSubmit(handleFormSubmit)}
          >
            <ContractFormContent
              form={form}
              isTimeSlotValid={isTimeSlotValid}
              minQuantity={minQuantity}
              parseGoogleMapsUrl={parseGoogleMapsUrl}
              watchedDeliveryAddress={watchedDeliveryAddress}
              watchedDeliveryDistrict={watchedDeliveryDistrict}
              watchedDeliveryProvince={watchedDeliveryProvince}
              watchedDeliveryTehsil={watchedDeliveryTehsil}
              watchedDeliveryTimeEnd={watchedDeliveryTimeEnd}
              watchedDeliveryTimeStart={watchedDeliveryTimeStart}
              watchedEndDate={watchedEndDate}
              watchedProductType={watchedProductType}
              watchedQuantity={watchedQuantity}
              watchedStartDate={watchedStartDate}
            />

            <ContractSummary
              executeTurnstile={executeTurnstile}
              form={form}
              getButtonText={getButtonText}
              isFormSubmitted={form.formState.isSubmitted}
              isPending={createContractMutation.isPending}
              isVerifying={isVerifying}
              phoneNumber={form.watch("buyerPhone")}
              phoneNumberError={form.formState.errors.buyerPhone?.message}
              turnstileStatus={turnstileStatus}
              onSave={() => {
                void form.handleSubmit(handleFormSubmit)()
              }}
              onTurnstileToken={async (token) => {
                setIsVerifying(false) // Turnstile verification completed
                const formData = form.getValues()
                await onSubmit(formData, token)
              }}
            />
          </form>
        </Form>
      </div>
    </div>
  )
}
