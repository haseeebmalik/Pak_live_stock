/* eslint-disable import/order, react/jsx-sort-props, @typescript-eslint/no-explicit-any */
"use client"

// Imports commented out since component is disabled
// Uncomment when re-enabling PWA installation
// import { useEffect, useState } from "react"
// import { Button } from "@package/ui/button"
// import { Typography } from "@package/ui/typography"
// import { usePwaInstallPrompt } from "@/hooks/usePwaInstallPrompt"

// function IosShareIcon() {
//   return (
//     <span className="border-current/60 mr-1 inline-flex items-center justify-center rounded-md border px-1.5 py-0.5 align-middle text-[11px] leading-none">
//       <svg
//         aria-hidden="true"
//         className="size-4"
//         fill="none"
//         stroke="currentColor"
//         strokeWidth="1.6"
//         viewBox="0 0 24 24"
//       >
//         <path d="M12 3v12" strokeLinecap="round" strokeLinejoin="round" />
//         <path
//           d="M8.5 6.5 12 3l3.5 3.5"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//         <rect
//           height="12"
//           rx="2"
//           ry="2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//           width="14"
//           x="5"
//           y="9"
//         />
//       </svg>
//     </span>
//   )
// }

/**
 * PWA Install Banner Component
 *
 * DISABLED: PWA installation is currently disabled due to push notification issues
 * when PWA is installed on the buyer side. Push notifications work correctly in browser mode.
 *
 * To re-enable PWA installation:
 * 1. Remove the early return null statement below
 * 2. Uncomment the implementation code
 */
export function InstallPwaBanner() {
  // PWA installation disabled - prevents push notification issues on buyer side
  return null

  /* 
  // Uncomment the code below to re-enable PWA installation
  
  const [isClient, setIsClient] = useState(false)
  const { canInstall, install, isInstalled, isIos, isSupported } =
    usePwaInstallPrompt()
  const [hasServiceWorker, setHasServiceWorker] = useState(false)

  useEffect(() => {
    setIsClient(true)
    setHasServiceWorker(
      typeof window !== "undefined" && "serviceWorker" in navigator
    )
  }, [])

  if (!isClient) {
    return null
  }

  const hasPwaSupport = isSupported || hasServiceWorker
  const isStandalone =
    typeof window !== "undefined" &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true)

  const isAppInstalled =
    isInstalled ||
    (!isIos && !canInstall && isSupported && hasPwaSupport && !isStandalone)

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
  */
}
