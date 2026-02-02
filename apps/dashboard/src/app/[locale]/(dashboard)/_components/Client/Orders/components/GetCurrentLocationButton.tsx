/* eslint-disable import/order, sort-imports */
"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import { AlertCircle, Loader2, MapPin, Smartphone, Wifi } from "lucide-react"

import {
  generateGoogleMapsUrl,
  type GeolocationResult,
  getCurrentLocation,
  getDeviceCapabilities,
} from "@/lib/geolocationUtils"

interface GetCurrentLocationButtonProps {
  onLocationSuccess: (
    latitude: number,
    longitude: number,
    mapsUrl: string
  ) => void
  disabled?: boolean
}

export function GetCurrentLocationButton({
  onLocationSuccess,
  disabled = false,
}: GetCurrentLocationButtonProps) {
  const { t } = useTranslation("orderCreate")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isRequesting, setIsRequesting] = useState(false)

  const handleGetLocation = async () => {
    setIsLoading(true)
    setIsRequesting(true)
    setError(null)

    try {
      // First check if geolocation is supported in the browser
      const capabilities = getDeviceCapabilities()

      if (!capabilities.hasGeolocation) {
        setError(t("getCurrentLocation.errorGpsUnavailable"))
        setIsLoading(false)
        setIsRequesting(false)
        return
      }

      // If geolocation is supported, try to get location
      // This will trigger browser permission prompt if needed
      const result: GeolocationResult = await getCurrentLocation()

      if (result.success && result.data) {
        const mapsUrl = generateGoogleMapsUrl(
          result.data.latitude,
          result.data.longitude
        )
        onLocationSuccess(result.data.latitude, result.data.longitude, mapsUrl)
        setError(null)
      } else if (result.error) {
        // Handle different error types
        if (result.error.type === "permission-denied") {
          setError(t("getCurrentLocation.errorPermissionDenied"))
        } else if (result.error.type === "not-supported") {
          setError(t("getCurrentLocation.errorNotSupported"))
        } else if (result.error.type === "gps-unavailable") {
          setError(t("getCurrentLocation.errorGpsUnavailableDevice"))
        } else {
          setError(result.error.message)
        }
      }
    } catch (err) {
      setError(t("getCurrentLocation.errorUnexpected"))
    } finally {
      setIsLoading(false)
      setIsRequesting(false)
    }
  }

  const getErrorIcon = () => {
    if (error?.includes("mobile")) return <Smartphone className="size-4" />
    if (error?.includes("GPS")) return <AlertCircle className="size-4" />
    if (error?.includes("accuracy")) return <Wifi className="size-4" />
    return <AlertCircle className="size-4" />
  }

  const getButtonText = () => {
    if (isLoading || isRequesting) {
      return t("getCurrentLocation.loading")
    }
    return t("getCurrentLocation.button")
  }

  return (
    <div className="space-y-2">
      <Button
        className="h-12 w-full justify-start gap-3 rounded-lg bg-gradient-to-r from-green-500 to-green-600 font-medium text-white shadow-lg transition-all duration-300 hover:scale-95 hover:from-green-600 hover:to-green-700 hover:shadow-xl active:scale-95 disabled:opacity-50"
        disabled={disabled || isLoading || isRequesting}
        size="lg"
        type="button"
        variant="default"
        onClick={handleGetLocation}
      >
        {isLoading || isRequesting ? (
          <Loader2 className="size-5 animate-spin text-white" />
        ) : (
          <MapPin className="size-5 text-white" />
        )}
        <span className="text-sm font-medium">{getButtonText()}</span>
      </Button>

      {/* Error message */}
      {error && (
        <Alert className="flex items-start gap-3 text-sm" variant="destructive">
          <div className="mt-0.5 shrink-0">{getErrorIcon()}</div>
          <AlertDescription className="text-xs leading-relaxed">
            {error}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
