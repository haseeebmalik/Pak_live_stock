/* eslint-disable @typescript-eslint/no-unnecessary-condition */
/**
 * Device Fingerprinting Utility
 *
 * Generates a unique fingerprint for each device/browser combination.
 * This fingerprint is used to ensure transport verification codes can only
 * be used on the device where they were initially verified.
 */

/**
 * Generate a device fingerprint using multiple browser/device characteristics
 * This creates a unique identifier that is consistent for the same device/browser
 */
export async function generateDeviceFingerprint(): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("Device fingerprinting requires browser environment")
  }

  const components: string[] = []

  // 1. User Agent (browser and OS info)
  components.push(navigator.userAgent || "")

  // 2. Screen Resolution
  components.push(`${window.screen.width}x${window.screen.height}`)
  components.push(`${window.screen.availWidth}x${window.screen.availHeight}`)
  components.push(`${window.screen.colorDepth}`)

  // 3. Timezone
  components.push(Intl.DateTimeFormat().resolvedOptions().timeZone)

  // 4. Language
  components.push(navigator.language || "")
  components.push(navigator.languages.join(","))

  // 5. Platform
  components.push(navigator.platform || "")

  // 6. Hardware Concurrency (CPU cores)
  components.push(String(navigator.hardwareConcurrency || 0))

  // 7. Device Memory (if available)
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory
  if (deviceMemory) {
    components.push(String(deviceMemory))
  }

  // 8. Canvas Fingerprint (more unique, harder to spoof)
  try {
    const canvas = document.createElement("canvas")
    canvas.width = 200
    canvas.height = 50
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.textBaseline = "top"
      ctx.font = "14px 'Arial'"
      ctx.textBaseline = "alphabetic"
      ctx.fillStyle = "#f60"
      ctx.fillRect(125, 1, 62, 20)
      ctx.fillStyle = "#069"
      ctx.fillText("Device fingerprint", 2, 15)
      ctx.fillStyle = "rgba(102, 204, 0, 0.7)"
      ctx.fillText("Device fingerprint", 4, 17)
      const canvasFingerprint = canvas.toDataURL()
      components.push(canvasFingerprint)
    }
  } catch {
    // Canvas fingerprinting might fail in some browsers, continue without it
  }

  // 9. WebGL Fingerprint (if available)
  try {
    const gl = document.createElement("canvas").getContext("webgl")
    if (gl) {
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info")
      if (debugInfo) {
        const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
        const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        components.push(vendor || "")
        components.push(renderer || "")
      }
    }
  } catch {
    // WebGL might not be available, continue without it
  }

  // 10. Touch Support
  components.push(
    String("ontouchstart" in window || navigator.maxTouchPoints > 0)
  )

  // Combine all components and create hash
  const combined = components.join("|")

  // Use crypto.subtle for production-grade hashing
  return await hashString(combined)
}

/**
 * Production-grade hash function using Web Crypto API
 * Creates a SHA-256 hash for better security and uniqueness
 */
async function hashString(str: string): Promise<string> {
  // Use Web Crypto API for production-grade hashing
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    try {
      const encoder = new TextEncoder()
      const data = encoder.encode(str)
      const hashBuffer = await crypto.subtle.digest("SHA-256", data)
      const hashArray = Array.from(new Uint8Array(hashBuffer))
      // Convert to hex string (64 characters for SHA-256)
      return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")
    } catch {
      // Fallback to simple hash if crypto.subtle fails
      return fallbackHash(str)
    }
  }

  // Fallback for browsers without crypto.subtle support
  return fallbackHash(str)
}

/**
 * Fallback hash function for browsers without crypto.subtle support
 * Uses a combination of character codes and prime numbers for better distribution
 */
function fallbackHash(str: string): string {
  let hash = 0
  const prime = 31

  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = (hash * prime + char) & 0xffffffff
  }

  // Convert to hex and pad to ensure consistent length (8 chars for fallback)
  return Math.abs(hash).toString(16).padStart(8, "0")
}

/**
 * Get or generate device fingerprint and store it in localStorage
 * This ensures the same fingerprint is used across page reloads
 */
export async function getOrCreateDeviceFingerprint(): Promise<string> {
  if (typeof window === "undefined") {
    throw new Error("Device fingerprinting requires browser environment")
  }

  const STORAGE_KEY = "device_fingerprint"

  // Try to get existing fingerprint
  const existing = localStorage.getItem(STORAGE_KEY)
  if (existing && existing.length > 0) {
    return existing
  }

  // Generate new fingerprint
  const fingerprint = await generateDeviceFingerprint()

  // Store in localStorage for future use
  localStorage.setItem(STORAGE_KEY, fingerprint)

  return fingerprint
}
