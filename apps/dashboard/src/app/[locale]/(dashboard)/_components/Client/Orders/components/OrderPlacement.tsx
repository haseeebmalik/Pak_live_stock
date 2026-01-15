/* eslint-disable react/jsx-max-depth */
/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/* eslint-disable react/jsx-sort-props */

"use client"

import { useEffect } from "react"

import { Alert, AlertDescription, AlertTitle } from "@package/ui/alert"
import { Form } from "@package/ui/form"
import { areOrdersOpen } from "@package/utils"
import { useRouter } from "next/navigation"

import { useOrderForm } from "@/hooks/useOrderForm"
import { useTimeSlotValidation } from "@/hooks/useTimeSlotValidation"

import { OrderForm } from "./OrderForm"
import { OrderHeader } from "./OrderHeader"

export function OrderPlacement() {
  const router = useRouter()

  const {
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
  } = useOrderForm()

  const watchedProductType = form.watch("productType")
  const watchedQuantity = form.watch("quantity")
  const watchedDeliveryDate = form.watch("deliveryDate")
  const watchedDeliveryTimeStart = form.watch("deliveryTimeSlotStart")
  const watchedDeliveryTimeEnd = form.watch("deliveryTimeSlotEnd")
  const watchedDeliveryLocation = form.watch("deliveryLocation")
  const watchedDeliveryProvince = form.watch("deliveryProvince")
  const watchedDeliveryDistrict = form.watch("deliveryDistrict")
  const watchedDeliveryTehsil = form.watch("deliveryTehsil")
  const watchedHasOwnVehicle = form.watch("hasOwnVehicle")

  const { isTimeSlotValid } = useTimeSlotValidation(
    watchedDeliveryTimeStart,
    watchedDeliveryTimeEnd
  )

  const minQuantity = getMinQuantity(watchedProductType)

  // Scroll to phone section when returning from profile page
  useEffect(() => {
    if (typeof window !== "undefined") {
      const scrollToPhoneSection = localStorage.getItem("scrollToPhoneSection")
      if (scrollToPhoneSection === "true") {
        // Clear the flag
        localStorage.removeItem("scrollToPhoneSection")
      }
    }
  }, [])

  // Button text logic - same as ContractCreateForm
  const getButtonText = () => {
    if (isVerifying) return "Verifying..."
    if (createOrderMutation.isPending) return "Placing Order..."
    if (isRedirecting) return "Redirecting..."
    return "Place Order"
  }

  const ordersOpen = areOrdersOpen()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <div className="container mx-auto space-y-8 p-4">
        <OrderHeader onBack={() => router.back()} />

        {!ordersOpen ? (
          <Alert className="max-w-2xl border-amber-200 bg-amber-50">
            <AlertTitle className="font-semibold text-amber-900">
              Your first smart order goes live on 20 January 2026
            </AlertTitle>
            <AlertDescription className="mt-1 text-sm text-amber-800">
              Soon you&apos;ll be able to drop a single bulk order and receive
              competitive offers from nearby farms in one place. Mark{" "}
              <span className="font-semibold">20 January 2026</span> on your
              calendar — that&apos;s when this page will turn into your order
              powerhouse.
            </AlertDescription>
          </Alert>
        ) : (
          <Form {...form}>
            <form
              className="space-y-6"
              onSubmit={form.handleSubmit(handleFormSubmit)}
            >
              <OrderForm
                control={form.control}
                watchedProductType={watchedProductType}
                watchedQuantity={watchedQuantity}
                watchedDeliveryDate={watchedDeliveryDate}
                watchedDeliveryTimeStart={watchedDeliveryTimeStart}
                watchedDeliveryTimeEnd={watchedDeliveryTimeEnd}
                watchedDeliveryLocation={watchedDeliveryLocation}
                watchedDeliveryProvince={watchedDeliveryProvince}
                watchedDeliveryDistrict={watchedDeliveryDistrict}
                watchedDeliveryTehsil={watchedDeliveryTehsil}
                watchedHasOwnVehicle={watchedHasOwnVehicle}
                isTimeSlotValid={isTimeSlotValid}
                minQuantity={minQuantity}
                isFormSubmitted={form.formState.isSubmitted}
                phoneNumberError={form.formState.errors.buyerPhone?.message}
                // OrderSubmission props
                enabled={enabled}
                turnstileStatus={turnstileStatus}
                setTurnstileStatus={setTurnstileStatus}
                isVerifying={isVerifying}
                isRedirecting={isRedirecting}
                executeTurnstile={executeTurnstile}
                isPending={createOrderMutation.isPending}
                isSubmitting={form.formState.isSubmitting}
                onSubmit={onSubmit}
                formData={form.getValues()}
                getButtonText={getButtonText}
                onAddressChange={(value) =>
                  form.setValue("deliveryLocation", value)
                }
                onDistrictChange={(value) =>
                  form.setValue("deliveryDistrict", value)
                }
                onEggCategoryChange={handleEggCategoryChange}
                onFormTrigger={() => form.trigger("deliveryLocation")}
                onProductTypeChange={handleProductTypeChange}
                onProvinceChange={(value) =>
                  form.setValue("deliveryProvince", value)
                }
                onSizeChange={(value) => form.setValue("eggSize", value)}
                onSubtypeChange={(value) =>
                  form.setValue("productSubType", value)
                }
                onTehsilChange={(value) =>
                  form.setValue("deliveryTehsil", value)
                }
                onTimeEndChange={(value) =>
                  form.setValue("deliveryTimeSlotEnd", value)
                }
                onTimeStartChange={(value) =>
                  form.setValue("deliveryTimeSlotStart", value)
                }
                onWeightRangeChange={(range) =>
                  form.setValue("weightRangeInKgPerUnit", range)
                }
              />
            </form>
          </Form>
        )}
      </div>
    </div>
  )
}
