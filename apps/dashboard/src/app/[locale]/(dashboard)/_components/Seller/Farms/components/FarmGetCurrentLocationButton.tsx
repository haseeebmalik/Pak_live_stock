"use client"

import { useEffect, useState } from "react"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import {
  AlertCircle,
  Loader2,
  MapPin,
  Navigation,
  Smartphone,
  Wifi,
} from "lucide-react"

import {
  generateGoogleMapsUrl,
  type GeolocationResult,
  getCurrentLocation,
  getDeviceCapabilities,
  testGPSFunctionality,
} from "@/lib/geolocationUtils"

interface FarmGetCurrentLocationButtonProps {
  onLocationSuccess: (
    latitude: number,
    longitude: number,
    mapsUrl: string
  ) => void
  disabled?: boolean
}

export function FarmGetCurrentLocationButton({
  onLocationSuccess,
  disabled = false,
}: FarmGetCurrentLocationButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [gpsStatus, setGpsStatus] = useState<
    "unknown" | "testing" | "available" | "unavailable"
  >("unknown")

  // Check GPS functionality on mount
  useEffect(() => {
    const capabilities = getDeviceCapabilities()

    // Test GPS functionality in background - this is the main check
    if (capabilities.hasGeolocation) {
      setGpsStatus("testing")
      void testGPSFunctionality().then((result) => {
        setGpsStatus(result.hasGPS ? "available" : "unavailable")
      })
    } else {
      setGpsStatus("unavailable")
    }
  }, [])

  const handleGetLocation = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result: GeolocationResult = await getCurrentLocation()

      if (result.success && result.data) {
        const mapsUrl = generateGoogleMapsUrl(
          result.data.latitude,
          result.data.longitude
        )
        onLocationSuccess(result.data.latitude, result.data.longitude, mapsUrl)
      } else if (result.error) {
        setError(result.error.message)
      }
    } catch (err) {
      setError(
        "An unexpected error occurred while getting your location. Please try again."
      )
    } finally {
      setIsLoading(false)
    }
  }

  const getErrorIcon = () => {
    if (error?.includes("mobile")) return <Smartphone className="size-4" />
    if (error?.includes("GPS")) return <Navigation className="size-4" />
    if (error?.includes("accuracy")) return <Wifi className="size-4" />
    return <AlertCircle className="size-4" />
  }

  const getButtonText = () => {
    if (isLoading) return "Getting your location..."
    if (gpsStatus === "testing") return "Testing GPS..."
    if (gpsStatus === "unavailable")
      return "Get Current Location (GPS Unavailable)"
    return "Get Current Location"
  }

  const isButtonDisabled =
    disabled ||
    isLoading ||
    gpsStatus === "testing" ||
    gpsStatus === "unavailable"

  return (
    <div className="space-y-2">
      <Button
        disabled={isButtonDisabled}
        size="sm"
        type="button"
        variant={gpsStatus === "unavailable" ? "outline" : "default"}
        className={`w-full justify-start gap-2 ${
          gpsStatus !== "unavailable"
            ? "bg-orange-600 text-white hover:bg-orange-700"
            : "border-orange-300 text-orange-600 hover:bg-orange-50"
        }`}
        onClick={handleGetLocation}
      >
        {(() => {
          if (isLoading) return <Loader2 className="size-4 animate-spin" />
          if (gpsStatus === "testing")
            return <Loader2 className="size-4 animate-spin" />
          if (gpsStatus === "unavailable")
            return <AlertCircle className="size-4" />
          return <MapPin className="size-4" />
        })()}
        {getButtonText()}
      </Button>

      {/* GPS available but suggest mobile for accuracy */}
      {gpsStatus === "available" && (
        <Alert className="border-blue-200 bg-blue-50 text-sm">
          <Navigation className="size-4 text-blue-600" />
          <AlertDescription className="text-xs text-blue-700">
            <strong>GPS detected:</strong> Location tracking is available. For
            the most accurate results, consider using a mobile device.
          </AlertDescription>
        </Alert>
      )}

      {/* Error message */}
      {error && (
        <Alert className="text-sm" variant="destructive">
          {getErrorIcon()}
          <AlertDescription className="text-xs">{error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
