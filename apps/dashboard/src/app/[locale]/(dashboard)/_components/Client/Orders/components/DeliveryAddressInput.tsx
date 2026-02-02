/* eslint-disable import/order, sort-imports */
"use client"

import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"

import type { OrderInput } from "@package/validations"
import type { Control } from "react-hook-form"

import { AddressHelpCard } from "./AddressHelpCard"
import { GetCurrentLocationButton } from "./GetCurrentLocationButton"
import { LocationConfirmedBanner } from "./LocationConfirmedBanner"

type DeliveryAddressInputProps = {
  deliveryLocation: string
  deliveryProvince: string
  deliveryDistrict: string
  deliveryTehsil: string
  latitude?: number
  longitude?: number
  control: Control<OrderInput>
  onAddressChange: (value: string) => void
  onCoordinatesChange: (lat: number, lng: number) => void
  onCoordinatesReset: () => void
}

// Check if URL is a valid Google Maps URL
function isValidGoogleMapsUrl(url: string): boolean {
  if (!url) return false

  // Format: @lat,lng,zoom
  if (url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)) return true

  // Format: q=lat,lng (search query format)
  if (url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)) return true

  // Format: ll=lat,lng
  if (url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)) return true

  // Format: maps.app.goo.gl short URLs (Google Maps app format)
  if (url.match(/maps\.app\.goo\.gl\/[a-zA-Z0-9]+/)) return true

  // Format: https://www.google.com/maps/search/?api=1&query=lat,lng
  if (
    url.match(
      /www\.google\.com\/maps\/search\/\?api=1&query=(-?\d+\.?\d*),(-?\d+\.?\d*)/
    )
  )
    return true

  // Format: https://www.google.com/maps/place/... (place URLs)
  if (url.match(/www\.google\.com\/maps\/place\//)) return true

  // Format: https://maps.google.com/... (alternative domain)
  if (url.match(/maps\.google\.com\//)) return true

  return false
}

// Parse coordinates from various Google Maps URL formats
function parseGoogleMapsUrl(url: string): { lat: number; lng: number } | null {
  if (!url) return null

  // Format: @lat,lng,zoom
  const atMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) }
  }

  // Format: q=lat,lng (search query format)
  const qMatch = url.match(/[?&]q=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) }
  }

  // Format: ll=lat,lng
  const llMatch = url.match(/[?&]ll=(-?\d+\.?\d*),(-?\d+\.?\d*)/)
  if (llMatch) {
    return { lat: parseFloat(llMatch[1]), lng: parseFloat(llMatch[2]) }
  }

  // Format: maps.app.goo.gl short URLs (Google Maps app format)
  const shortUrlMatch = url.match(/maps\.app\.goo\.gl\/[a-zA-Z0-9]+/)
  if (shortUrlMatch) {
    // For short URLs, we can't extract coordinates directly
    // but we should accept them as valid Google Maps URLs
    return { lat: 0, lng: 0 } // Placeholder - these URLs are valid but need to be resolved
  }

  // Format: https://www.google.com/maps/search/?api=1&query=lat,lng
  const searchMatch = url.match(
    /www\.google\.com\/maps\/search\/\?api=1&query=(-?\d+\.?\d*),(-?\d+\.?\d*)/
  )
  if (searchMatch) {
    return { lat: parseFloat(searchMatch[1]), lng: parseFloat(searchMatch[2]) }
  }

  return null
}

// Generate Google Maps URL from address fields
function generateGoogleMapsUrlFromAddress(
  province: string,
  district: string,
  tehsil: string
): string {
  if (!province || !district || !tehsil) {
    return ""
  }

  // Format: https://www.google.com/maps/place/Tehsil,+District,+Province,+Pakistan
  // Use + instead of %2C for spaces and commas to match the expected format
  const address = `${tehsil}, ${district}, ${province}, Pakistan`
  const encodedAddress = address.replace(/ /g, "+").replace(/,/g, "%2C")
  return `https://www.google.com/maps/place/${encodedAddress}`
}

export function DeliveryAddressInput({
  deliveryProvince,
  deliveryDistrict,
  deliveryTehsil,
  latitude,
  longitude,
  control,
  onAddressChange,
  onCoordinatesChange,
  onCoordinatesReset,
}: DeliveryAddressInputProps) {
  const { t } = useTranslation("orderCreate")
  const addressInputRef = useRef<HTMLInputElement | null>(null)
  const [isLoading] = useState(false)

  const handleAddressChange = (value: string) => {
    onAddressChange(value)

    // Only accept Google Maps URLs
    const coords = parseGoogleMapsUrl(value)
    if (coords) {
      // For short URLs (maps.app.goo.gl), we accept them but can't extract exact coordinates
      if (coords.lat === 0 && coords.lng === 0) {
        // This is a short URL - we accept it but don't set coordinates
        // The URL is still valid for Google Maps
        onCoordinatesReset()
      } else {
        onCoordinatesChange(coords.lat, coords.lng)
      }
    } else {
      onCoordinatesReset()
    }
  }

  // Check if location is successfully obtained
  const isLocationConfirmed =
    typeof latitude === "number" && typeof longitude === "number"

  return (
    <div className="space-y-4">
      <FormField
        control={control}
        name="deliveryLocation"
        render={({ field }) => (
          <FormItem data-field="deliveryLocation">
            <FormLabel>{t("googleMapsLocation.label")}</FormLabel>
            <div className="relative">
              <FormControl>
                <Input
                  placeholder={t("googleMapsLocation.placeholder")}
                  className={`h-12 pr-12 text-base ${
                    field.value && !isValidGoogleMapsUrl(field.value)
                      ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                      : ""
                  }`}
                  {...field}
                  ref={addressInputRef}
                  onChange={(e) => {
                    field.onChange(e.target.value)
                    handleAddressChange(e.target.value)
                  }}
                />
              </FormControl>
              {field.value && isValidGoogleMapsUrl(field.value) && (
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
            {field.value && !isValidGoogleMapsUrl(field.value) && (
              <p className="text-xs font-medium text-red-600">
                {t("googleMapsLocation.invalidUrl")}
              </p>
            )}
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Location Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Get Current Location Button */}
        <GetCurrentLocationButton
          disabled={isLoading}
          onLocationSuccess={(latitude, longitude, mapsUrl) => {
            onAddressChange(mapsUrl)
            onCoordinatesChange(latitude, longitude)
          }}
        />

        {/* Generate Location from Address Button */}
        <Button
          disabled={!deliveryProvince || !deliveryDistrict || !deliveryTehsil}
          size="lg"
          type="button"
          className={`h-12 w-full justify-start gap-3 rounded-lg font-medium shadow-sm transition-all duration-300 ${
            deliveryProvince && deliveryDistrict && deliveryTehsil
              ? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:scale-95 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-95 disabled:opacity-50"
              : "border-2 border-green-300 bg-white text-green-600 hover:border-green-400 hover:bg-green-50 hover:shadow-sm disabled:opacity-50"
          }`}
          variant={
            !deliveryProvince || !deliveryDistrict || !deliveryTehsil
              ? "outline"
              : "default"
          }
          onClick={() => {
            const mapsUrl = generateGoogleMapsUrlFromAddress(
              deliveryProvince,
              deliveryDistrict,
              deliveryTehsil
            )
            if (mapsUrl) {
              onAddressChange(mapsUrl)
            }
          }}
        >
          <svg
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
            className={`size-5 ${
              deliveryProvince && deliveryDistrict && deliveryTehsil
                ? "text-white"
                : "text-green-600"
            }`}
          >
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-sm font-medium">
            {t("googleMapsLocation.generateFromAddress")}
          </span>
        </Button>
      </div>

      {/* Show instructions only if location is not confirmed */}
      {!isLocationConfirmed && (
        <>
          {/* <p className="text-xs font-medium text-amber-700">
            ⚠️ <strong>Important:</strong> Copy the URL from Google Maps and paste
            it above for precise delivery location.
          </p> */}

          <AddressHelpCard />
        </>
      )}

      {/* Show confirmation banner when location is obtained */}
      {isLocationConfirmed && (
        <LocationConfirmedBanner latitude={latitude} longitude={longitude} />
      )}
    </div>
  )
}
