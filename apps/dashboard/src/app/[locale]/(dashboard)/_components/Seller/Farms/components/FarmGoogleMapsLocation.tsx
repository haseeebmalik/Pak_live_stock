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

import type { Control } from "react-hook-form"

import { FarmAddressHelpCard } from "./FarmAddressHelpCard"
import { FarmGetCurrentLocationButton } from "./FarmGetCurrentLocationButton"

type FarmGoogleMapsLocationProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Control is provided by react-hook-form generics here
  control: Control<any>
  farmAddress: string
  farmProvince: string
  farmDistrict: string
  farmTehsil: string
  onAddressChange: (v: string) => void
  onFormTrigger?: () => void
  disabled?: boolean
  /** When provided (e.g. "editFarm", "createFarm"), labels and placeholders use this namespace */
  translationNs?: "editFarm" | "createFarm"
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

export function FarmGoogleMapsLocation({
  farmProvince,
  farmDistrict,
  farmTehsil,
  control,
  onAddressChange,
  disabled,
  translationNs,
}: FarmGoogleMapsLocationProps) {
  const addressInputRef = useRef<HTMLInputElement | null>(null)
  const [isLoading] = useState(false)
  const { t } = useTranslation(translationNs ?? "editFarm")
  const labels = translationNs
    ? {
        title: t("googleMaps.title"),
        description: t("googleMaps.description"),
        label: t("googleMaps.label"),
        placeholder: t("googleMaps.placeholder"),
        invalidUrl: t("googleMaps.invalidUrl"),
        generateFromAddress: t("googleMaps.generateFromAddress"),
        getCurrentLocation: t("googleMaps.getCurrentLocation"),
        gettingLocation: t("googleMaps.gettingLocation"),
      }
    : {
        title: "Google Maps Location",
        description:
          "Provide your exact farm location using Google Maps for precise location coordination.",
        label: "Google Maps Location",
        placeholder: "Paste Google Maps URL here...",
        invalidUrl: "Invalid URL. Only Google Maps URLs are accepted.",
        generateFromAddress: "Generate from Address",
        getCurrentLocation: "Get Current Location",
        gettingLocation: "Getting your location...",
      }

  const handleAddressChange = (value: string) => {
    onAddressChange(value)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold">{labels.title}</h3>
        <p className="text-sm text-muted-foreground">{labels.description}</p>
      </div>

      <FormField
        control={control}
        name="location"
        render={({ field }) => (
          <FormItem data-field="location">
            <FormLabel>{labels.label}</FormLabel>
            <div className="relative">
              <FormControl>
                <Input
                  disabled={disabled}
                  placeholder={labels.placeholder}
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
                ❌ {labels.invalidUrl}
              </p>
            )}
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Location Buttons */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Get Current Location Button */}
        <FarmGetCurrentLocationButton
          disabled={isLoading || Boolean(disabled)}
          getCurrentLocationLabel={labels.getCurrentLocation}
          gettingLocationLabel={labels.gettingLocation}
          onLocationSuccess={(latitude, longitude, mapsUrl) => {
            onAddressChange(mapsUrl)
          }}
        />

        {/* Generate Location from Address Button */}
        <Button
          size="lg"
          type="button"
          className={`h-12 w-full justify-start gap-3 rounded-lg font-medium shadow-sm transition-all duration-300 ${
            farmProvince && farmDistrict && farmTehsil
              ? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:scale-95 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-95 disabled:opacity-50"
              : "border-2 border-green-300 bg-white text-green-600 hover:border-green-400 hover:bg-green-50 hover:shadow-sm disabled:opacity-50"
          }`}
          disabled={
            Boolean(disabled) || !farmProvince || !farmDistrict || !farmTehsil
          }
          variant={
            !farmProvince || !farmDistrict || !farmTehsil
              ? "outline"
              : "default"
          }
          onClick={() => {
            const mapsUrl = generateGoogleMapsUrlFromAddress(
              farmProvince,
              farmDistrict,
              farmTehsil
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
              farmProvince && farmDistrict && farmTehsil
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
            {labels.generateFromAddress}
          </span>
        </Button>
      </div>

      {/* Show instructions */}
      <FarmAddressHelpCard translationNs={translationNs} />
    </div>
  )
}
