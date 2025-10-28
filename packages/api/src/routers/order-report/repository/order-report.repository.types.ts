import type { ReportCategory, ReportStatus, ReportType } from "@package/db"

export type CreateOrderReportData = {
  orderId: string
  reportedById: string
  reportedAgainstId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo?: string
  status: ReportStatus
}

export type OrderReportWithRelations = {
  id: string
  orderId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo: string | null
  status: ReportStatus
  createdAt: Date
  order: {
    id: string
    productType: string
    quantity: string
    status: string
  }
  reportedBy: {
    id: string
    name: string | null
    email: string | null
  }
  reportedAgainst: {
    id: string
    name: string | null
    email: string | null
  }
}
