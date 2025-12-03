import { api } from "@/lib/trpc/server"

import { SupportTicketActions } from "../SupportTicketActions/SupportTicketActions"
import { SupportTicketInfo } from "../SupportTicketInfo/SupportTicketInfo"
import { SupportTicketResponses } from "../SupportTicketResponses/SupportTicketResponses"

type SupportTicketDetailBodyProps = {
  ticketId: string
}

export async function SupportTicketDetailBody({
  ticketId,
}: SupportTicketDetailBodyProps) {
  const ticket = await api.admin.support.getById({ ticketId })

  return (
    <section className="flex flex-col gap-4">
      <SupportTicketActions ticket={ticket} />
      <SupportTicketInfo ticket={ticket} />
      <SupportTicketResponses responses={ticket.responses} />
    </section>
  )
}
