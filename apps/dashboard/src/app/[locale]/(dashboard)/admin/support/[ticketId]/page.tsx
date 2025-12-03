import type { Metadata } from "next"

import { AccessDenied, Authorization } from "@/components/Misc"

import { SupportTicketDetailContent } from "../../_components/SupportTicketDetailContent/SupportTicketDetailContent"

export const metadata: Metadata = {
  title: "Support Ticket Details",
  description: "Support Ticket Details Page",
}

type SupportTicketDetailProps = {
  params: { ticketId: string }
}

export default function SupportTicketDetailPage({
  params,
}: SupportTicketDetailProps) {
  return (
    <Authorization
      allowedRoles={["ADMIN"]}
      forbiddenFallback={<AccessDenied />}
    >
      <SupportTicketDetailContent ticketId={params.ticketId} />
    </Authorization>
  )
}
