"use client"

type Props = {
  latitude: number
  longitude: number
}

export function FarmLocationConfirmedBanner({ latitude, longitude }: Props) {
  return (
    <div className="rounded-lg border-2 border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-full bg-green-100 p-2">
          <svg
            className="size-5 text-green-600"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              d="M4.5 12.75l6 6 9-13.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-base font-bold text-green-800">
            ✅ Perfect! Farm Location Confirmed
          </p>
          <p className="mb-3 text-sm text-green-700">
            Precise coordinates: {latitude.toFixed(6)}, {longitude.toFixed(6)}
          </p>
          <a
            className="inline-flex items-center gap-2 rounded-md bg-green-100 px-3 py-1.5 text-sm font-medium text-green-800 transition-colors hover:bg-green-200"
            href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            <svg
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Verify Farm Location
          </a>
        </div>
      </div>
    </div>
  )
}
