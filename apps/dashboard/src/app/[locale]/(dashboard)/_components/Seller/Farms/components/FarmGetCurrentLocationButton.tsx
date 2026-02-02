"use client"

import { useState } from "react"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import { AlertCircle, Loader2, MapPin, Smartphone, Wifi } from "lucide-react"

import {
  generateGoogleMapsUrl,
  type GeolocationResult,
  getCurrentLocation,
  getDeviceCapabilities,
} from "@/lib/geolocationUtils"

interface FarmGetCurrentLocationButtonProps {
  onLocationSuccess: (
    latitude: number,
    longitude: number,
    mapsUrl: string
  ) => void
  disabled?: boolean
  /** Optional translated label for the button */
  getCurrentLocationLabel?: string
  /** Optional translated label when loading */
  gettingLocationLabel?: string
}

export function FarmGetCurrentLocationButton({
  onLocationSuccess,
  disabled = false,
  getCurrentLocationLabel = "Get Current Location",
  gettingLocationLabel = "Getting your location...",
}: FarmGetCurrentLocationButtonProps) {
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
        setError(
          "GPS is not available in your system. Your browser does not support location services."
        )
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
          setError(
            "Location permission was denied. Please allow location access in your browser settings and try again."
          )
        } else if (result.error.type === "not-supported") {
          setError(
            "GPS is not available in your system. Location services are not supported."
          )
        } else if (result.error.type === "gps-unavailable") {
          setError(
            "GPS is not available in your system. Please ensure GPS is enabled on your device."
          )
        } else {
          setError(result.error.message)
        }
      }
    } catch (err) {
      setError(
        "An unexpected error occurred while getting your location. Please try again."
      )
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
      return gettingLocationLabel
    }
    return getCurrentLocationLabel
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
