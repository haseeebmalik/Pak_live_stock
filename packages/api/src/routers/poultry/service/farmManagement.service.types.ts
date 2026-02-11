/*eslint-disable import/order, sort-imports*/
import type {
  AddOutsideSaleInput,
  AddPoultryExpenseInput,
  AddPoultryMortalityInput,
  AddPoultryWeightEntryInput,
  CancelPoultryExpenseInput,
  CancelPoultryMortalityInput,
  ClosePoultryFlockInput,
  CreatePoultryFlockInput,
  DeletePoultryFlockInput,
  GetPoultryFlockDetailInput,
  ListPoultryFlocksInput,
  MarkReadyForSaleInput,
  CreatePoultryNoteInput,
  UpdatePoultryNoteInput,
  DeletePoultryNoteInput,
  ListPoultryNotesInput,
  GetPoultryNoteInput,
  SyncFarmCapacityFromFlockInput,
} from "@package/validations"

import type { SessionUser } from "@package/auth/types"

export type BaseSessionArgs = {
  session: SessionUser | null
}

export type CreateFlockArgs = {
  input: CreatePoultryFlockInput
} & BaseSessionArgs

export type ListFlocksArgs = {
  input: ListPoultryFlocksInput
} & BaseSessionArgs

export type AddExpenseArgs = {
  input: AddPoultryExpenseInput
} & BaseSessionArgs

export type AddMortalityArgs = {
  input: AddPoultryMortalityInput
} & BaseSessionArgs

export type AddWeightEntryArgs = {
  input: AddPoultryWeightEntryInput
} & BaseSessionArgs

export type CloseFlockArgs = {
  input: ClosePoultryFlockInput
} & BaseSessionArgs

export type DeleteFlockArgs = {
  input: DeletePoultryFlockInput
} & BaseSessionArgs

export type MarkReadyForSaleArgs = {
  input: MarkReadyForSaleInput
} & BaseSessionArgs

export type SyncFarmCapacityFromFlockArgs = {
  input: SyncFarmCapacityFromFlockInput
} & BaseSessionArgs

export type AddOutsideSaleArgs = {
  input: AddOutsideSaleInput
} & BaseSessionArgs

export type CancelExpenseArgs = {
  input: CancelPoultryExpenseInput
} & BaseSessionArgs

export type CancelMortalityArgs = {
  input: CancelPoultryMortalityInput
} & BaseSessionArgs

export type GetFlockDetailArgs = {
  input: GetPoultryFlockDetailInput
} & BaseSessionArgs

export type CreateNoteArgs = {
  input: CreatePoultryNoteInput
} & BaseSessionArgs

export type UpdateNoteArgs = {
  input: UpdatePoultryNoteInput
} & BaseSessionArgs

export type DeleteNoteArgs = {
  input: DeletePoultryNoteInput
} & BaseSessionArgs

export type ListNotesArgs = {
  input: ListPoultryNotesInput
} & BaseSessionArgs

export type GetNoteArgs = {
  input: GetPoultryNoteInput
} & BaseSessionArgs
