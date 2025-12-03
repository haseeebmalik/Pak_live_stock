import type {
  AssignTicketInput,
  SupportTicketIdInput,
  SupportTicketsPaginationInput,
  UpdateTicketStatusInput,
} from "./adminSupport.input"

export type GetSupportTicketsArgs = {
  input: SupportTicketsPaginationInput
}

export type GetSupportTicketByIdArgs = {
  input: SupportTicketIdInput
}

export type AssignTicketArgs = {
  input: AssignTicketInput
}

export type UpdateTicketStatusArgs = {
  input: UpdateTicketStatusInput
}
