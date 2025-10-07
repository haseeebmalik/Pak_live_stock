"use client"

import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { CheckCircle, Clock, type LucideIcon } from "lucide-react"

import type { $Enums } from "@package/db"

import {
  formatDateConsistent,
  formatTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"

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
  extensionEndDate?: string
  cancellationReason?: string
  cancelledBy?: "BUYER" | "SELLER" | "ADMIN" | "SYSTEM"
  terminationReason?: string
  // When status is CONTRACT_PENDING on seller side, allow overriding the badge text
  pendingLabel?: string
}

const statusBadge = (status: ContractStatus) => {
  const map: Record<ContractStatus, string> = {
    CONTRACT_PENDING: "bg-gray-100 text-gray-800",
    CONTRACT_CONFIRMED: "bg-blue-100 text-blue-800",
    CONTRACT_ACTIVE: "bg-green-100 text-green-800",
    CONTRACT_EXPIRED: "bg-gray-200 text-gray-800",
    CONTRACT_CANCELLED: "bg-red-100 text-red-800",
    CONTRACT_TERMINATED: "bg-red-100 text-red-800",
    CONTRACT_PAUSED: "bg-yellow-100 text-yellow-800",
    CONTRACT_ENDED: "bg-gray-100 text-gray-800",
  }
  return map[status]
}

export function SellerContractTrackingHistory({
  tracking,
}: {
  tracking: ContractTrackingInfo
}) {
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
      time: tracking.timeline.endedAt,
      icon: CheckCircle,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contract Tracking (Seller)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="rounded-lg bg-gray-50 p-4 text-center">
            <div className="mb-2">
              <Badge className={statusBadge(tracking.status)}>
                {tracking.status === "CONTRACT_PENDING"
                  ? tracking.pendingLabel || "Pending"
                  : (
                      {
                        CONTRACT_CONFIRMED: "Confirmed",
                        CONTRACT_ACTIVE: "Active",
                        CONTRACT_EXPIRED: "Expired",
                        CONTRACT_CANCELLED: "Cancelled",
                        CONTRACT_TERMINATED: "Terminated",
                        CONTRACT_PAUSED: "Paused",
                        CONTRACT_ENDED: "Ended",
                      } as const
                    )[tracking.status]}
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
                    className={`rounded-full p-2 ${isDone ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <Icon
                      className={`${isDone ? "text-white" : "text-gray-600"} size-4`}
                    />
                  </div>
                  <div className="mt-2 h-8 w-px bg-gray-300" />
                </div>
                <div className="flex-1 pb-6">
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

          {(tracking.status === "CONTRACT_EXPIRED" ||
            tracking.status === "CONTRACT_CANCELLED" ||
            tracking.status === "CONTRACT_TERMINATED") && (
            <div className="mt-2 rounded-lg border bg-gray-50 p-4">
              <h4 className="mb-2 font-semibold">Details</h4>
              <div className="space-y-2 text-sm">
                {tracking.status !== "CONTRACT_EXPIRED" &&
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
