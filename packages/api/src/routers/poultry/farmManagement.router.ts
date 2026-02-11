/*eslint-disable import/order, sort-imports*/
import {
  addOutsideSaleSchema,
  addPoultryExpenseSchema,
  addPoultryMortalitySchema,
  addPoultryWeightEntrySchema,
  cancelPoultryExpenseSchema,
  cancelPoultryMortalitySchema,
  closePoultryFlockSchema,
  createPoultryFlockSchema,
  deletePoultryFlockSchema,
  getPoultryFlockDetailSchema,
  listPoultryFlocksSchema,
  markReadyForSaleSchema,
  syncFarmCapacityFromFlockSchema,
  createPoultryNoteSchema,
  updatePoultryNoteSchema,
  deletePoultryNoteSchema,
  listPoultryNotesSchema,
  getPoultryNoteSchema,
} from "@package/validations"

import { farmManagementService } from "./service/farmManagement.service"
import { createTRPCRouter, protectedProcedure } from "../../trpc"

// Exposed in the public API as "farmManagement" to better reflect the UX,
// while implementation details (poultry-specific DB tables) stay internal.
export const farmManagementRouter = createTRPCRouter({
  listFlocks: protectedProcedure
    .input(listPoultryFlocksSchema)
    .query(({ input, ctx }) => {
      return farmManagementService.listFlocks({
        input,
        session: ctx.session.user,
      })
    }),

  getFlockDetail: protectedProcedure
    .input(getPoultryFlockDetailSchema)
    .query(({ input, ctx }) => {
      return farmManagementService.getFlockDetail({
        input,
        session: ctx.session.user,
      })
    }),

  createFlock: protectedProcedure
    .input(createPoultryFlockSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.createFlock({
        input,
        session: ctx.session.user,
      })
    }),

  addExpense: protectedProcedure
    .input(addPoultryExpenseSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.addExpense({
        input,
        session: ctx.session.user,
      })
    }),

  addMortality: protectedProcedure
    .input(addPoultryMortalitySchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.addMortality({
        input,
        session: ctx.session.user,
      })
    }),

  cancelExpense: protectedProcedure
    .input(cancelPoultryExpenseSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.cancelExpense({
        input,
        session: ctx.session.user,
      })
    }),

  cancelMortality: protectedProcedure
    .input(cancelPoultryMortalitySchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.cancelMortality({
        input,
        session: ctx.session.user,
      })
    }),

  addWeightEntry: protectedProcedure
    .input(addPoultryWeightEntrySchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.addWeightEntry({
        input,
        session: ctx.session.user,
      })
    }),

  closeFlock: protectedProcedure
    .input(closePoultryFlockSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.closeFlock({
        input,
        session: ctx.session.user,
      })
    }),

  deleteFlock: protectedProcedure
    .input(deletePoultryFlockSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.deleteFlock({
        input,
        session: ctx.session.user,
      })
    }),

  markReadyForSale: protectedProcedure
    .input(markReadyForSaleSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.markReadyForSale({
        input,
        session: ctx.session.user,
      })
    }),

  syncFarmCapacityFromFlock: protectedProcedure
    .input(syncFarmCapacityFromFlockSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.syncFarmCapacityFromFlock({
        input,
        session: ctx.session.user,
      })
    }),

  addOutsideSale: protectedProcedure
    .input(addOutsideSaleSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.addOutsideSale({
        input,
        session: ctx.session.user,
      })
    }),

  // Poultry notes (simple farm/flock-linked notepad for sellers)
  listNotes: protectedProcedure
    .input(listPoultryNotesSchema)
    .query(({ input, ctx }) => {
      return farmManagementService.listNotes({
        input,
        session: ctx.session.user,
      })
    }),

  createNote: protectedProcedure
    .input(createPoultryNoteSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.createNote({
        input,
        session: ctx.session.user,
      })
    }),

  updateNote: protectedProcedure
    .input(updatePoultryNoteSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.updateNote({
        input,
        session: ctx.session.user,
      })
    }),

  deleteNote: protectedProcedure
    .input(deletePoultryNoteSchema)
    .mutation(({ input, ctx }) => {
      return farmManagementService.deleteNote({
        input,
        session: ctx.session.user,
      })
    }),

  getNote: protectedProcedure
    .input(getPoultryNoteSchema)
    .query(({ input, ctx }) => {
      return farmManagementService.getNote({
        input,
        session: ctx.session.user,
      })
    }),
})
