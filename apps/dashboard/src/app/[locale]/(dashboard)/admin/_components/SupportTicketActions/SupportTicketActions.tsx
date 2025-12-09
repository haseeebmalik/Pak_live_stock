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

type SupportTicketActionsProps = {
  ticket: RouterOutputs["admin"]["support"]["getById"]
}

export function SupportTicketActions({ ticket }: SupportTicketActionsProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    ticket.assignedToId ?? "none"
  )
  const [selectedStatus, setSelectedStatus] = useState<string>(ticket.status)

  // Sync local state with prop changes (e.g., after refresh)
  useEffect(() => {
    setSelectedStatus(ticket.status)
    setSelectedAgentId(ticket.assignedToId ?? "none")
  }, [ticket.status, ticket.assignedToId])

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

  const assignMutation = api.admin.support.assign.useMutation({
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Ticket assigned successfully",
      })
      router.refresh()
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign ticket",
        variant: "destructive",
      })
    },
  })

  const updateStatusMutation = api.admin.support.updateStatus.useMutation({
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Ticket status updated successfully",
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
      setSelectedStatus(ticket.status)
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
      ticketId: ticket.id,
      assignedToId: selectedAgentId,
    })
  }

  const handleStatusUpdate = (newStatus: string) => {
    // Compare with selectedStatus (local state) instead of ticket.status
    // This allows retrying failed updates
    if (newStatus === selectedStatus) return

    // Update UI optimistically
    setSelectedStatus(newStatus)

    updateStatusMutation.mutate({
      ticketId: ticket.id,
      status: newStatus as
        | "OPEN"
        | "IN_PROGRESS"
        | "RESOLVED"
        | "CLOSED"
        | "ESCALATED",
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ticket Actions</CardTitle>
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
                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                <SelectItem value="RESOLVED">Resolved</SelectItem>
                <SelectItem value="CLOSED">Closed</SelectItem>
                <SelectItem value="ESCALATED">Escalated</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>
      </CardContent>
    </Card>
  )
}
