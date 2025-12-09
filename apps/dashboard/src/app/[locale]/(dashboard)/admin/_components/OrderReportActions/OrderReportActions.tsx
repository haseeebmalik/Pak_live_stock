"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Spinner } from "@package/ui/spinner"
import { useToast } from "@package/ui/toast"
import { Typography } from "@package/ui/typography"
import { useRouter } from "next/navigation"

import type { RouterOutputs } from "@package/api"

import { api } from "@/lib/trpc/react"

type OrderReportActionsProps = {
  report: RouterOutputs["admin"]["orderReports"]["getById"]
}

export function OrderReportActions({ report }: OrderReportActionsProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    report.assignedToId ?? "none"
  )
  const [selectedStatus, setSelectedStatus] = useState<string>(report.status)

  // Sync local state with prop changes (e.g., after refresh)
  useEffect(() => {
    setSelectedStatus(report.status)
    setSelectedAgentId(report.assignedToId ?? "none")
  }, [report.status, report.assignedToId])

  // Get admin users for assignment
  const { data: usersData, isLoading: isLoadingUsers } =
    api.admin.users.list.useQuery(
      {
        page: 1,
        limit: 100, // Get all admins
      },
      {
        select: (data) => ({
          users: data.users.filter((user) => user.role === "ADMIN"),
        }),
      }
    )

  const assignMutation = api.admin.orderReports.assign.useMutation({
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Report assigned successfully",
      })
      router.refresh()
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign report",
        variant: "destructive",
      })
    },
  })

  const updateStatusMutation = api.admin.orderReports.updateStatus.useMutation({
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Report status updated successfully",
      })
      router.refresh()
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update status",
        variant: "destructive",
      })
      // Revert to original status on error
      setSelectedStatus(report.status)
    },
  })

  const handleAssign = () => {
    if (!selectedAgentId || selectedAgentId === "none") {
      toast({
        title: "Error",
        description: "Please select an agent",
        variant: "destructive",
      })
      return
    }
    assignMutation.mutate({
      reportId: report.id,
      assignedToId: selectedAgentId,
    })
  }

  const handleStatusUpdate = (newStatus: string) => {
    // Compare with selectedStatus (local state) instead of report.status
    // This allows retrying failed updates
    if (newStatus === selectedStatus) return

    // Update UI optimistically
    setSelectedStatus(newStatus)

    updateStatusMutation.mutate({
      reportId: report.id,
      status: newStatus as
        | "OPEN"
        | "ACKNOWLEDGED"
        | "UNDER_REVIEW"
        | "PENDING_INFO"
        | "ESCALATED"
        | "RESOLVED"
        | "CLOSED"
        | "REJECTED"
        | "REOPENED"
        | "ON_HOLD",
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Report Actions</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Typography className="font-bold">
              Assign to Support Agent
            </Typography>
            {isLoadingUsers ? (
              <Spinner />
            ) : (
              <div className="flex gap-2">
                <Select
                  value={selectedAgentId}
                  onValueChange={setSelectedAgentId}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select an agent" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned</SelectItem>
                    {usersData?.users.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.email ?? user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  disabled={assignMutation.isPending}
                  onClick={handleAssign}
                >
                  {assignMutation.isPending ? <Spinner /> : "Assign"}
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Typography className="font-bold">Update Status</Typography>
            <Select value={selectedStatus} onValueChange={handleStatusUpdate}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="OPEN">Open</SelectItem>
                <SelectItem value="ACKNOWLEDGED">Acknowledged</SelectItem>
                <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                <SelectItem value="PENDING_INFO">Pending Info</SelectItem>
                <SelectItem value="ESCALATED">Escalated</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="REOPENED">Reopened</SelectItem>
                <SelectItem value="ON_HOLD">On Hold</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>
      </CardContent>
    </Card>
  )
}
