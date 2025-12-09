import { api } from "@/lib/trpc/server"

import { OrderReportActions } from "../OrderReportActions/OrderReportActions"
import { OrderReportInfo } from "../OrderReportInfo/OrderReportInfo"

type OrderReportDetailBodyProps = {
  reportId: string
}

export async function OrderReportDetailBody({
  reportId,
}: OrderReportDetailBodyProps) {
  const report = await api.admin.orderReports.getById({ reportId })

  return (
    <section className="flex flex-col gap-4">
      <OrderReportActions report={report} />
      <OrderReportInfo report={report} />
    </section>
  )
}
