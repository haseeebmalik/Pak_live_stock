/*eslint-disable  @typescript-eslint/no-unnecessary-condition*/
import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Typography } from "@package/ui/typography"
import { formatDateToMonthDayYear } from "@package/utils"

import type { RouterOutputs } from "@package/api"

type SupportTicketInfoProps = {
  ticket: RouterOutputs["admin"]["support"]["getById"]
}

export function SupportTicketInfo({ ticket }: SupportTicketInfoProps) {
  const statusColorMap: Record<string, string> = {
    OPEN: "bg-emerald-100 text-emerald-800",
    IN_PROGRESS: "bg-blue-100 text-blue-800",
    RESOLVED: "bg-emerald-100 text-emerald-800",
    CLOSED: "bg-muted text-foreground",
    ESCALATED: "bg-red-100 text-red-800",
  }

  const priorityColorMap: Record<string, string> = {
    LOW: "bg-emerald-100 text-emerald-800",
    MEDIUM: "bg-blue-100 text-blue-800",
    HIGH: "bg-amber-100 text-amber-800",
    URGENT: "bg-red-100 text-red-800",
  }

  const categoryColorMap: Record<string, string> = {
    GENERAL: "bg-gray-100 text-gray-800",
    TECHNICAL: "bg-blue-100 text-blue-800",
    PAYMENTS: "bg-green-100 text-green-800",
    PARTNERSHIP: "bg-purple-100 text-purple-800",
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ticket Information</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <section className="flex flex-wrap items-center gap-4">
          <section className="flex flex-col">
            <Typography className="font-bold">Status</Typography>
            <Badge
              variant="outline"
              className={
                statusColorMap[ticket.status] ?? "bg-muted text-foreground"
              }
            >
              {ticket.status}
            </Badge>
          </section>
          <section className="flex flex-col">
            <Typography className="font-bold">Priority</Typography>
            <Badge
              variant="outline"
              className={
                priorityColorMap[ticket.priority] ?? "bg-muted text-foreground"
              }
            >
              {ticket.priority}
            </Badge>
          </section>
          <section className="flex flex-col">
            <Typography className="font-bold">Category</Typography>
            <Badge
              variant="outline"
              className={
                categoryColorMap[ticket.category] ?? "bg-muted text-foreground"
              }
            >
              {ticket.category}
            </Badge>
          </section>
        </section>

        <section className="flex flex-col gap-4 md:flex-row md:gap-32 xl:gap-52">
          <section className="flex flex-col gap-4">
            <section className="flex flex-col">
              <Typography className="font-bold">Ticket ID</Typography>
              <Typography>{ticket.id}</Typography>
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Subject</Typography>
              <Typography>{ticket.subject}</Typography>
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Message</Typography>
              <Typography className="whitespace-pre-wrap">
                {ticket.message}
              </Typography>
            </section>
            {ticket.tags && ticket.tags.length > 0 && (
              <section className="flex flex-col">
                <Typography className="font-bold">Tags</Typography>
                <section className="flex flex-wrap gap-2">
                  {ticket.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </section>
              </section>
            )}
          </section>

          <section className="flex flex-col gap-4">
            <section className="flex flex-col">
              <Typography className="font-bold">Customer Name</Typography>
              <Typography>{ticket.name}</Typography>
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Email</Typography>
              <Typography>{ticket.email ?? "—"}</Typography>
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Phone</Typography>
              <Typography>{ticket.phone ?? "—"}</Typography>
            </section>
            {ticket.user && (
              <section className="flex flex-col">
                <Typography className="font-bold">Registered User</Typography>
                <Typography>
                  {ticket.user.name ?? ticket.user.email ?? ticket.user.phone}
                </Typography>
              </section>
            )}
            <section className="flex flex-col">
              <Typography className="font-bold">Source</Typography>
              <Typography>{ticket.source ?? "—"}</Typography>
            </section>
          </section>

          <section className="flex flex-col gap-4">
            <section className="flex flex-col">
              <Typography className="font-bold">Created At</Typography>
              <Typography>
                {formatDateToMonthDayYear(ticket.createdAt)}
              </Typography>
            </section>
            <section className="flex flex-col">
              <Typography className="font-bold">Last Updated</Typography>
              <Typography>
                {formatDateToMonthDayYear(ticket.updatedAt)}
              </Typography>
            </section>
            {ticket.lastResponseAt && (
              <section className="flex flex-col">
                <Typography className="font-bold">Last Response</Typography>
                <Typography>
                  {formatDateToMonthDayYear(ticket.lastResponseAt)}
                </Typography>
              </section>
            )}
            {ticket.resolvedAt && (
              <section className="flex flex-col">
                <Typography className="font-bold">Resolved At</Typography>
                <Typography>
                  {formatDateToMonthDayYear(ticket.resolvedAt)}
                </Typography>
              </section>
            )}
            <section className="flex flex-col">
              <Typography className="font-bold">Response Count</Typography>
              <Typography>{ticket.responseCount}</Typography>
            </section>
            {ticket.assignedTo && (
              <section className="flex flex-col">
                <Typography className="font-bold">Assigned To</Typography>
                <Typography>
                  {ticket.assignedTo.email ?? ticket.assignedTo.name}
                </Typography>
              </section>
            )}
            {ticket.assignedAt && (
              <section className="flex flex-col">
                <Typography className="font-bold">Assigned At</Typography>
                <Typography>
                  {formatDateToMonthDayYear(ticket.assignedAt)}
                </Typography>
              </section>
            )}
            {ticket.statusUpdatedAt && (
              <section className="flex flex-col">
                <Typography className="font-bold">
                  Last Status Update
                </Typography>
                <Typography>
                  {formatDateToMonthDayYear(ticket.statusUpdatedAt)}
                </Typography>
              </section>
            )}
          </section>
        </section>

        {ticket.resolutionNotes && (
          <section className="flex flex-col">
            <Typography className="font-bold">Resolution Notes</Typography>
            <Typography className="whitespace-pre-wrap">
              {ticket.resolutionNotes}
            </Typography>
          </section>
        )}

        {ticket.customerSatisfaction && (
          <section className="flex flex-col">
            <Typography className="font-bold">Customer Satisfaction</Typography>
            <Typography>{ticket.customerSatisfaction}/5</Typography>
          </section>
        )}

        {ticket.attachments && ticket.attachments.length > 0 && (
          <section className="flex flex-col">
            <Typography className="font-bold">Attachments</Typography>
            <section className="flex flex-col gap-2">
              {ticket.attachments.map((attachment, index) => (
                <a
                  key={index}
                  className="text-primary hover:underline"
                  href={attachment}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {attachment}
                </a>
              ))}
            </section>
          </section>
        )}
      </CardContent>
    </Card>
  )
}
