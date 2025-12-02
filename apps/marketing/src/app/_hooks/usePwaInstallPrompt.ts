/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import * as React from "react"

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>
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
    setIsSupported("onbeforeinstallprompt" in window)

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

    if (isStandalone) {
      setIsInstalled(true)
      return
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
    window.addEventListener("appinstalled", handleAppInstalled)

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      )
      window.removeEventListener("appinstalled", handleAppInstalled)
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
