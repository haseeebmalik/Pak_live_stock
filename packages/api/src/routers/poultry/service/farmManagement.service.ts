/*eslint-disable import/order, sort-imports,  @typescript-eslint/no-unnecessary-condition, max-lines*/
import { TRPCError } from "@trpc/server"
import type {
  AddExpenseArgs,
  AddMortalityArgs,
  AddOutsideSaleArgs,
  AddWeightEntryArgs,
  CancelExpenseArgs,
  CancelMortalityArgs,
  CloseFlockArgs,
  CreateFlockArgs,
  DeleteFlockArgs,
  GetFlockDetailArgs,
  ListFlocksArgs,
  MarkReadyForSaleArgs,
  SyncFarmCapacityFromFlockArgs,
  CreateNoteArgs,
  UpdateNoteArgs,
  DeleteNoteArgs,
  ListNotesArgs,
  GetNoteArgs,
} from "./farmManagement.service.types"
import { farmRepository } from "../../farm/repository/farm.repository"
import { farmManagementRepository } from "../repository/farmManagement.repository"

class FarmManagementService {
  private ensureSellerOrAdmin(session: CreateFlockArgs["session"]) {
    if (!session) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "You need to be logged in.",
      })
    }

    if (session.role !== "SELLER" && session.role !== "ADMIN") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only sellers or admins can manage poultry flocks.",
      })
    }
  }

  private async ensureFarmOwnership(
    farmId: string,
    session: CreateFlockArgs["session"]
  ) {
    if (!session) return
    if (session.role === "ADMIN") return

    const isOwner = await farmRepository.checkFarmOwnership(farmId, session.id)
    if (!isOwner) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "You don't have permission to manage this farm.",
      })
    }
  }

  private async ensureFlockOwnership(
    flockId: string,
    session: CreateFlockArgs["session"]
  ) {
    const flock = await farmManagementRepository.getFlockById(flockId)
    if (!flock) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Flock not found.",
      })
    }
    await this.ensureFarmOwnership(flock.farmId, session)
  }

  public async createFlock(args: CreateFlockArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFarmOwnership(args.input.farmId, args.session)

    return farmManagementRepository.createFlock({
      farmId: args.input.farmId,
      name: args.input.name,
      placedAt: args.input.placedAt,
      initialAgeDays: args.input.initialAgeDays,
      initialChickCount: args.input.initialChickCount,
      perChickPrice: args.input.perChickPrice,
      markReadyForSale: args.input.markReadyForSale,
      estimatedAvgWeightKg: args.input.estimatedAvgWeightKg,
      updatedBy: args.session?.id ?? undefined,
      breed: args.input.breed,
      supplier: args.input.supplier,
      note: args.input.note,
    })
  }

  public async listFlocks(args: ListFlocksArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFarmOwnership(args.input.farmId, args.session)

    return farmManagementRepository.listFlocks({
      farmId: args.input.farmId,
      page: args.input.page,
      limit: args.input.limit,
      search: args.input.search,
    })
  }

  public async getFlockDetail(args: GetFlockDetailArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    const flock = await farmManagementRepository.getFlockDetail(
      args.input.flockId
    )
    if (!flock) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Flock not found.",
      })
    }

    return flock
  }

  public async addExpense(args: AddExpenseArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFarmOwnership(args.input.farmId, args.session)

    return farmManagementRepository.addExpense({
      farmId: args.input.farmId,
      flockId: args.input.flockId,
      category: args.input.category,
      customCategory: args.input.customCategory,
      amount: args.input.amount,
      occurredAt: args.input.occurredAt,
      description: args.input.description,
    })
  }

  public async addMortality(args: AddMortalityArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    return farmManagementRepository.addMortalityEvent({
      flockId: args.input.flockId,
      deadCount: args.input.deadCount,
      occurredAt: args.input.occurredAt,
      cause: args.input.cause,
      note: args.input.note,
    })
  }

  public async cancelExpense(args: CancelExpenseArgs) {
    this.ensureSellerOrAdmin(args.session)

    const expense = await farmManagementRepository.getExpenseById(
      args.input.expenseId
    )
    if (!expense) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Expense not found.",
      })
    }
    if (expense.cancelledAt) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Expense is already cancelled.",
      })
    }
    await this.ensureFarmOwnership(expense.farmId, args.session)

    return farmManagementRepository.cancelExpense(args.input.expenseId)
  }

  public async cancelMortality(args: CancelMortalityArgs) {
    this.ensureSellerOrAdmin(args.session)

    const event = await farmManagementRepository.getMortalityEventById(
      args.input.eventId
    )
    if (!event) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Mortality event not found.",
      })
    }
    if (event.cancelledAt) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Mortality event is already cancelled.",
      })
    }
    await this.ensureFlockOwnership(event.flockId, args.session)

    return farmManagementRepository.cancelMortalityEvent(args.input.eventId)
  }

  public async addWeightEntry(args: AddWeightEntryArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    return farmManagementRepository.addWeightEntry({
      flockId: args.input.flockId,
      avgWeightKg: args.input.avgWeightKg,
      measuredAt: args.input.measuredAt,
      sampleCount: args.input.sampleCount,
      note: args.input.note,
    })
  }

  public async closeFlock(args: CloseFlockArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    return farmManagementRepository.closeFlock({
      flockId: args.input.flockId,
      closedAt: args.input.closedAt,
    })
  }

  public async deleteFlock(args: DeleteFlockArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    const result = await farmManagementRepository.deleteFlock(
      args.input.flockId
    )
    if (!result) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Flock not found.",
      })
    }
    return result
  }

  public async markReadyForSale(args: MarkReadyForSaleArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    return farmManagementRepository.markReadyForSale({
      flockId: args.input.flockId,
      readyForSaleAt: args.input.readyForSaleAt,
      avgWeightKgOverride: args.input.avgWeightKgOverride,
      updatedBy: args.session?.id ?? undefined,
    })
  }

  public async syncFarmCapacityFromFlock(args: SyncFarmCapacityFromFlockArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    const flock = await farmManagementRepository.getFlockForSync(
      args.input.flockId
    )
    if (!flock) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Flock not found.",
      })
    }
    if (!flock.farm) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Farm not found for flock.",
      })
    }

    const farm = flock.farm
    if (farm.capacityMode !== "ONE_TIME" || farm.capacityUnit !== "KG") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message:
          "Sync farm capacity from flock is only supported for chicken farms (ONE_TIME capacity, KG unit).",
      })
    }

    const totalDeaths = flock.mortalityEvents.reduce(
      (sum, e) => sum + e.deadCount,
      0
    )
    const totalSoldBirds = flock.sales.reduce(
      (sum, s) => sum + (s.soldBirdCount ?? 0),
      0
    )
    const aliveNow = flock.initialChickCount - totalDeaths - totalSoldBirds
    if (aliveNow <= 0) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message:
          "Flock has no remaining birds (alive count is 0 or less). Cannot sync capacity.",
      })
    }

    const latestWeight = flock.weightEntries[0]
    if (!latestWeight) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message:
          "Flock has no weight entries. Add at least one weight entry before syncing farm capacity.",
      })
    }

    const latestAvgWeightKg = Number(latestWeight.avgWeightKg)
    const estimatedReadyKg = aliveNow * latestAvgWeightKg

    if (args.input.mode === "SET") {
      await farmRepository.updateFarm({
        farmId: farm.id,
        farmData: {
          availableSellingCapacity: estimatedReadyKg,
        },
        updatedBy: args.session?.id ?? undefined,
        capacityUpdateReason: `POULTRY_SYNC: flockId=${flock.id} (SET to ${estimatedReadyKg} kg)`,
        capacityUpdateType: "POULTRY_SYNC",
      })
    } else {
      await farmRepository.updateFarm({
        farmId: farm.id,
        farmData: {},
        updatedBy: args.session?.id ?? undefined,
        capacityAdjustment: estimatedReadyKg,
        capacityUpdateReason: `POULTRY_SYNC: flockId=${flock.id} (+${estimatedReadyKg} kg)`,
        capacityUpdateType: "POULTRY_SYNC",
      })
    }

    return {
      success: true,
      estimatedReadyKg,
      aliveNow,
      capacityMode: args.input.mode,
    }
  }

  public async addOutsideSale(args: AddOutsideSaleArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFlockOwnership(args.input.flockId, args.session)

    return farmManagementRepository.addOutsideSale({
      flockId: args.input.flockId,
      soldAt: args.input.soldAt,
      soldKg: args.input.soldKg,
      totalAmount: args.input.totalAmount,
      soldBirdCount: args.input.soldBirdCount,
      remainingKgAfter: args.input.remainingKgAfter,
      remainingBirdsAfter: args.input.remainingBirdsAfter,
      note: args.input.note,
      markFlockSoldOut: args.input.markFlockSoldOut,
    })
  }

  public async createNote(args: CreateNoteArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFarmOwnership(args.input.farmId, args.session)

    return farmManagementRepository.addNote({
      farmId: args.input.farmId,
      flockId: args.input.flockId,
      title: args.input.title,
      content: args.input.content,
    })
  }

  public async updateNote(args: UpdateNoteArgs) {
    this.ensureSellerOrAdmin(args.session)

    const existing = await farmManagementRepository.getNoteById(
      args.input.noteId
    )
    if (!existing) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Note not found.",
      })
    }

    await this.ensureFarmOwnership(existing.farmId, args.session)

    return farmManagementRepository.updateNote({
      noteId: args.input.noteId,
      title: args.input.title,
      content: args.input.content,
    })
  }

  public async deleteNote(args: DeleteNoteArgs) {
    this.ensureSellerOrAdmin(args.session)

    const existing = await farmManagementRepository.getNoteById(
      args.input.noteId
    )
    if (!existing) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Note not found.",
      })
    }

    await this.ensureFarmOwnership(existing.farmId, args.session)

    return farmManagementRepository.deleteNote(args.input.noteId)
  }

  public async listNotes(args: ListNotesArgs) {
    this.ensureSellerOrAdmin(args.session)
    await this.ensureFarmOwnership(args.input.farmId, args.session)

    return farmManagementRepository.listNotes({
      farmId: args.input.farmId,
      flockId: args.input.flockId,
      page: args.input.page,
      limit: args.input.limit,
    })
  }

  public async getNote(args: GetNoteArgs) {
    this.ensureSellerOrAdmin(args.session)

    const note = await farmManagementRepository.getNoteById(args.input.noteId)
    if (!note) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Note not found.",
      })
    }

    await this.ensureFarmOwnership(note.farmId, args.session)

    return note
  }
}

export const farmManagementService = new FarmManagementService()
