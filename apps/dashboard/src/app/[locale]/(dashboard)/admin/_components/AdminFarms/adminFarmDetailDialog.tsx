/*eslint-disable react/jsx-sort-props, no-nested-ternary*/
"use client"

/* eslint-disable @typescript-eslint/no-unnecessary-condition, import/order */
import { useState } from "react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@package/ui/table"
import { Typography } from "@package/ui/typography"
import { Button } from "@package/ui/button"
import { Copy } from "lucide-react"
import { Spinner } from "@package/ui/spinner"

import type { RouterOutputs } from "@package/api"

import { flockAgeDays } from "@/lib/flockAgeUtils"
import { api } from "@/lib/trpc/react"

type FarmRow = RouterOutputs["admin"]["farms"]["list"]["farms"][number]

type AdminFarmDetailDialogProps = {
  farm: FarmRow
  children: React.ReactNode
}

export function AdminFarmDetailDialog({
  farm,
  children,
}: AdminFarmDetailDialogProps) {
  const [open, setOpen] = useState(false)

  const { data: flocksData, isLoading } =
    api.farmManagement.listFlocks.useQuery(
      {
        farmId: farm.id,
        page: 1,
        limit: 50,
      },
      {
        enabled: open,
        refetchOnMount: true,
        refetchOnWindowFocus: false,
      }
    )

  const flocks = flocksData?.flocks ?? []

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Farm details</DialogTitle>
        </DialogHeader>

        <section className="space-y-4">
          <div className="space-y-1">
            <Typography className="font-semibold">{farm.name}</Typography>
            <Typography className="text-sm text-muted-foreground">
              Owner: {farm.ownerName ?? "—"}
            </Typography>
            <Typography className="text-sm text-muted-foreground">
              Location: {farm.tehsil}, {farm.district}, {farm.province}
            </Typography>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Phone: {farm.ownerPhone ?? "—"}</span>
              {farm.ownerPhone && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => {
                    void navigator.clipboard.writeText(farm.ownerPhone ?? "")
                  }}
                >
                  <Copy className="size-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span>Flocks: {flocks.length}</span>
          </div>

          <div className="border rounded-md">
            {isLoading ? (
              <div className="flex min-h-[200px] items-center justify-center">
                <Spinner />
              </div>
            ) : flocks.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground">
                No flocks found for this farm.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Flock name</TableHead>
                      <TableHead className="hidden md:table-cell">
                        Chicks placed
                      </TableHead>
                      <TableHead>Age (days)</TableHead>
                      <TableHead>Remaining</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {flocks.map((flock) => {
                      const deaths = flock.mortalityEvents.reduce(
                        (sum, ev) => sum + ev.deadCount,
                        0
                      )
                      const soldChicks = flock.sales.reduce(
                        (sum, s) => sum + (s.soldBirdCount ?? 0),
                        0
                      )
                      const alive = Math.max(
                        flock.initialChickCount - deaths,
                        0
                      )
                      const remaining = Math.max(alive - soldChicks, 0)
                      const ageDays = flockAgeDays(
                        flock.createdAt,
                        flock.initialAgeDays
                      )

                      return (
                        <TableRow key={flock.id}>
                          <TableCell>{flock.name}</TableCell>
                          <TableCell className="hidden md:table-cell">
                            {flock.initialChickCount.toLocaleString()}
                          </TableCell>
                          <TableCell>{ageDays}</TableCell>
                          <TableCell>{remaining.toLocaleString()}</TableCell>
                          <TableCell>{flock.status}</TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </section>
      </DialogContent>
    </Dialog>
  )
}
