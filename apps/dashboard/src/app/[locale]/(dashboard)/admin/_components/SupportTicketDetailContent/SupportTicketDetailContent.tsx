import { Typography } from "@package/ui/typography"

import { SupportTicketDetailBody } from "../SupportTicketDetailBody/SupportTicketDetailBody"

type SupportTicketDetailContentProps = {
  ticketId: string
}

export function SupportTicketDetailContent({
  ticketId,
}: SupportTicketDetailContentProps) {
  return (
    <section className="flex flex-col gap-8">
      <Typography variant="h1">Support Ticket Details</Typography>
      <SupportTicketDetailBody ticketId={ticketId} />
    </section>
  )
}
