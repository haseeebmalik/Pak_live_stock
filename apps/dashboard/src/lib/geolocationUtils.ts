/**
 * Geolocation utilities for detecting device capabilities and handling location services
 */

// Network Information API types (not fully supported in all browsers)
interface NetworkInformation {
  type?:
    | "bluetooth"
    | "cellular"
    | "ethernet"
    | "none"
    | "wifi"
    | "wimax"
    | "other"
    | "unknown"
  effectiveType?: "2g" | "3g" | "4g" | "slow-2g"
}

export interface GeolocationError {
  type:
    | "not-supported"
    | "permission-denied"
    | "position-unavailable"
    | "timeout"
    | "mobile-required"
    | "gps-unavailable"
    | "low-accuracy"
  message: string
}

export interface GeolocationResult {
  success: boolean
  data?: {
    latitude: number
    longitude: number
    accuracy?: number
  }
  error?: GeolocationError
}

export interface DeviceCapabilities {
  hasGeolocation: boolean
  isMobile: boolean
  hasGPS: boolean
  hasHighAccuracy: boolean
  recommendedDevice: "mobile" | "desktop" | "unknown"
}

/**
 * Comprehensive device capability detection
 */
export function getDeviceCapabilities(): DeviceCapabilities {
  if (typeof window === "undefined") {
    return {
      hasGeolocation: false,
      isMobile: false,
      hasGPS: false,
      hasHighAccuracy: false,
      recommendedDevice: "unknown",
    }
  }

  const hasGeolocation = "geolocation" in navigator
  const isMobile = isMobileDevice()

  return {
    hasGeolocation,
    isMobile,
    hasGPS: hasGeolocation, // We'll test this more thoroughly
    hasHighAccuracy: hasGeolocation,
    recommendedDevice: isMobile ? "mobile" : "desktop",
  }
}

/**
 * Check if the device is mobile using multiple detection methods
 * Note: This is for UI guidance only, not for GPS capability determination
 */
export function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false

  // Method 1: User Agent detection (most reliable)
  const userAgent = navigator.userAgent.toLowerCase()
  const mobileKeywords = [
    "android",
    "iphone",
    "ipad",
    "ipod",
    "blackberry",
    "windows phone",
    "mobile",
    "opera mini",
    "iemobile",
  ]

  const isMobileUA = mobileKeywords.some((keyword) =>
    userAgent.includes(keyword)
  )

  // Method 2: Connection type (mobile networks) - more reliable than screen size
  const connection =
    (navigator as Navigator & { connection?: NetworkInformation }).connection ||
    (navigator as Navigator & { mozConnection?: NetworkInformation })
      .mozConnection ||
    (navigator as Navigator & { webkitConnection?: NetworkInformation })
      .webkitConnection
  const isMobileConnection =
    connection &&
    (connection.type === "cellular" ||
      connection.effectiveType === "2g" ||
      connection.effectiveType === "3g" ||
      connection.effectiveType === "4g")

  // Method 3: Device orientation API (only if not in responsive mode)
  const hasOrientation = "orientation" in window
  const isNotResponsiveMode =
    !window.matchMedia("(max-width: 768px)").matches ||
    window.screen.width > 768

  // Only use orientation if we're not in responsive mode
  const isMobileOrientation = hasOrientation && isNotResponsiveMode

  return isMobileUA || isMobileConnection || isMobileOrientation
}

/**
 * Check if geolocation is supported by the browser
 */
export function isGeolocationSupported(): boolean {
  return typeof navigator !== "undefined" && "geolocation" in navigator
}

/**
 * Test GPS functionality with a quick position request
 */
export async function testGPSFunctionality(): Promise<{
  hasGPS: boolean
  accuracy?: number
  error?: string
}> {
  if (!isGeolocationSupported()) {
    return { hasGPS: false, error: "Geolocation not supported" }
  }

  return new Promise((resolve) => {
    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 5000, // 5 seconds for testing
      maximumAge: 0, // Don't use cached position
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const accuracy = position.coords.accuracy
        const hasGPS = accuracy < 1000 // Consider GPS working if accuracy is better than 1km
        resolve({
          hasGPS,
          accuracy,
          error: hasGPS ? undefined : "GPS accuracy too low",
        })
      },
      (error) => {
        let errorMessage = "GPS not available"
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission denied"
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = "GPS signal not available"
            break
          case error.TIMEOUT:
            errorMessage = "GPS request timed out"
            break
        }
        resolve({ hasGPS: false, error: errorMessage })
      },
      options
    )
  })
}

/**
 * Get current location with GPS-first approach
 * Focuses on actual GPS functionality rather than device type
 */
export async function getCurrentLocation(): Promise<GeolocationResult> {
  // Check if we're in a browser environment
  if (typeof window === "undefined") {
    return {
      success: false,
      error: {
        type: "not-supported",
        message: "Geolocation is not available in this environment",
      },
    }
  }

  // Check if geolocation is supported
  if (!isGeolocationSupported()) {
    return {
      success: false,
      error: {
        type: "not-supported",
        message:
          "Your device does not support GPS navigation. Please use a device with GPS capabilities.",
      },
    }
  }

  // Test GPS functionality first - this is the main check
  const gpsTest = await testGPSFunctionality()

  if (!gpsTest.hasGPS) {
    return {
      success: false,
      error: {
        type: "gps-unavailable",
        message:
          gpsTest.error ||
          "GPS is not available on this device. Please use a mobile device for accurate location detection.",
      },
    }
  }

  // If GPS test passed but accuracy is low, continue with location request
  // Note: Low accuracy warnings are handled in the UI layer

  return new Promise((resolve) => {
    const options: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 15000, // 15 seconds for actual location request
      maximumAge: 300000, // 5 minutes
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const accuracy = position.coords.accuracy

        // Check if accuracy is acceptable
        if (accuracy > 1000) {
          // More than 1km accuracy
          resolve({
            success: false,
            error: {
              type: "low-accuracy",
              message: `Location accuracy is too low (${Math.round(accuracy)}m). Please try again or use a mobile device with better GPS signal.`,
            },
          })
          return
        }

        resolve({
          success: true,
          data: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
          },
        })
      },
      (error) => {
        let errorType: GeolocationError["type"]
        let message: string

        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorType = "permission-denied"
            message =
              "Location access denied. Please allow location permission in your browser settings and try again."
            break
          case error.POSITION_UNAVAILABLE:
            errorType = "position-unavailable"
            message =
              "Your location could not be determined. Please check if GPS is enabled on your device and try again."
            break
          case error.TIMEOUT:
            errorType = "timeout"
            message =
              "Location request timed out. Please try again in a moment."
            break
          default:
            errorType = "position-unavailable"
            message =
              "Unable to get your current location. Please ensure GPS is enabled and try again."
        }

        resolve({
          success: false,
          error: {
            type: errorType,
            message,
          },
        })
      },
      options
    )
  })
}

/**
 * Generate Google Maps URL from coordinates
 * Using the format that works properly on mobile Google Maps app with directions
 */
export function generateGoogleMapsUrl(
  latitude: number,
  longitude: number
): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`
}
