"use client"

import type { ComponentType } from "react"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { AlertTriangle, CheckCircle, Clock, ShieldAlert } from "lucide-react"

import type { $Enums } from "@package/db"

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

  const formatDate = (iso?: string) => {
    if (!iso) return null
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(iso))
    } catch {
      return iso
    }
  }

  const formatTime = (iso?: string) => {
    if (!iso) return null
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(iso))
    } catch {
      return ""
    }
  }

  const getStatusInfo = (status: ContractStatus) => {
    const statusMap: Record<
      ContractStatus,
      {
        color: string
        icon: ComponentType<{ className?: string }>
        description: string
      }
    > = {
      CONTRACT_PENDING: {
        color: "bg-gray-100 text-gray-800",
        icon: Clock,
        description: "Contract submitted, awaiting confirmation",
      },
      CONTRACT_CONFIRMED: {
        color: "bg-blue-100 text-blue-800",
        icon: CheckCircle,
        description: "Contract confirmed, pending activation",
      },
      CONTRACT_ACTIVE: {
        color: "bg-green-100 text-green-800",
        icon: CheckCircle,
        description: "Contract active",
      },
      CONTRACT_EXPIRED: {
        color: "bg-orange-100 text-orange-800",
        icon: Clock,
        description: "Contract expired",
      },
      CONTRACT_CANCELLED: {
        color: "bg-red-100 text-red-800",
        icon: AlertTriangle,
        description: "Contract cancelled",
      },
      CONTRACT_TERMINATED: {
        color: "bg-red-100 text-red-800",
        icon: ShieldAlert,
        description: "Contract terminated",
      },
      CONTRACT_PAUSED: {
        color: "bg-yellow-100 text-yellow-800",
        icon: Clock,
        description: "Contract paused",
      },
      CONTRACT_ENDED: {
        color: "bg-gray-100 text-gray-800",
        icon: CheckCircle,
        description: "Contract ended",
      },
    }
    return statusMap[status]
  }

  const currentStatusInfo = getStatusInfo(currentStatus)
  const StatusIcon = currentStatusInfo.icon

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
      label: "Contract Created",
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
      time: tracking.timeline.endedAt,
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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <StatusIcon className="mr-2 size-5" />
          Contract Tracking History
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track status changes over time
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <Badge
              className={`${currentStatusInfo.color} mb-2 px-4 py-2 text-base`}
            >
              {currentStatus.replace("_", " ")}
            </Badge>
            <p className="text-sm text-muted-foreground">
              {currentStatusInfo.description}
            </p>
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
                  {formatDate(tracking.extensionEndDate || tracking.endDate)}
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
              if (isCancelledStage || isTerminatedStage) return "bg-red-500"
              if (isDone) return "bg-green-500"
              return "bg-gray-300"
            }

            const getStageTextColor = () => {
              if (isCancelledStage || isTerminatedStage || isDone)
                return "text-white"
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
                <div className="flex-1 pb-6">
                  <div className="mb-2 flex items-start justify-between">
                    <h4 className={`font-semibold ${getStageTitleColor()}`}>
                      {stage.label}
                      {isCancelledStage && " (Cancelled)"}
                      {isTerminatedStage && " (Terminated)"}
                    </h4>
                    <div className="text-right text-sm text-muted-foreground">
                      {isDone ? (
                        <>
                          <p>{formatDate(stage.time)}</p>
                          <p>{formatTime(stage.time)}</p>
                        </>
                      ) : (
                        <Badge className="bg-gray-100 text-gray-800">
                          Pending
                        </Badge>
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
                    {formatDate(terminal[currentStatus])}{" "}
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
