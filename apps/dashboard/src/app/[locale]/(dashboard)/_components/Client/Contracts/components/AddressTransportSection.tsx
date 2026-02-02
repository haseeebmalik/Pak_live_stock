/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order, react/no-unescaped-entities*/
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"
import { PROVINCES_SELECT_OPTIONS } from "@package/utils"

import { Button } from "@package/ui/button"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { RadioGroup, RadioGroupItem } from "@package/ui/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@package/ui/tooltip"
import { Info } from "lucide-react"

import type { ContractInput } from "@package/validations"
import type { UseFormReturn } from "react-hook-form"

import { AddressHelpCard } from "../../Orders/components/AddressHelpCard"
import { GetCurrentLocationButton } from "../../Orders/components/GetCurrentLocationButton"
import { LocationConfirmedBanner } from "../../Orders/components/LocationConfirmedBanner"

type AddressTransportSectionProps = {
  form: UseFormReturn<ContractInput>
  parseGoogleMapsUrl: (url: string) => { lat: number; lng: number } | null
}

// Pakistan provinces (labels translated via common.provinces)
const PROVINCES = [...PROVINCES_SELECT_OPTIONS]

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

export function AddressTransportSection({
  form,
  parseGoogleMapsUrl,
}: AddressTransportSectionProps) {
  const { t } = useTranslation("common")
  const [isLoading] = useState(false)
  const [latitude, setLatitude] = useState<number | undefined>()
  const [longitude, setLongitude] = useState<number | undefined>()

  // Watch form values
  const deliveryProvince = form.watch("deliveryProvince")
  const deliveryDistrict = form.watch("deliveryDistrict")
  const deliveryTehsil = form.watch("deliveryTehsil")

  const handleAddressChange = (value: string) => {
    form.setValue("deliveryLocation", value)
    // Trigger form validation for the deliveryLocation field
    void form.trigger("deliveryLocation")

    // Only accept Google Maps URLs
    const coords = parseGoogleMapsUrl(value)
    if (coords) {
      // For short URLs (maps.app.goo.gl), we accept them but can't extract exact coordinates
      if (coords.lat === 0 && coords.lng === 0) {
        // This is a short URL - we accept it but don't set coordinates
        // The URL is still valid for Google Maps
        setLatitude(undefined)
        setLongitude(undefined)
      } else {
        setLatitude(coords.lat)
        setLongitude(coords.lng)
      }
    } else {
      setLatitude(undefined)
      setLongitude(undefined)
    }
  }

  // Check if location is successfully obtained
  const isLocationConfirmed =
    typeof latitude === "number" && typeof longitude === "number"

  return (
    <div className="space-y-6">
      {/* Address Fields */}
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Delivery Address</h3>
          <p className="text-sm text-muted-foreground">
            Provide your exact delivery location for precise delivery
            coordination.
          </p>
        </div>

        {/* Province, District, Tehsil Fields */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="deliveryProvince"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Province *</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger
                      className="h-12"
                      data-field="deliveryProvince"
                      data-name="deliveryProvince"
                    >
                      <SelectValue placeholder="Select Province" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {PROVINCES.map((provinceOption) => (
                      <SelectItem
                        key={provinceOption.value}
                        value={provinceOption.value}
                      >
                        {t("provinces." + provinceOption.value, {
                          defaultValue: provinceOption.label,
                        })}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="deliveryDistrict"
            render={({ field }) => (
              <FormItem>
                <FormLabel>District *</FormLabel>
                <FormControl>
                  <Input
                    className="h-12"
                    data-field="deliveryDistrict"
                    data-name="deliveryDistrict"
                    placeholder="Enter district name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="deliveryTehsil"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tehsil *</FormLabel>
                <FormControl>
                  <Input
                    className="h-12"
                    data-field="deliveryTehsil"
                    data-name="deliveryTehsil"
                    placeholder="Enter tehsil name"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      {/* Google Maps Location */}
      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">Google Maps Location</h3>
          <p className="text-sm text-muted-foreground">
            Provide your exact delivery location using Google Maps for precise
            delivery coordination.
          </p>
        </div>

        <FormField
          control={form.control}
          name="deliveryLocation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Google Maps URL</FormLabel>
              <div className="relative">
                <FormControl>
                  <Input
                    data-field="deliveryLocation"
                    data-name="deliveryLocation"
                    placeholder="Paste Google Maps URL here..."
                    className={`h-12 pr-12 text-base ${
                      field.value && !isValidGoogleMapsUrl(field.value)
                        ? "border-red-300 focus:border-red-500 focus:ring-red-500"
                        : ""
                    }`}
                    {...field}
                    onChange={(e) => handleAddressChange(e.target.value)}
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
                  ❌ Invalid URL. Only Google Maps URLs are accepted.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Location Buttons */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {/* Get Current Location Button */}
          <GetCurrentLocationButton
            disabled={isLoading}
            onLocationSuccess={(latitude, longitude, mapsUrl) => {
              form.setValue("deliveryLocation", mapsUrl)
              void form.trigger("deliveryLocation")
              // Note: latitude/longitude are not in the contract schema, so we skip them
            }}
          />

          {/* Generate Location from Address Button */}
          <Button
            disabled={!deliveryProvince || !deliveryDistrict || !deliveryTehsil}
            size="sm"
            type="button"
            className={`w-full justify-start gap-2 transition-all duration-300 ${
              deliveryProvince && deliveryDistrict && deliveryTehsil
                ? "bg-gradient-to-r from-green-500 to-green-600 text-white hover:scale-105 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-100"
                : "border-green-300 text-green-600 hover:bg-green-50"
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
                form.setValue("deliveryLocation", mapsUrl)
                void form.trigger("deliveryLocation")
              }
            }}
          >
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Generate from Address
          </Button>
        </div>

        {/* Show instructions only if location is not confirmed */}
        {!isLocationConfirmed && <AddressHelpCard />}

        {/* Show confirmation banner when location is obtained */}
        {isLocationConfirmed && (
          <LocationConfirmedBanner latitude={latitude} longitude={longitude} />
        )}
      </div>

      {/* Transport Option */}
      <FormField
        control={form.control}
        name="hasOwnVehicle"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center gap-2">
              Own Vehicle?
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-4 cursor-help text-muted-foreground hover:text-foreground transition-colors" />
                  </TooltipTrigger>
                  <TooltipContent
                    className="max-w-xs z-[9999] bg-gray-900 text-white border border-gray-700 shadow-lg"
                    side="top"
                    sideOffset={5}
                  >
                    <p>
                      Select "Yes" if you have your own vehicle to pick up the
                      order. Select "No" if you need the seller to arrange
                      transport for you.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </FormLabel>
            <FormControl>
              <RadioGroup
                className="mt-2 grid grid-cols-2 gap-2"
                data-field="hasOwnVehicle"
                data-name="hasOwnVehicle"
                value={field.value}
                onValueChange={field.onChange}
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
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  )
}
