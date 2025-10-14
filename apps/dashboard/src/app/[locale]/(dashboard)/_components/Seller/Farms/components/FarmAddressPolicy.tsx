"use client"

export function FarmAddressPolicy(): JSX.Element {
  return (
    <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <svg
            className="mt-0.5 size-5 text-amber-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              clipRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              fillRule="evenodd"
            />
          </svg>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-amber-800">
            Address Change Policy
          </h4>
          <p className="mt-1 text-sm text-amber-700">
            <strong>Important:</strong> Farm address (including location,
            province, district, tehsil) cannot be changed within 30 days after
            the last update. Please ensure your address is accurate before
            creating the farm.
          </p>
        </div>
      </div>
    </div>
  )
}
