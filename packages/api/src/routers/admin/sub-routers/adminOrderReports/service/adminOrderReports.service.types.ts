/* eslint-disable sort-imports */
import type {
  AssignOrderReportInput,
  OrderReportsPaginationInput,
  OrderReportIdInput,
  UpdateOrderReportStatusInput,
} from "./adminOrderReports.input"

export type GetOrderReportsArgs = {
  input: OrderReportsPaginationInput
}

export type GetOrderReportByIdArgs = {
  input: OrderReportIdInput
}

export type AssignOrderReportArgs = {
  input: AssignOrderReportInput
}

export type UpdateOrderReportStatusArgs = {
  input: UpdateOrderReportStatusInput
  changedById: string
}
