/* eslint-disable  @typescript-eslint/no-unnecessary-condition */
"use client"

import { Typography } from "@package/ui/typography"

import type { PaginatedSupportTickets } from "../../_types"

import { SupportTicketsTable } from "../SupportTicketsTable/SupportTicketsTable"

type SupportTicketsContentProps = {
  initialPaginatedSupportTickets: PaginatedSupportTickets
}

export function SupportTicketsContent({
  initialPaginatedSupportTickets,
}: SupportTicketsContentProps) {
  return (
    <section className="flex flex-col gap-6">
      <Typography className="tracking-tight" variant="h2">
        Customer support tickets
      </Typography>

      <SupportTicketsTable
        initialPaginatedSupportTickets={initialPaginatedSupportTickets}
      />
    </section>
  )
}
