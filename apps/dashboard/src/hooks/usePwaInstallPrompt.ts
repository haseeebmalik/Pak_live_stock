/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unnecessary-condition */
"use client"

import * as React from "react"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
}

// Global storage for the deferred prompt (catches event before React loads)
declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent
  }
}

// Capture the event immediately when this module loads (before React components mount)
if (typeof window !== "undefined") {
  // Set up global listener immediately
  const capturePrompt = (e: Event) => {
    e.preventDefault()
    window.__deferredPwaPrompt = e as BeforeInstallPromptEvent
    // If beforeinstallprompt fires, it means the app is NOT installed
    // Clear localStorage flag if it exists, since app is not installed
    if (localStorage.getItem("pwa-install-dismissed") === "true") {
      localStorage.removeItem("pwa-install-dismissed")
    }
  }

  // Add listener immediately when module loads
  window.addEventListener("beforeinstallprompt", capturePrompt)
}

interface UsePwaInstallPromptResult {
  canInstall: boolean
  isInstalled: boolean
  isSupported: boolean
  isIos: boolean
  install: () => Promise<void>
}

export function usePwaInstallPrompt(): UsePwaInstallPromptResult {
  const [deferredPrompt, setDeferredPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null)
  const [isInstalled, setIsInstalled] = React.useState(false)
  const [isSupported, setIsSupported] = React.useState(false)
  const [isPrompting, setIsPrompting] = React.useState(false)
  const [isIos, setIsIos] = React.useState(false)

  React.useEffect(() => {
    if (typeof window === "undefined") return

    // Basic support check (Chromium-based browsers)
    const supported = "onbeforeinstallprompt" in window
    setIsSupported(supported)

    // iOS Safari doesn't support beforeinstallprompt, but supports Add to Home Screen
    const userAgent = window.navigator.userAgent || ""
    const isIosDevice =
      /iphone|ipad|ipod/i.test(userAgent) &&
      // exclude MacOS Safari running as "iPad" in some cases
      !window.navigator.userAgent.includes("Macintosh")
    setIsIos(isIosDevice)

    // Check if app is already installed or running in standalone mode
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true

    // Check localStorage for manual dismissal (iOS users who added to home screen)
    // Also used for non-iOS to track installation state
    const isDismissed = localStorage.getItem("pwa-install-dismissed") === "true"

    // PRIORITY: Always check standalone mode first - this is the most reliable indicator
    // If app is actually installed (standalone mode), mark as installed
    if (isStandalone) {
      setIsInstalled(true)
      // Ensure localStorage flag is set when actually installed
      localStorage.setItem("pwa-install-dismissed", "true")
      return
    }

    // PRIORITY 2: Check if beforeinstallprompt event was captured (indicates app is NOT installed)
    // If window.__deferredPwaPrompt exists, it means beforeinstallprompt fired,
    // which means the app is definitely NOT installed
    if (window.__deferredPwaPrompt) {
      // App is not installed - beforeinstallprompt fired
      setIsInstalled(false)
      // Ensure localStorage flag is cleared
      if (isDismissed) {
        localStorage.removeItem("pwa-install-dismissed")
      }
      // Don't return - continue to set up listeners
    } else {
      // No beforeinstallprompt event captured yet
      // For iOS: respect the dismissal flag since iOS doesn't have reliable standalone detection
      if (isIosDevice && isDismissed) {
        setIsInstalled(true)
        return
      }

      // For non-iOS: If localStorage flag exists and no beforeinstallprompt event,
      // it means app was previously installed and is likely still installed
      // (beforeinstallprompt won't fire if app is installed)
      // Also check: if browser supports PWA but beforeinstallprompt didn't fire,
      // it's a strong indicator that the app is installed
      if (!isIosDevice && supported) {
        if (isDismissed) {
          // localStorage flag exists - app was previously installed
          // Assume it's still installed (beforeinstallprompt will fire if uninstalled)
          setIsInstalled(true)
          return
        }
        // No localStorage flag, but browser supports PWA
        // Wait a bit to see if beforeinstallprompt fires
        // If it doesn't fire after a short delay, it might mean app is installed
        // But for now, assume not installed and let the event confirm
      }

      // If no localStorage flag and no beforeinstallprompt event, app is not installed
      setIsInstalled(false)
    }

    // Listen for display mode changes (when user installs/uninstalls PWA)
    const mediaQuery = window.matchMedia("(display-mode: standalone)")
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        // App was installed - set installed state and localStorage flag
        setIsInstalled(true)
        localStorage.setItem("pwa-install-dismissed", "true")
        // Clear any deferred prompt since app is now installed
        setDeferredPrompt(null)
        if (window.__deferredPwaPrompt) {
          delete window.__deferredPwaPrompt
        }
      } else {
        // App was uninstalled - clear installed state and localStorage flag
        setIsInstalled(false)
        localStorage.removeItem("pwa-install-dismissed")
        // Clear any existing deferred prompt state
        setDeferredPrompt(null)
        // The beforeinstallprompt event should fire again after uninstall
        // so we'll wait for it to be captured
      }
    }

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleDisplayModeChange)
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleDisplayModeChange)
    }

    // Check if we already captured the event globally
    if (window.__deferredPwaPrompt) {
      setDeferredPrompt(window.__deferredPwaPrompt)
      // Don't delete it yet, in case component remounts
    }

    // Set up listeners for future events
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      // If beforeinstallprompt fires, it means the app is NOT installed
      // So clear the installed state to ensure banner can show
      setIsInstalled(false)
      // Also clear localStorage flag if it exists, since app is not installed
      if (localStorage.getItem("pwa-install-dismissed") === "true") {
        localStorage.removeItem("pwa-install-dismissed")
      }
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
      // Mark as dismissed in localStorage
      localStorage.setItem("pwa-install-dismissed", "true")
      // Clear global prompt when installed
      if (window.__deferredPwaPrompt) {
        delete window.__deferredPwaPrompt
      }
    }

    // Add listeners for future events
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      )
      window.removeEventListener("appinstalled", handleAppInstalled)

      // Clean up media query listener
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleDisplayModeChange)
      } else {
        // Fallback for older browsers
        mediaQuery.removeListener(handleDisplayModeChange)
      }
    }
  }, [])

  const install = React.useCallback(async () => {
    if (!deferredPrompt || isPrompting) return

    try {
      setIsPrompting(true)
      await deferredPrompt.prompt()
      await deferredPrompt.userChoice
      // After the prompt is used once, browsers usually discard the event
      setDeferredPrompt(null)
    } finally {
      setIsPrompting(false)
    }
  }, [deferredPrompt, isPrompting])

  const canInstall =
    Boolean(deferredPrompt) && !isInstalled && isSupported && !isPrompting

  return {
    canInstall,
    isInstalled,
    isSupported,
    isIos,
    install,
  }
}
