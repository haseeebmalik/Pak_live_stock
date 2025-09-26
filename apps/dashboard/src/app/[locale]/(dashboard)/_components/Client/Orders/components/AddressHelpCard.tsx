"use client"

import { Button } from "@package/ui/button"

export function AddressHelpCard() {
  return (
    <div className="rounded-lg border bg-blue-50 p-4">
      <div className="mb-3 flex items-center gap-3">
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
            How to get Google Maps URL:
          </h4>
        </div>
        <Button
          aria-label="Open Google Maps in a new tab"
          className="bg-blue-600 hover:bg-blue-700"
          size="sm"
          type="button"
          variant="default"
          onClick={() => window.open("https://www.google.com/maps", "_blank")}
        >
          Open Maps
        </Button>
      </div>
      <ol className="ml-2 space-y-1 text-xs text-blue-800">
        <li>1. Click &quot;Open Maps&quot; above</li>
        <li>2. Search for your delivery location</li>
        <li>3. Copy the URL from your browser address bar</li>
        <li>4. Paste it in the field above</li>
      </ol>
    </div>
  )
}
