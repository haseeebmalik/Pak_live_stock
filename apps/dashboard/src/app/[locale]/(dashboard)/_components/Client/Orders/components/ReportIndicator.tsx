"use client"

import { AlertTriangle, Check, Minus } from "lucide-react"

import type { $Enums } from "@package/db"

type ReportIndicatorProps = {
  status?: $Enums.ReportStatus
  count?: number
  variant?: "auto" | "icon" | "badge"
  onClick?: () => void
  className?: string
  hoverText?: string
}

function getReportUIState(status?: $Enums.ReportStatus, count?: number) {
  if (!status) return { variant: "hidden" as const }
  const common = { count: count && count > 1 ? count : undefined }
  switch (status) {
    case "OPEN":
      return {
        variant: "icon" as const,
        tone: "destructive" as const,
        icon: "alert" as const,
        label: "Reported — Open",
        ...common,
      }
    case "UNDER_REVIEW":
      return {
        variant: "icon" as const,
        tone: "warning" as const,
        icon: "alert" as const,
        label: "Reported — Under review",
        ...common,
      }
    case "RESOLVED":
      return {
        variant: "badge" as const,
        tone: "success" as const,
        icon: "check" as const,
        label: "Report resolved",
        ...common,
      }
    case "REJECTED":
      return {
        variant: "badge" as const,
        tone: "muted" as const,
        icon: "minus" as const,
        label: "Report closed",
        ...common,
      }
    default:
      return { variant: "hidden" as const }
  }
}

export function ReportIndicator({
  status,
  count,
  variant = "auto",
  onClick,
  className = "",
  hoverText,
}: ReportIndicatorProps): JSX.Element | null {
  const ui = getReportUIState(status, count)
  if (ui.variant === "hidden") return null

  const resolvedVariant = variant === "auto" ? ui.variant : variant
  const label = hoverText || ui.label
  const bubble = ui.count

  if (resolvedVariant === "icon") {
    return (
      <button
        aria-label={label}
        className={`relative inline-flex cursor-pointer items-center ${className}`}
        disabled={!onClick}
        title={label}
        type="button"
        onClick={onClick}
      >
        <AlertTriangle
          className={
            ui.tone === "destructive" ? "text-red-600" : "text-amber-600"
          }
        />
        {bubble && (
          <span
            className={`absolute -right-2 -top-2 rounded-full px-1.5 text-[10px] text-white ${
              ui.tone === "destructive" ? "bg-red-600" : "bg-amber-600"
            }`}
          >
            {bubble}
          </span>
        )}
      </button>
    )
  }

  // badge variant
  const badgeClass =
    ui.tone === "success"
      ? "text-green-700 bg-green-50 border-green-200"
      : "text-gray-600 bg-gray-50 border-gray-200"

  return (
    <span
      aria-label={label}
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs ${badgeClass} ${className}`}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      title={label}
      onClick={onClick}
      onKeyDown={(e) =>
        onClick && (e.key === "Enter" || e.key === " ") && onClick()
      }
    >
      {ui.icon === "check" ? (
        <Check className="size-4" />
      ) : (
        <Minus className="size-4" />
      )}
      {label}
      {bubble ? <span className="ml-1">({bubble})</span> : null}
    </span>
  )
}
