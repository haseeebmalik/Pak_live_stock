"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"

import { ContractCalendar } from "./ContractCalendar"

export function ScheduleCard({
  onOpenOrder,
}: {
  onOpenOrder: (orderId: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Contract Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <ContractCalendar orders={[]} onOpenOrder={onOpenOrder} />
      </CardContent>
    </Card>
  )
}
