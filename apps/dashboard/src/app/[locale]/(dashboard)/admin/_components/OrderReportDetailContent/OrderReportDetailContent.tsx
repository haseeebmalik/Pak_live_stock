import { Typography } from "@package/ui/typography"

import { OrderReportDetailBody } from "../OrderReportDetailBody/OrderReportDetailBody"

type OrderReportDetailContentProps = {
  reportId: string
}

export function OrderReportDetailContent({
  reportId,
}: OrderReportDetailContentProps) {
  return (
    <section className="flex flex-col gap-8">
      <Typography variant="h1">Order Report Details</Typography>
      <OrderReportDetailBody reportId={reportId} />
    </section>
  )
}
