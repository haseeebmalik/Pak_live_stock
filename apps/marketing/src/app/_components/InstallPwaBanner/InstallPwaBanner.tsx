"use client"

import { Button } from "@package/ui/button"
import { Typography } from "@package/ui/typography"

import { usePwaInstallPrompt } from "../../_hooks/usePwaInstallPrompt"

export function InstallPwaBanner() {
  const { canInstall, install, isInstalled, isIos } = usePwaInstallPrompt()

  // For iOS we always show instructions (no beforeinstallprompt support)
  if (!isIos && (!canInstall || isInstalled)) return null

  return (
    <section className="relative mb-4 w-full overflow-hidden rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm shadow-sm backdrop-blur">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col">
          <Typography
            className="mb-1 font-semibold text-primary"
            variant="small"
          >
            Install VitoFarms App
          </Typography>
          {isIos ? (
            <Typography variant="muted">
              On iPhone or iPad in Safari: tap the{" "}
              <span className="font-semibold">Share</span> icon{" "}
              <span className="text-xs">(square with arrow)</span>, then tap{" "}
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
          <Button className="shrink-0" size="sm" onClick={install}>
            Install
          </Button>
        )}
      </div>
    </section>
  )
}
