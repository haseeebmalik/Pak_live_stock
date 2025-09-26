"use client"

import { useRef } from "react"

import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"

import { AddressHelpCard } from "./AddressHelpCard"
import { LocationConfirmedBanner } from "./LocationConfirmedBanner"

type DeliveryAddressInputProps = {
  deliveryAddress: string
  latitude?: number
  longitude?: number
  onAddressChange: (value: string) => void
  onCoordinatesChange: (lat: number, lng: number) => void
  onCoordinatesReset: () => void
}

// Parse coordinates from various Google Maps URL formats
function parseGoogleMapsUrl(url: string): { lat: number; lng: number } | null {
  if (!url) return null

  // Format: @lat,lng,zoom
  const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
  }

  // Format: q=lat,lng
  const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
  }

  // Format: ll=lat,lng
  const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (llMatch) {
    return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) }
  }

  return null
}

export function DeliveryAddressInput({
  deliveryAddress,
  latitude,
  longitude,
  onAddressChange,
  onCoordinatesChange,
  onCoordinatesReset,
}: DeliveryAddressInputProps) {
  const addressInputRef = useRef<HTMLInputElement | null>(null)

  const handleAddressChange = (value: string) => {
    onAddressChange(value)

    // Only accept Google Maps URLs
    const coords = parseGoogleMapsUrl(value)
    if (coords) {
      onCoordinatesChange(coords.lat, coords.lng)
    } else {
      onCoordinatesReset()
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-sm font-medium" htmlFor="deliveryAddress">
          Delivery Address
        </Label>
        <div className="relative">
          <Input
            ref={addressInputRef}
            id="deliveryAddress"
            placeholder="Paste Google Maps URL here..."
            value={deliveryAddress}
            className={`h-12 pr-12 text-base ${
              deliveryAddress && !parseGoogleMapsUrl(deliveryAddress)
                ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                : ""
            }`}
            onChange={(e) => handleAddressChange(e.target.value)}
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
          ⚠️ <strong>Important:</strong> Copy the URL from Google Maps and paste
          it above for precise delivery location.
        </p>
      </div>

      <AddressHelpCard />

      {typeof latitude === "number" && typeof longitude === "number" && (
        <LocationConfirmedBanner latitude={latitude} longitude={longitude} />
      )}
    </div>
  )
}
