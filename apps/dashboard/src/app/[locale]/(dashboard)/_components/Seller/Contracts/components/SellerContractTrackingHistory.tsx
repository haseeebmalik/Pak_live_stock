"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { CheckCircle, Clock, type LucideIcon } from "lucide-react"

// import type { $Enums } from "@package/db"

import {
  formatDateConsistent,
  formatTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"
import {
  getSellerContractStatusConfig,
  getSellerContractStatusText,
  type SellerContractStatus,
} from "@/lib/sellerStatusAndDateUtils/statusUtils"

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
  status: SellerContractStatus
  timeline: ContractTimeline
  endDate?: string
  extensionEndDate?: string
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "ADMIN" | "SYSTEM"
  terminationReason?: string
}

export function SellerContractTrackingHistory({
  tracking,
}: {
  tracking: ContractTrackingInfo
}) {
  // Consider ENDED if the later of extensionEndDate and endDate has passed
  const effectiveEnded = (() => {
    const finalEndIso = (() => {
      const a = tracking.extensionEndDate
      const b = tracking.endDate
      if (a && b) return new Date(a).getTime() >= new Date(b).getTime() ? a : b
      return a || b
    })()
    if (!finalEndIso) return false
    try {
      return Date.now() >= new Date(finalEndIso).getTime()
    } catch {
      return false
    }
  })()
  const stages: Array<{
    key: string
    label: string
    time?: string
    icon: LucideIcon
  }> = [
    {
      key: "CREATED",
      label: "Created",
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
              if (a && b)
                return new Date(a).getTime() >= new Date(b).getTime() ? a : b
              return a || b
            })()
          : undefined),
      icon: CheckCircle,
    },
  ]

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
                className={
                  getSellerContractStatusConfig(tracking.status).badgeClass
                }
              >
                {getSellerContractStatusText(tracking.status)}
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
                  {formatDateConsistent(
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

          {stages.map((stage) => {
            const Icon = stage.icon
            const isDone = Boolean(stage.time)
            return (
              <div key={stage.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`rounded-full p-2 ${isDone ? "bg-green-100" : "bg-gray-100"}`}
                  >
                    <Icon
                      className={`${isDone ? "text-green-800" : "text-gray-600"} size-4`}
                    />
                  </div>
                  <div className="mt-2 h-8 w-px bg-gray-300" />
                </div>
                <div className="flex-1 pb-4">
                  <div className="mb-2 flex items-start justify-between">
                    <h4
                      className={`font-semibold ${isDone ? "text-green-600" : ""}`}
                    >
                      {stage.label}
                    </h4>
                    <div className="text-right text-sm text-muted-foreground">
                      {isDone ? (
                        <>
                          <p>{formatDateConsistent(stage.time as string)}</p>
                          <p>{formatTimeConsistent(stage.time as string)}</p>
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

          {(tracking.status === "CANCELLED" ||
            tracking.status === "COMPLETED") && (
            <div className="mt-2 rounded-lg border bg-gray-50 p-4">
              <h4 className="mb-2 font-semibold">Details</h4>
              <div className="space-y-2 text-sm">
                {tracking.status === "CANCELLED" &&
                  tracking.cancellationReason && (
                    <p>
                      <span className="font-medium">Reason:</span>{" "}
                      {tracking.cancellationReason}
                    </p>
                  )}
                {tracking.terminationReason && (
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
