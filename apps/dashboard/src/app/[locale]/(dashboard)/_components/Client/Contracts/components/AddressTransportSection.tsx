"use client"

import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"

import { AddressHelpCard } from "../../Orders/components/AddressHelpCard"
import { LocationConfirmedBanner } from "../../Orders/components/LocationConfirmedBanner"

type AddressTransportSectionProps = {
  deliveryAddress: string
  setDeliveryAddress: (address: string) => void
  latitude: number | undefined
  longitude: number | undefined
  setLatitude: (lat: number | undefined) => void
  setLongitude: (lng: number | undefined) => void
  hasOwnVehicle: string
  setHasOwnVehicle: (value: string) => void
  parseGoogleMapsUrl: (url: string) => { lat: number; lng: number } | null
}

export function AddressTransportSection({
  deliveryAddress,
  setDeliveryAddress,
  latitude,
  longitude,
  setLatitude,
  setLongitude,
  hasOwnVehicle,
  setHasOwnVehicle,
  parseGoogleMapsUrl,
}: AddressTransportSectionProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="text-sm font-medium">Delivery Address</Label>
          <div className="relative">
            <Input
              placeholder="Paste Google Maps URL here..."
              value={deliveryAddress}
              className={`h-12 pr-12 text-base ${
                deliveryAddress && !parseGoogleMapsUrl(deliveryAddress)
                  ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                  : ""
              }`}
              onChange={(e) => {
                const value = e.target.value
                setDeliveryAddress(value)
                const coords = parseGoogleMapsUrl(value)
                if (coords) {
                  setLatitude(coords.lat)
                  setLongitude(coords.lng)
                } else {
                  setLatitude(undefined)
                  setLongitude(undefined)
                }
              }}
            />
            {deliveryAddress && parseGoogleMapsUrl(deliveryAddress) && (
              <div
                aria-hidden="true"
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <div className="rounded-full bg-green-100 p-1">
                  <svg
                    className="size-4 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                  >
                    <path
                      d="M4.5 12.75l6 6 9-13.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            )}
          </div>
          {deliveryAddress && !parseGoogleMapsUrl(deliveryAddress) && (
            <p className="text-xs font-medium text-red-600">
              ❌ Invalid URL. Only Google Maps URLs are accepted.
            </p>
          )}
          <p className="text-xs font-medium text-amber-700">
            ⚠️ <strong>Important:</strong> Copy the URL from Google Maps and
            paste it above for precise delivery location.
          </p>
          <AddressHelpCard />
          {typeof latitude === "number" && typeof longitude === "number" && (
            <LocationConfirmedBanner
              latitude={latitude}
              longitude={longitude}
            />
          )}
        </div>
      </div>
      <div>
        <Label>Own Vehicle?</Label>
        <RadioGroup
          className="mt-2 grid grid-cols-2 gap-2"
          value={hasOwnVehicle}
          onValueChange={setHasOwnVehicle}
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem id="own-yes" value="yes" />
            <Label htmlFor="own-yes">Yes</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem id="own-no" value="no" />
            <Label htmlFor="own-no">No</Label>
          </div>
        </RadioGroup>
      </div>
    </div>
  )
}
