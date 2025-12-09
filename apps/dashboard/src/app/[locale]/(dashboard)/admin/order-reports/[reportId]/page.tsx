import type { Metadata } from "next"

import { AccessDenied, Authorization } from "@/components/Misc"

import { OrderReportDetailContent } from "../../_components/OrderReportDetailContent/OrderReportDetailContent"

export const metadata: Metadata = {
  title: "Order Report Details",
  description: "Order Report Details Page",
}

type OrderReportDetailProps = {
  params: { reportId: string }
}

export default function OrderReportDetailPage({
  params,
}: OrderReportDetailProps) {
  return (
    <Authorization
      allowedRoles={["ADMIN"]}
      forbiddenFallback={<AccessDenied />}
    >
      <OrderReportDetailContent reportId={params.reportId} />
    </Authorization>
  )
}
