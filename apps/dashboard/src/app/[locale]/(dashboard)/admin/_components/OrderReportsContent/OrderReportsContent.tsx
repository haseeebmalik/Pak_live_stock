/* eslint-disable  @typescript-eslint/no-unnecessary-condition */
"use client"

import { Typography } from "@package/ui/typography"

import type { PaginatedOrderReports } from "../../_types"

import { OrderReportsTable } from "../OrderReportsTable/OrderReportsTable"

type OrderReportsContentProps = {
  initialPaginatedOrderReports: PaginatedOrderReports
}

export function OrderReportsContent({
  initialPaginatedOrderReports,
}: OrderReportsContentProps) {
  return (
    <section className="flex flex-col gap-6">
      <Typography className="tracking-tight" variant="h2">
        Reported Orders
      </Typography>

      <OrderReportsTable
        initialPaginatedOrderReports={initialPaginatedOrderReports}
      />
    </section>
  )
}
