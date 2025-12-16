/* eslint-disable import/order, react/jsx-sort-props */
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
  // For non-iOS: Also don't show if canInstall is false and we have PWA support
  // (indicates app is installed because beforeinstallprompt event won't fire after installation)
  const hasPwaSupport = isSupported || hasServiceWorker

  // For iOS: just check isInstalled (handled by hook via standalone detection or localStorage)
  // For non-iOS: check isInstalled OR if canInstall is false (which means app is installed)
  const isAppInstalled = isIos
    ? isInstalled
    : isInstalled || (!canInstall && hasPwaSupport && isSupported)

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
