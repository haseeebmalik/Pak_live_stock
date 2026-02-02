/* eslint-disable import/order, sort-imports */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { DeliveryAddressInput } from "./DeliveryAddressInput"

type GoogleMapsLocationProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Control is provided by react-hook-form generics here
  control: any
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  onAddressChange: (v: string) => void
  onFormTrigger?: () => void
}

export function GoogleMapsLocation({
  control,
  deliveryLocation,
  deliveryDistrict,
  deliveryProvince,
  deliveryTehsil,
  onAddressChange,
  onFormTrigger,
}: GoogleMapsLocationProps) {
  const [latitude, setLatitude] = useState<number | undefined>()
  const [longitude, setLongitude] = useState<number | undefined>()

  const handleAddressChange = (value: string) => {
    onAddressChange(value)
    // Trigger form validation for the deliveryLocation field
    if (onFormTrigger) {
      onFormTrigger()
    }
  }

  const handleCoordinatesChange = (lat: number, lng: number) => {
    setLatitude(lat)
    setLongitude(lng)
  }

  const handleCoordinatesReset = () => {
    setLatitude(undefined)
    setLongitude(undefined)
  }

  const { t } = useTranslation("orderCreate")

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">
          {t("googleMapsLocation.title")}
        </h3>
        <p className="text-sm text-muted-foreground">
          {t("googleMapsLocation.description")}
        </p>
      </div>
      <DeliveryAddressInput
        control={control}
        deliveryDistrict={deliveryDistrict}
        deliveryLocation={deliveryLocation}
        deliveryProvince={deliveryProvince}
        deliveryTehsil={deliveryTehsil}
        latitude={latitude}
        longitude={longitude}
        onAddressChange={handleAddressChange}
        onCoordinatesChange={handleCoordinatesChange}
        onCoordinatesReset={handleCoordinatesReset}
      />
    </div>
  )
}
