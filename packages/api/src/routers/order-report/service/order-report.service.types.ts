import type { ReportCategory, ReportStatus, ReportType } from "@package/db"

export type CreateReportArgs = {
  userId: string
  orderId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo?: string
}

export type CreateReportResponse = {
  id: string
  orderId: string
  reportType: ReportType
  category: ReportCategory
  reason: string
  additionalInfo?: string
  status: ReportStatus
  createdAt: string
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
