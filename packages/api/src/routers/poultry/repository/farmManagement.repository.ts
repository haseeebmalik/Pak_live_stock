/*eslint-disable import/order, sort-imports,  @typescript-eslint/no-unnecessary-condition, max-lines*/
import { db } from "@package/db"
import type { Prisma } from "@package/db"
import type {
  AddPoultryExpenseData,
  AddPoultryMortalityData,
  AddPoultryWeightEntryData,
  AddOutsideSaleData,
  ClosePoultryFlockData,
  CreatePoultryFlockData,
  ListPoultryFlocksArgs,
  MarkReadyForSaleData,
  // SyncCapacityFromFlockData,
  CreatePoultryNoteData,
  UpdatePoultryNoteData,
  ListPoultryNotesArgs,
} from "./farmManagement.repository.types"

/**
 * Transaction options: limit how long a transaction can run so the DB connection
 * is released even if the callback hangs. Prisma rolls back and frees the connection
 * when the timeout is reached. Default is 5s; we use 10s for ops that may run
 * recomputeFarmSellingCapacityFromFlocks (multiple queries).
 */
const TX_OPTS = { timeout: 10_000, maxWait: 5_000 } as const

class FarmManagementRepository {
  /**
   * Recompute ONE_TIME (chicken) farm selling capacity from all READY_FOR_SALE flocks.
   * This keeps Farm.availableSellingCapacity and FarmCapacityUpdate in sync with
   * flock-level mortality, sales (inside and outside), and weights.
   */
  private async recomputeFarmSellingCapacityFromFlocks(
    tx: Prisma.TransactionClient,
    farmId: string,
    updatedBy?: string
  ) {
    const farm = await tx.farm.findUnique({
      where: { id: farmId },
      select: {
        id: true,
        capacityMode: true,
        capacityUnit: true,
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
        ownerId: true,
      },
    })

    if (!farm) {
      return
    }

    // Only chicken farms with ONE_TIME capacity in KG use flock-based selling capacity
    if (farm.capacityMode !== "ONE_TIME" || farm.capacityUnit !== "KG") {
      return
    }

    const readyFlocks = await tx.poultryFlock.findMany({
      where: {
        farmId,
        status: "READY_FOR_SALE",
      },
      orderBy: { readyForSaleAt: "desc" },
      include: {
        mortalityEvents: {
          where: { cancelledAt: null },
          select: { deadCount: true },
        },
        sales: {
          select: { soldKg: true, soldBirdCount: true },
        },
        weightEntries: {
          orderBy: { measuredAt: "desc" },
          take: 1,
          select: { avgWeightKg: true },
        },
      },
    })

    const totalAvailableKg = readyFlocks.reduce((sum, f) => {
      const totalDeaths = f.mortalityEvents.reduce((s, e) => s + e.deadCount, 0)
      const totalSoldBirds = f.sales.reduce(
        (s, sale) => s + (sale.soldBirdCount ?? 0),
        0
      )
      const totalSoldKg = f.sales.reduce(
        (s, sale) => s + Number(sale.soldKg ?? 0),
        0
      )
      const aliveBirds = Math.max(
        0,
        f.initialChickCount - totalDeaths - totalSoldBirds
      )
      const avgWeightKg =
        f.weightEntries[0] != null ? Number(f.weightEntries[0].avgWeightKg) : 0
      const estimatedTotalKg = aliveBirds * avgWeightKg
      const availableSellingKg = Math.max(
        0,
        Math.round((estimatedTotalKg - totalSoldKg) * 1000) / 1000
      )
      return sum + availableSellingKg
    }, 0)

    const previousAvailableSellingCapacity = farm.availableSellingCapacity
    const previousAvailableDailyCapacity = farm.availableDailyCapacity
    const previousTotalDailyCapacity = farm.totalDailyCapacity

    // If nothing changed, skip DB write and history
    if (
      Number(previousAvailableSellingCapacity ?? 0) === Number(totalAvailableKg)
    ) {
      return
    }

    const updated = await tx.farm.update({
      where: { id: farmId },
      data: {
        availableSellingCapacity: totalAvailableKg,
      },
      select: {
        availableSellingCapacity: true,
        availableDailyCapacity: true,
        totalDailyCapacity: true,
      },
    })

    await tx.farmCapacityUpdate.create({
      data: {
        farmId,
        updatedBy: updatedBy ?? farm.ownerId,
        previousAvailableSellingCapacity: previousAvailableSellingCapacity,
        previousAvailableDailyCapacity: previousAvailableDailyCapacity,
        previousTotalDailyCapacity: previousTotalDailyCapacity,
        newAvailableSellingCapacity: updated.availableSellingCapacity,
        newAvailableDailyCapacity: updated.availableDailyCapacity,
        newTotalDailyCapacity: updated.totalDailyCapacity,
        updateReason: `POULTRY_RECOMPUTE: farmId=${farmId}`,
        updateType: "POULTRY_RECOMPUTE",
      },
    })
  }

  public async createFlock(data: CreatePoultryFlockData) {
    const perChickPrice = data.perChickPrice ?? 0
    const totalChickCost =
      perChickPrice > 0 ? perChickPrice * data.initialChickCount : 0

    const now = new Date()
    return db.$transaction(async (tx) => {
      const flock = await tx.poultryFlock.create({
        data: {
          farmId: data.farmId,
          name: data.name,
          placedAt: data.placedAt,
          initialAgeDays: data.initialAgeDays,
          initialChickCount: data.initialChickCount,
          breed: data.breed,
          supplier: data.supplier,
          note: data.note,
          ...(data.markReadyForSale
            ? { status: "READY_FOR_SALE" as const, readyForSaleAt: now }
            : {}),
        },
      })

      if (totalChickCost > 0) {
        await tx.poultryExpense.create({
          data: {
            farmId: data.farmId,
            flockId: flock.id,
            category: "CHICKS",
            amount: totalChickCost,
            occurredAt: data.placedAt,
            description: "Chick purchase (placement cost)",
          },
        })
      }

      if (
        data.markReadyForSale &&
        data.estimatedAvgWeightKg != null &&
        data.estimatedAvgWeightKg > 0
      ) {
        await tx.poultryWeightEntry.create({
          data: {
            flockId: flock.id,
            avgWeightKg: data.estimatedAvgWeightKg,
            measuredAt: now,
            sampleCount: 1,
          },
        })

        // Recompute farm selling capacity from all READY_FOR_SALE flocks
        await this.recomputeFarmSellingCapacityFromFlocks(
          tx,
          data.farmId,
          data.updatedBy ?? undefined
        )
      }

      return flock
    }, TX_OPTS)
  }

  public async listFlocks(args: ListPoultryFlocksArgs) {
    const usePagination = args.page !== undefined && args.limit !== undefined
    const actualLimit = usePagination ? args.limit : undefined
    const actualPage = usePagination ? args.page : undefined
    const skip =
      usePagination && actualLimit && actualPage
        ? (actualPage - 1) * actualLimit
        : undefined

    const where = {
      farmId: args.farmId,
      ...(args.search
        ? {
            name: {
              contains: args.search,
              mode: "insensitive" as const,
            },
          }
        : {}),
    }

    const [totalCount, flocks] = await db.$transaction([
      db.poultryFlock.count({ where }),
      db.poultryFlock.findMany({
        where,
        orderBy: { placedAt: "desc" },
        skip,
        take: actualLimit,
        include: {
          mortalityEvents: {
            where: { cancelledAt: null },
            select: { deadCount: true },
          },
          weightEntries: {
            orderBy: { measuredAt: "desc" },
            take: 1,
            select: { avgWeightKg: true, measuredAt: true },
          },
          expenses: {
            where: { cancelledAt: null },
            select: { amount: true },
          },
          sales: { select: { totalAmount: true, soldBirdCount: true } },
        },
      }),
    ])

    if (!usePagination || !actualLimit || !actualPage) {
      return {
        flocks,
        totalCount,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
        page: 1,
        limit: totalCount,
      }
    }

    const totalPages = Math.max(1, Math.ceil(totalCount / actualLimit))
    const hasPreviousPage = actualPage > 1
    const hasNextPage = actualPage < totalPages

    return {
      flocks,
      totalCount,
      totalPages,
      hasNextPage,
      hasPreviousPage,
      page: actualPage,
      limit: actualLimit,
    }
  }

  public async getFlockDetail(flockId: string) {
    return db.poultryFlock.findUnique({
      where: { id: flockId },
      include: {
        mortalityEvents: { orderBy: { occurredAt: "desc" } },
        weightEntries: { orderBy: { measuredAt: "desc" } },
        expenses: { orderBy: { occurredAt: "desc" } },
        sales: { orderBy: { soldAt: "desc" } },
      },
    })
  }

  public async addExpense(data: AddPoultryExpenseData) {
    return db.poultryExpense.create({
      data: {
        farmId: data.farmId,
        flockId: data.flockId,
        category: data.category,
        customCategory: data.customCategory,
        amount: data.amount,
        occurredAt: data.occurredAt,
        description: data.description,
      },
    })
  }

  public async addMortalityEvent(data: AddPoultryMortalityData) {
    return db.$transaction(async (tx) => {
      const event = await tx.poultryMortalityEvent.create({
        data: {
          flockId: data.flockId,
          deadCount: data.deadCount,
          occurredAt: data.occurredAt,
          cause: data.cause,
          note: data.note,
        },
      })

      // If flock is READY_FOR_SALE on a chicken farm, mortality changes capacity
      const flock = await tx.poultryFlock.findUnique({
        where: { id: data.flockId },
        select: {
          farmId: true,
          status: true,
          farm: {
            select: {
              ownerId: true,
            },
          },
        },
      })

      if (flock && flock.status === "READY_FOR_SALE") {
        await this.recomputeFarmSellingCapacityFromFlocks(
          tx,
          flock.farmId,
          flock.farm.ownerId
        )
      }

      return event
    }, TX_OPTS)
  }

  public async addWeightEntry(data: AddPoultryWeightEntryData) {
    return db.$transaction(async (tx) => {
      const entry = await tx.poultryWeightEntry.create({
        data: {
          flockId: data.flockId,
          avgWeightKg: data.avgWeightKg,
          measuredAt: data.measuredAt,
          sampleCount: data.sampleCount,
          note: data.note,
        },
      })

      // Latest weight affects how much KG is available from a READY_FOR_SALE flock
      const flock = await tx.poultryFlock.findUnique({
        where: { id: data.flockId },
        select: {
          farmId: true,
          status: true,
          farm: {
            select: {
              ownerId: true,
            },
          },
        },
      })

      if (flock && flock.status === "READY_FOR_SALE") {
        await this.recomputeFarmSellingCapacityFromFlocks(
          tx,
          flock.farmId,
          flock.farm.ownerId
        )
      }

      return entry
    }, TX_OPTS)
  }

  public async closeFlock(data: ClosePoultryFlockData) {
    return db.$transaction(async (tx) => {
      const flock = await tx.poultryFlock.update({
        where: { id: data.flockId },
        data: {
          status: "SOLD_OUT",
          closedAt: data.closedAt ?? new Date(),
        },
      })

      // Once flock is SOLD_OUT, it should no longer contribute to farm selling capacity
      await this.recomputeFarmSellingCapacityFromFlocks(
        tx,
        flock.farmId,
        undefined
      )

      return flock
    }, TX_OPTS)
  }

  public async getFlockById(flockId: string) {
    return db.poultryFlock.findUnique({
      where: { id: flockId },
      select: { id: true, farmId: true },
    })
  }

  /**
   * Delete a flock and all related records (expenses, mortality, weights, sales, notes).
   * Offers linked to this flock have flockId set to null.
   * Recomputes farm selling capacity for ONE_TIME (chicken) farms.
   */
  public async deleteFlock(flockId: string) {
    return db.$transaction(async (tx) => {
      const flock = await tx.poultryFlock.findUnique({
        where: { id: flockId },
        select: {
          id: true,
          farmId: true,
          status: true,
          farm: {
            select: {
              ownerId: true,
              capacityMode: true,
              capacityUnit: true,
            },
          },
        },
      })

      if (!flock) {
        return null
      }

      await tx.poultryFlock.delete({
        where: { id: flockId },
      })

      if (
        flock.farm.capacityMode === "ONE_TIME" &&
        flock.farm.capacityUnit === "KG"
      ) {
        await this.recomputeFarmSellingCapacityFromFlocks(
          tx,
          flock.farmId,
          flock.farm.ownerId
        )
      }

      return { farmId: flock.farmId }
    }, TX_OPTS)
  }

  /** Flock with relations needed to compute alive count and latest weight for sync. */
  public async getFlockForSync(flockId: string) {
    return db.poultryFlock.findUnique({
      where: { id: flockId },
      include: {
        farm: {
          select: {
            id: true,
            capacityMode: true,
            capacityUnit: true,
            availableSellingCapacity: true,
            ownerId: true,
          },
        },
        mortalityEvents: {
          where: { cancelledAt: null },
          select: { deadCount: true },
        },
        sales: { select: { soldBirdCount: true } },
        weightEntries: {
          orderBy: { measuredAt: "desc" },
          take: 1,
          select: { avgWeightKg: true, measuredAt: true },
        },
      },
    })
  }

  public async getExpenseById(expenseId: string) {
    return db.poultryExpense.findUnique({
      where: { id: expenseId },
      select: { id: true, farmId: true, cancelledAt: true },
    })
  }

  public async getMortalityEventById(eventId: string) {
    return db.poultryMortalityEvent.findUnique({
      where: { id: eventId },
      select: { id: true, flockId: true, cancelledAt: true },
    })
  }

  public async cancelExpense(expenseId: string) {
    return db.poultryExpense.update({
      where: { id: expenseId },
      data: { cancelledAt: new Date() },
    })
  }

  public async cancelMortalityEvent(eventId: string) {
    return db.$transaction(async (tx) => {
      const event = await tx.poultryMortalityEvent.update({
        where: { id: eventId },
        data: { cancelledAt: new Date() },
        select: {
          id: true,
          flockId: true,
        },
      })

      const flock = await tx.poultryFlock.findUnique({
        where: { id: event.flockId },
        select: {
          farmId: true,
          status: true,
          farm: {
            select: {
              ownerId: true,
            },
          },
        },
      })

      if (flock && flock.status === "READY_FOR_SALE") {
        await this.recomputeFarmSellingCapacityFromFlocks(
          tx,
          flock.farmId,
          flock.farm.ownerId
        )
      }

      return event
    }, TX_OPTS)
  }

  public async markReadyForSale(data: MarkReadyForSaleData) {
    const now = data.readyForSaleAt ?? new Date()
    return db.$transaction(async (tx) => {
      await tx.poultryWeightEntry.create({
        data: {
          flockId: data.flockId,
          avgWeightKg: data.avgWeightKgOverride,
          measuredAt: now,
          sampleCount: 1,
        },
      })

      const flock = await tx.poultryFlock.update({
        where: { id: data.flockId },
        data: {
          status: "READY_FOR_SALE",
          readyForSaleAt: now,
        },
      })

      // Recompute farm selling capacity from all READY_FOR_SALE flocks
      await this.recomputeFarmSellingCapacityFromFlocks(
        tx,
        flock.farmId,
        data.updatedBy ?? undefined
      )

      return flock
    }, TX_OPTS)
  }

  public async addOutsideSale(data: AddOutsideSaleData) {
    const flock = await db.poultryFlock.findUnique({
      where: { id: data.flockId },
      include: {
        farm: {
          select: {
            id: true,
            capacityMode: true,
            capacityUnit: true,
            availableSellingCapacity: true,
            availableDailyCapacity: true,
            totalDailyCapacity: true,
            ownerId: true,
          },
        },
        weightEntries: {
          orderBy: { measuredAt: "desc" as const },
          take: 1,
          select: { avgWeightKg: true },
        },
      },
    })
    if (!flock) throw new Error("Flock not found")

    const soldAt = data.soldAt ?? new Date()
    return db.$transaction(async (tx) => {
      const sale = await tx.poultrySale.create({
        data: {
          farmId: flock.farmId,
          flockId: data.flockId,
          channel: "OUTSIDE",
          soldAt,
          soldKg: data.soldKg,
          soldBirdCount: data.soldBirdCount,
          totalAmount: data.totalAmount,
          remainingKgAfter: data.remainingKgAfter,
          remainingBirdsAfter: data.remainingBirdsAfter,
          note: data.note,
        },
      })

      if (data.markFlockSoldOut) {
        await tx.poultryFlock.update({
          where: { id: data.flockId },
          data: { status: "SOLD_OUT", closedAt: soldAt },
        })
      }

      const farm = flock.farm
      if (farm) {
        await this.recomputeFarmSellingCapacityFromFlocks(
          tx,
          farm.id,
          farm.ownerId
        )
      }

      return sale
    }, TX_OPTS)
  }

  public async addNote(data: CreatePoultryNoteData) {
    return db.poultryNote.create({
      data: {
        farmId: data.farmId,
        flockId: data.flockId,
        title: data.title,
        content: data.content,
      },
    })
  }

  public async updateNote(data: UpdatePoultryNoteData) {
    return db.poultryNote.update({
      where: { id: data.noteId },
      data: {
        title: data.title,
        content: data.content,
      },
    })
  }

  public async deleteNote(noteId: string) {
    return db.poultryNote.delete({
      where: { id: noteId },
    })
  }

  public async getNoteById(noteId: string) {
    return db.poultryNote.findUnique({
      where: { id: noteId },
      include: {
        farm: {
          select: {
            id: true,
            name: true,
          },
        },
        flock: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })
  }

  public async listNotes(args: ListPoultryNotesArgs) {
    const usePagination = args.page !== undefined && args.limit !== undefined
    const actualLimit = usePagination ? args.limit : undefined
    const actualPage = usePagination ? args.page : undefined
    const skip =
      usePagination && actualLimit && actualPage
        ? (actualPage - 1) * actualLimit
        : undefined

    const where = {
      farmId: args.farmId,
      ...(args.flockId ? { flockId: args.flockId } : {}),
    }

    const [totalCount, notes] = await db.$transaction([
      db.poultryNote.count({ where }),
      db.poultryNote.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: actualLimit,
        include: {
          farm: {
            select: {
              id: true,
              name: true,
            },
          },
          flock: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
    ])

    if (!usePagination || !actualLimit || !actualPage) {
      return {
        notes,
        totalCount,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
        page: 1,
        limit: totalCount,
      }
    }

    const totalPages = Math.max(1, Math.ceil(totalCount / actualLimit))
    const hasPreviousPage = actualPage > 1
    const hasNextPage = actualPage < totalPages

    return {
      notes,
      totalCount,
      totalPages,
      hasNextPage,
      hasPreviousPage,
      page: actualPage,
      limit: actualLimit,
    }
  }
}

export const farmManagementRepository = new FarmManagementRepository()
