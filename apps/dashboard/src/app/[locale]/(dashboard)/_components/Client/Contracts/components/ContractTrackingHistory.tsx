"use client"

import type { ComponentType } from "react"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { CheckCircle, Clock } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDate,
  formatTime,
  getContractStatusConfig,
  getContractStatusText,
} from "@/lib/buyerStatusAndDateUtils"

type ContractStatus = $Enums.ContractStatus

type ContractTimeline = {
  createdAt: string
  confirmedAt?: string
  activatedAt?: string
  endedAt?: string
  expiredAt?: string
  cancelledAt?: string
  terminatedAt?: string
}

type ContractTrackingInfo = {
  contractId: string
  status: ContractStatus
  timeline: ContractTimeline
  endDate?: string
  extensionEndDate?: string // Current effective end date if extended
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "ADMIN" | "SYSTEM"
  terminationReason?: string
  cancelledAtStage?: ContractStatus
}

type ContractTrackingHistoryProps = {
  tracking: ContractTrackingInfo
}

export function ContractTrackingHistory({
  tracking,
}: ContractTrackingHistoryProps) {
  const currentStatus = tracking.status
  // If end date (or extension) has passed, consider ENDED for marking the timeline
  const effectiveEnded = (() => {
    // Choose later of extensionEndDate and endDate
    const finalEndIso = (() => {
      const a = tracking.extensionEndDate
      const b = tracking.endDate
      if (a && b) {
        return new Date(a).getTime() >= new Date(b).getTime() ? a : b
      }
      return a || b
    })()
    if (!finalEndIso) return false
    try {
      return Date.now() >= new Date(finalEndIso).getTime()
    } catch {
      return false
    }
  })()

  const formatDateOnly = (iso?: string) => {
    if (!iso) return null
    return formatDate(iso)
  }

  // Align with order: created → pending → confirmed → active → ended
  // Always render stage timeline; terminal states will also show a details section

  const stages: Array<{
    key: "CREATED" | "PENDING" | "CONFIRMED" | "ACTIVE" | "ENDED"
    label: string
    time?: string
    icon: ComponentType<{ className?: string }>
  }> = [
    {
      key: "CREATED",
      label: "Created",
      time: tracking.timeline.createdAt,
      icon: Clock,
    },
    {
      key: "PENDING",
      label: "Pending",
      time: tracking.timeline.createdAt,
      icon: Clock,
    },
    {
      key: "CONFIRMED",
      label: "Confirmed",
      time: tracking.timeline.confirmedAt,
      icon: CheckCircle,
    },
    {
      key: "ACTIVE",
      label: "Active",
      time: tracking.timeline.activatedAt,
      icon: CheckCircle,
    },
    {
      key: "ENDED",
      label: "Ended",
      time:
        tracking.timeline.endedAt ||
        (effectiveEnded
          ? (() => {
              const a = tracking.extensionEndDate
              const b = tracking.endDate
              if (a && b) {
                return new Date(a).getTime() >= new Date(b).getTime() ? a : b
              }
              return a || b
            })()
          : undefined),
      icon: CheckCircle,
    },
  ]

  // If cancelled, still render ALL stages, but mark the exact cancelled stage
  const renderedStages = stages
  let cancelledStageKey:
    | "CREATED"
    | "PENDING"
    | "CONFIRMED"
    | "ACTIVE"
    | "ENDED"
    | undefined
  if (currentStatus === "CONTRACT_CANCELLED") {
    const map: Record<ContractStatus, typeof cancelledStageKey> = {
      CONTRACT_PENDING: "PENDING",
      CONTRACT_CONFIRMED: "CONFIRMED",
      CONTRACT_ACTIVE: "ACTIVE",
      CONTRACT_EXPIRED: "ENDED",
      CONTRACT_CANCELLED: undefined,
      CONTRACT_TERMINATED: "ACTIVE",
      CONTRACT_PAUSED: "ACTIVE",
      CONTRACT_ENDED: "ENDED",
    }
    if (tracking.cancelledAtStage) {
      cancelledStageKey = map[tracking.cancelledAtStage]
    } else if (tracking.timeline.activatedAt) {
      cancelledStageKey = "ACTIVE"
    } else if (tracking.timeline.confirmedAt) {
      cancelledStageKey = "CONFIRMED"
    } else {
      cancelledStageKey = "PENDING"
    }
  }

  // If terminated, find the stage at which termination happened based on timestamps
  let terminatedStageKey:
    | "CREATED"
    | "PENDING"
    | "CONFIRMED"
    | "ACTIVE"
    | "ENDED"
    | undefined
  if (
    currentStatus === "CONTRACT_TERMINATED" &&
    tracking.timeline.terminatedAt
  ) {
    const terminatedAt = new Date(tracking.timeline.terminatedAt).getTime()
    // Pick the latest stage whose time is defined and <= terminatedAt
    const candidateStages = renderedStages
      .filter((s) => s.time)
      .map((s) => ({ key: s.key, t: new Date(s.time as string).getTime() }))
      .filter((s) => !Number.isNaN(s.t) && s.t <= terminatedAt)
      .sort((a, b) => a.t - b.t)
    terminatedStageKey = candidateStages.length
      ? candidateStages[candidateStages.length - 1].key
      : undefined
    // Fallbacks if parsing failed or data incomplete
    if (!terminatedStageKey) {
      if (tracking.timeline.activatedAt) {
        terminatedStageKey = "ACTIVE"
      } else if (tracking.timeline.confirmedAt) {
        terminatedStageKey = "CONFIRMED"
      } else {
        terminatedStageKey = "PENDING"
      }
    }
  }

  const terminal = {
    CONTRACT_EXPIRED: tracking.timeline.expiredAt,
    CONTRACT_CANCELLED: tracking.timeline.cancelledAt,
    CONTRACT_TERMINATED: tracking.timeline.terminatedAt,
  } as const

  return (
    <Card className="border-l-4 border-l-blue-500 shadow-md transition-shadow duration-200 hover:shadow-lg">
      <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-cyan-50 py-4">
        <CardTitle className="flex items-center gap-3 text-xl font-bold tracking-tight text-blue-900">
          <div className="rounded-full bg-blue-100 p-2">
            <Clock className="size-6 text-blue-600" />
          </div>
          Contract Tracking History
        </CardTitle>
        <p className="ml-11 text-sm text-blue-700/80">
          Track contract status changes
        </p>
      </CardHeader>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <div className="mb-2">
              <Badge
                className={getContractStatusConfig(currentStatus).badgeClass}
              >
                {getContractStatusText(currentStatus)}
              </Badge>
            </div>
            {tracking.endDate && (
              <p className="mt-2 text-sm">
                <span className="font-medium">Contract End Date:</span>{" "}
                <span
                  className={
                    tracking.extensionEndDate
                      ? "font-medium text-green-600"
                      : ""
                  }
                >
                  {formatDateOnly(
                    tracking.extensionEndDate || tracking.endDate
                  )}
                  {tracking.extensionEndDate && (
                    <span className="ml-1 text-xs text-green-500">
                      (Extended)
                    </span>
                  )}
                </span>
              </p>
            )}
          </div>

          {renderedStages.map((stage) => {
            const isDone = Boolean(stage.time)
            const Icon = stage.icon
            const isCancelledStage =
              currentStatus === "CONTRACT_CANCELLED" &&
              cancelledStageKey === stage.key
            const isTerminatedStage =
              currentStatus === "CONTRACT_TERMINATED" &&
              terminatedStageKey === stage.key

            // Helper functions to avoid nested ternaries
            const getStageBackgroundColor = () => {
              if (isCancelledStage || isTerminatedStage) return "bg-red-100"
              if (isDone) return "bg-green-100"
              return "bg-gray-100"
            }

            const getStageTextColor = () => {
              if (isCancelledStage || isTerminatedStage) return "text-red-800"
              if (isDone) return "text-green-800"
              return "text-gray-600"
            }

            const getStageTitleColor = () => {
              if (isCancelledStage || isTerminatedStage) return "text-red-600"
              if (isDone) return "text-green-600"
              return ""
            }

            return (
              <div key={stage.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`rounded-full p-2 ${getStageBackgroundColor()}`}
                  >
                    <Icon className={`${getStageTextColor()} size-4`} />
                  </div>
                  <div className="mt-2 h-8 w-px bg-gray-300" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="mb-2 flex items-start justify-between">
                    <h4 className={`font-semibold ${getStageTitleColor()}`}>
                      {stage.label}
                      {isCancelledStage && " (Cancelled)"}
                      {isTerminatedStage && " (Terminated)"}
                    </h4>
                    <div className="text-right text-sm text-muted-foreground">
                      {isDone ? (
                        <>
                          <p>{formatDateOnly(stage.time)}</p>
                          <p>{formatTime(stage.time)}</p>
                        </>
                      ) : (
                        (() => {
                          const pending =
                            getContractStatusConfig("CONTRACT_PENDING")
                          return (
                            <Badge className={pending.badgeClass}>
                              Pending
                            </Badge>
                          )
                        })()
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {(currentStatus === "CONTRACT_EXPIRED" ||
            currentStatus === "CONTRACT_CANCELLED" ||
            currentStatus === "CONTRACT_TERMINATED") && (
            <div className="mt-2 rounded-lg border bg-gray-50 p-4">
              <h4 className="mb-2 font-semibold">
                {currentStatus === "CONTRACT_EXPIRED" && "Expiry Details"}
                {currentStatus === "CONTRACT_CANCELLED" &&
                  "Cancellation Details"}
                {currentStatus === "CONTRACT_TERMINATED" &&
                  "Termination Details"}
              </h4>
              <div className="space-y-2 text-sm">
                {terminal[currentStatus] && (
                  <p>
                    <span className="font-medium">On:</span>{" "}
                    {formatDateOnly(terminal[currentStatus])}{" "}
                    {formatTime(terminal[currentStatus])}
                  </p>
                )}
                {currentStatus === "CONTRACT_CANCELLED" && (
                  <>
                    {(() => {
                      let cancelledAtStageLabel = "CONTRACT_PENDING"
                      if (tracking.cancelledAtStage) {
                        cancelledAtStageLabel = tracking.cancelledAtStage
                      } else if (tracking.timeline.activatedAt) {
                        cancelledAtStageLabel = "CONTRACT_ACTIVE"
                      } else if (tracking.timeline.confirmedAt) {
                        cancelledAtStageLabel = "CONTRACT_CONFIRMED"
                      }
                      return (
                        <p>
                          <span className="font-medium">
                            Cancelled at stage:
                          </span>{" "}
                          {cancelledAtStageLabel.replace("_", " ")}
                        </p>
                      )
                    })()}
                    {tracking.cancelledBy && (
                      <p>
                        <span className="font-medium">Cancelled by:</span>{" "}
                        {tracking.cancelledBy}
                      </p>
                    )}
                    {tracking.cancellationReason && (
                      <p>
                        <span className="font-medium">Reason:</span>{" "}
                        {tracking.cancellationReason}
                      </p>
                    )}
                  </>
                )}
                {currentStatus === "CONTRACT_TERMINATED" &&
                  tracking.terminationReason && (
                    <p>
                      <span className="font-medium">Reason:</span>{" "}
                      {tracking.terminationReason}
                    </p>
                  )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
