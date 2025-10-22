"use client"

import { DeliveryAddressInput } from "./DeliveryAddressInput"

type GoogleMapsLocationProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Control is provided by react-hook-form generics here
  control: any
  deliveryAddress: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  onAddressChange: (v: string) => void
}

export function GoogleMapsLocation({
  control,
  deliveryAddress,
  deliveryDistrict,
  deliveryProvince,
  deliveryTehsil,
  onAddressChange,
}: GoogleMapsLocationProps) {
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
        deliveryAddress={deliveryAddress}
        deliveryDistrict={deliveryDistrict}
        deliveryProvince={deliveryProvince}
        deliveryTehsil={deliveryTehsil}
        onAddressChange={onAddressChange}
        onCoordinatesChange={() => {}}
        onCoordinatesReset={() => {}}
      />
    </div>
  )
}
