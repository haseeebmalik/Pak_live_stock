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

    // If app is actually installed (standalone mode), mark as installed
    if (isStandalone) {
      setIsInstalled(true)
      // Ensure localStorage flag is set when actually installed
      localStorage.setItem("pwa-install-dismissed", "true")
      return
    }

    // For iOS, respect manual dismissal flag (since iOS doesn't have standalone detection)
    // iOS users can manually dismiss the banner, so we respect that choice
    if (isIosDevice && isDismissed) {
      setIsInstalled(true)
      return
    }

    // For non-iOS: If localStorage flag is set, respect it (app was installed)
    // The beforeinstallprompt event won't fire after installation, so we use localStorage
    // to track installation state when viewing in browser (not standalone mode)
    if (!isIosDevice && isDismissed) {
      setIsInstalled(true)
      return
    }

    // Listen for display mode changes (when user installs/uninstalls PWA)
    const mediaQuery = window.matchMedia("(display-mode: standalone)")
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        // App was installed - set installed state and localStorage flag
        setIsInstalled(true)
        localStorage.setItem("pwa-install-dismissed", "true")
      } else {
        // App was uninstalled - clear installed state and localStorage flag
        setIsInstalled(false)
        localStorage.removeItem("pwa-install-dismissed")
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
