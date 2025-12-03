import { AccessDenied, Authorization } from "@/components/Misc"
import { api } from "@/lib/trpc/server"

import { SupportTicketsContent } from "../_components/SupportTicketsContent/SupportTicketsContent"

export default async function SupportPage() {
  const initialPaginatedSupportTickets = await api.admin.support.list({
    page: 1,
    limit: 10,
  })

  return (
    <Authorization
      allowedRoles={["ADMIN"]}
      forbiddenFallback={<AccessDenied />}
    >
      <SupportTicketsContent
        initialPaginatedSupportTickets={initialPaginatedSupportTickets}
      />
    </Authorization>
  )
}
