/* eslint-disable import/order, react/jsx-sort-props, @typescript-eslint/no-explicit-any */
"use client"

import { useEffect, useState } from "react"
import { Button } from "@package/ui/button"
import { Typography } from "@package/ui/typography"

import { usePwaInstallPrompt } from "@/hooks/usePwaInstallPrompt"

function IosShareIcon() {
  return (
    <span className="border-current/60 mr-1 inline-flex items-center justify-center rounded-md border px-1.5 py-0.5 align-middle text-[11px] leading-none">
      <svg
        aria-hidden="true"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        viewBox="0 0 24 24"
      >
        <path d="M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M8.5 6.5 12 3l3.5 3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          height="12"
          rx="2"
          ry="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          width="14"
          x="5"
          y="9"
        />
      </svg>
    </span>
  )
}

export function InstallPwaBanner() {
  const [isClient, setIsClient] = useState(false)
  const { canInstall, install, isInstalled, isIos, isSupported } =
    usePwaInstallPrompt()
  const [hasServiceWorker, setHasServiceWorker] = useState(false)

  // Only render on client to prevent hydration mismatch
  useEffect(() => {
    setIsClient(true)
    setHasServiceWorker(
      typeof window !== "undefined" && "serviceWorker" in navigator
    )
  }, [])

  // Return nothing on server-side render
  if (!isClient) {
    return null
  }

  // Show banner if:
  // - iOS device: show if not installed (isInstalled is false)
  // - Non-iOS: show if has PWA support and not installed
  // Don't show if app is installed (isInstalled is true)
  const hasPwaSupport = isSupported || hasServiceWorker

  // Check if app is installed using the same logic that determines if install button is disabled
  // The install button is disabled when canInstall is false
  // canInstall = Boolean(deferredPrompt) && !isInstalled && isSupported && !isPrompting
  // So if canInstall is false, it could be because:
  // 1. deferredPrompt is null (no beforeinstallprompt event) - happens when app is installed
  // 2. isInstalled is true
  // 3. isSupported is false
  // 4. isPrompting is true
  //
  // If canInstall is false AND isSupported is true AND we're not in standalone mode,
  // it likely means the app is installed (because beforeinstallprompt won't fire if app is installed)
  const isStandalone =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true)

  // App is installed if:
  // 1. isInstalled is true (from hook - handles standalone mode, appinstalled event, etc.)
  // 2. OR (for non-iOS): canInstall is false, browser supports PWA (isSupported), and not in standalone mode
  //    This means beforeinstallprompt didn't fire, which indicates app is installed
  //    The same logic that makes the install button disabled should hide the banner
  //    We also check hasPwaSupport to ensure we have service worker support
  //
  // Note: canInstall can be false initially before the event fires, but if it stays false
  // after page load and browser supports PWA, it means the app is installed
  // (beforeinstallprompt won't fire if app is installed)
  const isAppInstalled =
    isInstalled ||
    (!isIos && !canInstall && isSupported && hasPwaSupport && !isStandalone)

  // Show banner only if app is not installed
  const shouldShow = !isAppInstalled && (isIos || hasPwaSupport)

  if (!shouldShow) return null

  return (
    <section className="relative mb-4 w-full overflow-hidden rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm shadow-sm backdrop-blur">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <Typography
            className="mb-2 font-semibold text-primary"
            variant="small"
          >
            Install VitoFarms App
          </Typography>
          {isIos ? (
            <Typography variant="muted">
              On iPhone or iPad in Safari: tap the{" "}
              <span className="inline-flex items-center font-semibold">
                <IosShareIcon />
              </span>{" "}
              icon, then tap{" "}
              <span className="font-semibold">
                &quot;Add to Home Screen&quot;
              </span>
              .
            </Typography>
          ) : (
            <Typography variant="muted">
              Add VitoFarms to your home screen for a faster, app-like
              experience.
            </Typography>
          )}
        </div>
        {!isIos && (
          <Button
            className="shrink-0"
            size="sm"
            onClick={canInstall ? install : undefined}
            disabled={!canInstall}
            title={
              canInstall
                ? "Click to install the app"
                : "Install option will be available shortly"
            }
          >
            {canInstall ? "Install" : "Install"}
          </Button>
        )}
        {isIos && (
          <Button
            className="shrink-0"
            size="sm"
            variant="outline"
            onClick={() => {
              // Mark as dismissed for iOS users
              localStorage.setItem("pwa-install-dismissed", "true")
              window.location.reload()
            }}
          >
            Done
          </Button>
        )}
      </div>
    </section>
  )
}
