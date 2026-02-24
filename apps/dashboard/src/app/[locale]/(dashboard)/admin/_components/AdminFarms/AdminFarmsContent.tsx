"use client"

import { Typography } from "@package/ui/typography"

import type { RouterOutputs } from "@package/api"

import { AdminFarmsTable } from "./AdminFarmsTable"
import { AdminContextProvider } from "../../_contexts/adminContext"

type PaginatedFarms = RouterOutputs["admin"]["farms"]["list"]

type AdminFarmsContentProps = {
  initialPaginatedFarmsData: PaginatedFarms
}

export function AdminFarmsContent({
  initialPaginatedFarmsData,
}: AdminFarmsContentProps) {
  return (
    <AdminContextProvider>
      <section className="flex flex-col gap-6">
        <header className="space-y-1">
          <Typography className="text-2xl font-bold">
            Farms Management
          </Typography>
          <Typography className="text-muted-foreground">
            View all farms, their owners, and current selling capacity.
          </Typography>
        </header>

        <AdminFarmsTable
          initialPaginatedFarmsData={initialPaginatedFarmsData}
        />
      </section>
    </AdminContextProvider>
  )
}
