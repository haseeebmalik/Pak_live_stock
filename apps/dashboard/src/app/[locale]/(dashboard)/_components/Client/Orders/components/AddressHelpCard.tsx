/* eslint-disable import/order, sort-imports */
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, AlertDescription } from "@package/ui/alert"
import { Button } from "@package/ui/button"
import { ChevronDown, ChevronUp, Navigation } from "lucide-react"

import {
  getDeviceCapabilities,
  testGPSFunctionality,
} from "@/lib/geolocationUtils"

export function AddressHelpCard() {
  const { t } = useTranslation("orderCreate")
  const [gpsAvailable, setGpsAvailable] = useState<boolean | null>(null)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    const capabilities = getDeviceCapabilities()

    // Test GPS functionality to determine if Open Maps button should be enabled
    if (capabilities.hasGeolocation) {
      void testGPSFunctionality().then((result) => {
        setGpsAvailable(result.hasGPS)
      })
    } else {
      setGpsAvailable(false)
    }
  }, [])

  return (
    <div className="rounded-lg border bg-blue-50 p-4">
      <button
        className="-m-2 mb-3 flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-blue-100/50"
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="rounded-full bg-blue-100 p-2">
          <svg
            className="size-5 text-blue-600"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-blue-900">
            {t("addressHelpCard.title")}
          </h4>
        </div>
        <div className="text-blue-600">
          {isExpanded ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </div>
      </button>

      {/* Collapsible help content */}
      {isExpanded && (
        <>
          {/* GPS guidance */}
          <div className="mb-3">
            <Alert className="border-blue-200 bg-blue-50 text-sm">
              <Navigation className="size-4 text-blue-600" />
              <AlertDescription className="text-xs text-blue-700">
                {t("addressHelpCard.locationTracking")}
              </AlertDescription>
            </Alert>
          </div>

          <div className="space-y-3">
            <div className="rounded-md bg-white p-3">
              <h5 className="mb-2 text-xs font-semibold text-blue-900">
                {t("addressHelpCard.option1Title")}
              </h5>
              <p className="text-xs text-blue-800">
                {t("addressHelpCard.option1Description")}
              </p>
            </div>

            <div className="rounded-md bg-white p-3">
              <h5 className="mb-2 text-xs font-semibold text-blue-900">
                {t("addressHelpCard.option2Title")}
              </h5>
              <p className="text-xs text-blue-800">
                {t("addressHelpCard.option2Description")}
              </p>
            </div>

            <div className="rounded-md bg-white p-3">
              <div className="mb-2 flex items-center justify-between">
                <h5 className="text-xs font-semibold text-blue-900">
                  {t("addressHelpCard.option3Title")}
                </h5>
                <Button
                  aria-label={t("addressHelpCard.openMapsAriaLabel")}
                  className="bg-blue-600 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                  disabled={gpsAvailable === false}
                  size="sm"
                  type="button"
                  variant="default"
                  onClick={() =>
                    window.open("https://www.google.com/maps", "_blank")
                  }
                >
                  {t("addressHelpCard.openMaps")}
                </Button>
              </div>
              {gpsAvailable === false ? (
                <div className="mb-2">
                  <Alert className="border-amber-200 bg-amber-50 text-sm">
                    <Navigation className="size-4 text-amber-600" />
                    <AlertDescription className="text-xs text-amber-700">
                      {t("addressHelpCard.gpsNotAvailable")}
                    </AlertDescription>
                  </Alert>
                </div>
              ) : (
                <ol className="ml-2 space-y-1 text-xs text-blue-800">
                  <li>{t("addressHelpCard.step1")}</li>
                  <li>{t("addressHelpCard.step2")}</li>
                  <li>{t("addressHelpCard.step3")}</li>
                  <li>{t("addressHelpCard.step4")}</li>
                </ol>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
