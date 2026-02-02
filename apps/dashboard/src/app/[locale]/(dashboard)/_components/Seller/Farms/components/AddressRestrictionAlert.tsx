"use client"

type AddressRestriction = {
  isRestricted: boolean
  message: string | null
}

export function AddressRestrictionAlert({
  restriction,
  title,
}: {
  restriction: AddressRestriction
  /** Optional translated title (e.g. from editFarm) */
  title?: string
}): JSX.Element | null {
  if (!restriction.isRestricted) return null
  return (
    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4">
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <svg
            className="mt-0.5 size-5 text-red-600"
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
          <h4 className="text-sm font-semibold text-red-800">
            {title ?? "Address Change Restricted"}
          </h4>
          <p className="mt-1 text-sm text-red-700">{restriction.message}</p>
        </div>
      </div>
    </div>
  )
}
