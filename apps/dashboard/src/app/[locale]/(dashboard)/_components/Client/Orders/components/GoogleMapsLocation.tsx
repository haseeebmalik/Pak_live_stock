"use client"

import { useState } from "react"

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

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">Google Maps Location</h3>
        <p className="text-sm text-muted-foreground">
          Provide your exact delivery location using Google Maps for precise
          delivery coordination.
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
