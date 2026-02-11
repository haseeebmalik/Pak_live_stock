# Poultry Farm Management (Flocks/Batches) — Implementation Plan

## Why we’re building this

Today the platform supports:
- **Multiple farms per seller** (`Farm` model, owner-based access control).
- **Chicken farm capacity** used by the marketplace flow via `Farm.availableSellingCapacity` (ONE_TIME mode, unit `KG`) and tracked historically in `FarmCapacityUpdate`.

Poultry farmers also need **day-to-day flock management** (age tracking, expenses, mortality, notes, weight tracking, “ready for sale”) without making the marketplace/capacity system confusing.

This plan introduces a **Poultry Farm Management** module that:
- Lives **under each existing farm** (so multi-farm is naturally supported).
- Keeps farmer workflows **simple and fast**.
- Optionally **syncs sale-ready live weight** into the farm’s selling capacity (without breaking order-based deductions).

---

## Goals (MVP)

- **Per farm, manage multiple flocks/batches** (e.g. “Batch Jan-2026”).
- **Age tracking** based on:
  - When chicks were placed in the farm (“placed date”), and
  - How old they already were at placement (“initial age in days”).
- **Expenses** with simple categories (feed, medicine, labour, electricity, wood, etc.) + notes.
- **Mortality updates** at any time (log events; always keep a correct “alive count”).
- **Sales + revenue tracking (per flock)**:
  - If sold via **Vitofarms**, system can **auto-calculate revenue** from delivered orders (once the order is linked/allocated to a flock).
  - If sold **outside Vitofarms**, farmer can add a sale record with **sold KG**, **amount**, and optional **remaining KG / remaining birds** for easy tracking.
  - Show **profit** \(revenue - expenses\) for each flock and overall farm poultry dashboard.
- **Notes** (farm or flock notes).
- **Weight tracking** (avg weight per chick using sample size).
- **Mark flock ready for sale** and record weight.
- **Optional one-way sync**: “Update marketplace selling capacity from ready flock weight” (uses existing `farm.update` capacity adjustment + `FarmCapacityUpdate` history).

## Non-goals (MVP)

- Per-bird tracking (IDs for each chick) — too complex/heavy for typical farmers.
- Full accounting ledger / invoices / vendor management.
- Automatic feed conversion ratio or complex analytics (can be Phase 2).
- Auto-recomputing `Farm.availableSellingCapacity` every time flock data changes (would conflict with order-based decrements).

---

## Where it integrates in the current system

### Existing building blocks we will reuse

- **Farm ownership & roles**:
  - Farm APIs are protected and check owner/admin permissions (see `packages/api/src/routers/farm/service/farm.service.ts`).
  - Only `SELLER`/`ADMIN` can manage farms.
- **Farm pages**:
  - Seller has `/seller/farms/[farmId]` and a rich `FarmDetailView` UI in dashboard.
- **Capacity update mechanism**:
  - `FarmCapacityUpdate` already records changes with reason/type and is used for historical queries.

### Integration principle (important)

We do **not** want flock management to fight the farm capacity logic.

So:
- Flock readiness/weights are **source-of-truth for farm operations**.
- Farm selling capacity remains **source-of-truth for orders**.
- We provide a clear explicit action:
  - “**Update farm capacity from flock**” (one-way, user initiated).
  - This action uses the existing `farm.update` mutation with `capacityAdjustment` (or a new dedicated procedure) so order deductions remain consistent after the update.

---

## Three selling scenarios (schema + implementation)

The system must support three ways a seller can sell, while keeping the process easy to manage.

| Scenario | Flow | Schema support | API / flow status |
|----------|------|----------------|-------------------|
| **1. Capacity only (no flock)** | Seller updates `Farm.availableSellingCapacity` manually. On order confirm, capacity is auto-decremented. | Yes: Farm, FarmCapacityUpdate, order flow | **Done**: farm update (direct value or capacityAdjustment), order accept decrements capacity, cancellation restores it. |
| **2. Flock → ready for sale → auto capacity → order confirm → auto reduce** | Seller uses flock, marks it Ready for sale, then explicitly updates **farm capacity** from flock (estimated kg). Orders consume that capacity; on confirm farm capacity is auto-reduced. Optionally link delivered order to flock for revenue. | Yes: PoultryFlock.status (READY_FOR_SALE), PoultryWeightEntry, Farm, FarmCapacityUpdate, PoultrySale (VITOFARMS, orderId) | **Done**: `markReadyForSale`, `syncFarmCapacityFromFlock` (INCREMENT or SET). Order confirm already decrements farm capacity. Optional: link order to flock on delivery (later). |
| **3. Flock + sell outside Vitofarms** | Seller uses flock, sells outside platform. Manually adds outside sale (amount, kg sold, optional remaining kg/birds), then marks flock SOLD_OUT. | Yes: PoultryFlock.status (SOLD_OUT), PoultrySale (OUTSIDE, soldKg, totalAmount, remainingKgAfter, remainingBirdsAfter) | **Done**: `addOutsideSale` with optional `markFlockSoldOut`. `closeFlock` (SOLD_OUT) exists. |

**Summary**

- **Schema**: Supports all three scenarios. No schema change required.
- **Scenario 1**: Fully supported today (farm update + order flow).
- **Scenario 2**: Add `markReadyForSale` and a "sync capacity from flock" action; order flow already reduces capacity.
- **Scenario 3**: Add `addOutsideSale`; keep `closeFlock` separate or combine in one UI step.

**Easy process for users**

1. **Capacity-only sellers**: One place to update capacity (existing farm edit); no flocks needed.
2. **Flock + Vitofarms**: Create flock → add weights → Mark ready for sale → Update **farm capacity** from this flock (one button) → receive orders → farm capacity auto-reduces on confirm; optionally Link order to flock after delivery for revenue.
3. **Flock + outside sale**: Create flock → manage as needed → Add outside sale (kg + amount + optional remaining) → Mark flock sold out (or one combined "Record sale and mark sold out" in UI).

---

## User experience (UX) — simple screens, minimal typing

### Entry point

From seller farm detail page:
- Add a new card or tab: **“Poultry Management”** (only for `Farm.type === CHICKEN`).
- Route proposal:
  - `apps/dashboard/src/app/[locale]/(dashboard)/seller/farms/[farmId]/poultry/page.tsx`

### Screen 1: Poultry Dashboard (per farm)

**Top summary** (big numbers, farmer-friendly):
- Current active flocks (count)
- Total chicks placed (sum of active flocks)
- Total mortality (sum)
- Alive now (sum)
- Total expenses this week/month (sum)
- Total revenue this week/month (sum)
- Profit this week/month (revenue - expenses)
- Latest avg weight (per flock + optionally total)

**Flock list** (cards):
- Flock name
- Days onward (age)
- Alive / placed
- Mortality
- Latest avg weight
- Revenue / Expense / Profit (compact)
- Status badge: `ACTIVE`, `READY_FOR_SALE`, `SOLD_OUT`
- Quick actions:
  - Add Expense
  - Add Mortality
  - Add Weight
  - Notes
  - Mark Ready for Sale
  - Add Sale

### Screen 2: Flock Detail (per flock)

Tabs (keep it consistent with your current dashboard patterns):
- **Overview**
  - Age calculation display (Placed date + initial age)
  - Alive / mortality
  - Weight chart (simple line chart later; MVP can be list)
  - “Ready for sale” section
  - Button: “Update farm capacity” (optional)
- **Sales & Revenue**
  - Sales list (Vitofarms + Outside)
  - Quick add outside sale
  - Revenue totals + profit summary
  - “Link Vitofarms order to this flock” (if needed)
- **Expenses**
  - Filters by category + date range
  - Add expense dialog
  - Totals by category
- **Mortality**
  - Add mortality event (dead today + optional cause)
  - History list
- **Weights**
  - Add weight entry (avg weight + sample count)
  - History list
- **Notes**
  - List + add note

### Simplifications for farmers (critical)

- Inputs should default to **today**.
- Use **dialog-based** quick add for Expense/Mortality/Weight.
- Show **computed totals** prominently so farmers trust the system.
- Allow corrections by recording a new event (don’t edit history by default).

---

## Calculations (MVP)

### 1) Days onward / chick age

We need:
- `placedAt`: date chicks entered the farm
- `initialAgeDays`: how old the chicks were at `placedAt` (0 for day-old chicks)

Computed:
- `daysSincePlaced = differenceInCalendarDays(today, placedAt)`
- `currentAgeDays = initialAgeDays + daysSincePlaced`

Notes:
- Use **calendar day difference** (not hours) to avoid timezone confusion.
- Display as:
  - “Age: 21 days” (and optionally “Day 21”)

### 2) Mortality + alive count

Per flock:
- `totalDeaths = sum(PoultryMortalityEvent.deadCount)`
- `aliveNow = initialChickCount - totalDeaths - totalSoldBirds - totalRemovedBirds`

MVP:
- We track **mortality** always.
- For sales we support both:
  - **sold KG** (common in market), and
  - optional **sold bird count** (if farmer knows it).
- Because Vitofarms orders are currently KG-based at farm level, sold bird count is optional.

Validation:
- Prevent `totalDeaths > initialChickCount` by rejecting new mortality events that exceed remaining alive.
- If a sale includes `soldBirdCount`, prevent selling more birds than remaining alive.

### 3) Weight

We store weight entries:
- `avgWeightKgPerChick`
- `sampleCount`
- `measuredAt`

Computed:
- `latestAvgWeightKg = latest entry by measuredAt`
- `estimatedLiveWeightKg = aliveNow * latestAvgWeightKg` (if latest exists)

### 4) “Ready for sale” and farm capacity sync

When user marks flock ready for sale:
- Require at least one weight entry OR require entering avg weight at that moment.

Optional action: “Update marketplace selling capacity”
- Compute `estimatedReadyKg` (from aliveNow * latestAvgWeightKg)
- Apply **explicit adjustment** to `Farm.availableSellingCapacity` via existing capacity update mechanism:
  - Option A (safer): set a target by calculating difference and using `capacityAdjustment`
  - Option B: create a dedicated procedure `farm.setSellingCapacityFromPoultry` that writes the value and logs `FarmCapacityUpdate`

We should keep the UX crystal clear:
- “This updates capacity used for orders. Orders may reduce it later.”

### 5) Revenue / profit / remaining (per flock)

We store:
- Expenses: sum of `PoultryExpense.amount`
- Sales: sum of `PoultrySale.totalAmount` (PKR)

Computed:
- `totalExpense = sum(expenses.amount)`
- `totalRevenue = sum(sales.totalAmount)`
- `profit = totalRevenue - totalExpense`

Remaining:
- If farmer records `soldBirdCount`, we compute:
  - `remainingBirds = aliveNow` (derived)
- For KG remaining, we compute in this order (best UX / least confusion):
  1) If latest sale has `remainingKgAfter`, use it (farmer-confirmed remaining)
  2) Else if latest weight exists: `estimatedKgNow = aliveNow * latestAvgWeightKg`
     - `remainingKg = max(estimatedKgNow - totalSoldKg, 0)`
  3) Else: show “Add weight to estimate remaining KG”

---

## Data model (Prisma) — proposed DB changes

All new tables link to existing `Farm` so multi-farm works naturally.

### New enums

- `PoultryFlockStatus`
  - `ACTIVE`
  - `READY_FOR_SALE`
  - `SOLD_OUT`

- `PoultryExpenseCategory`
  - `FEED`
  - `MEDICINE`
  - `WOOD`
  - `LABOUR`
  - `ELECTRICITY`
  - `WATER`
  - `VACCINE`
  - `TRANSPORT`
  - `RENT`
  - `OTHER`

- `PoultrySaleChannel`
  - `VITOFARMS` (sold via platform orders)
  - `OUTSIDE` (sold outside platform)
  - `ADJUSTMENT` (manual correction, optional)

### New models (MVP)

Add these to `packages/db/prisma/schema.prisma`.

```prisma
enum PoultryFlockStatus {
  ACTIVE
  READY_FOR_SALE
  SOLD_OUT
}

enum PoultryExpenseCategory {
  FEED
  MEDICINE
  WOOD
  LABOUR
  ELECTRICITY
  WATER
  VACCINE
  TRANSPORT
  RENT
  OTHER
}

enum PoultrySaleChannel {
  VITOFARMS
  OUTSIDE
  ADJUSTMENT
}

model PoultryFlock {
  id               String             @id @default(cuid())
  farmId           String
  name             String
  placedAt         DateTime           // when chicks were placed in farm
  initialAgeDays   Int                @default(0) // age of chicks at placement
  initialChickCount Int

  status           PoultryFlockStatus @default(ACTIVE)
  readyForSaleAt   DateTime?
  closedAt         DateTime?

  // Optional quick fields (MVP-friendly)
  breed            String?
  supplier         String?
  note             String?

  createdAt        DateTime           @default(now())
  updatedAt        DateTime           @updatedAt

  farm             Farm               @relation(fields: [farmId], references: [id], onDelete: Cascade)
  expenses         PoultryExpense[]
  mortalityEvents  PoultryMortalityEvent[]
  weightEntries    PoultryWeightEntry[]
  sales            PoultrySale[]
  notes            PoultryNote[]

  @@index([farmId, status])
  @@index([farmId, placedAt])
}

model PoultryExpense {
  id           String                 @id @default(cuid())
  farmId       String
  flockId      String?                // optional to allow farm-level overhead expenses
  category     PoultryExpenseCategory
  customCategory String?              // only if category=OTHER
  amount       Decimal                @db.Decimal(18, 2)
  occurredAt   DateTime               @default(now())
  description  String?

  // Optional fields for better reporting (still simple)
  quantity     Decimal?               @db.Decimal(18, 3)
  unit         String?
  vendor       String?

  createdAt    DateTime               @default(now())
  updatedAt    DateTime               @updatedAt

  farm         Farm                   @relation(fields: [farmId], references: [id], onDelete: Cascade)
  flock        PoultryFlock?          @relation(fields: [flockId], references: [id], onDelete: Cascade)

  @@index([farmId, occurredAt])
  @@index([flockId, occurredAt])
  @@index([farmId, category, occurredAt])
}

model PoultryMortalityEvent {
  id          String        @id @default(cuid())
  flockId     String
  occurredAt  DateTime      @default(now())
  deadCount   Int
  cause       String?
  note        String?

  createdAt   DateTime      @default(now())

  flock       PoultryFlock  @relation(fields: [flockId], references: [id], onDelete: Cascade)

  @@index([flockId, occurredAt])
}

model PoultryWeightEntry {
  id            String        @id @default(cuid())
  flockId       String
  measuredAt    DateTime      @default(now())
  avgWeightKg   Decimal       @db.Decimal(18, 3) // avg weight per chick
  sampleCount   Int           @default(1)
  note          String?

  createdAt     DateTime      @default(now())

  flock         PoultryFlock  @relation(fields: [flockId], references: [id], onDelete: Cascade)

  @@index([flockId, measuredAt])
}

model PoultrySale {
  id                    String            @id @default(cuid())
  farmId                String
  flockId               String
  channel               PoultrySaleChannel

  soldAt                DateTime          @default(now())

  // Quantity can be tracked by KG and/or birds.
  // For Vitofarms orders, KG is expected; bird count may be unknown.
  soldKg                Decimal?          @db.Decimal(18, 3)
  soldBirdCount         Int?

  // Money
  totalAmount           Decimal           @db.Decimal(18, 2) // PKR

  // Optional "after sale" snapshots to make remaining tracking easy for farmers.
  remainingKgAfter      Decimal?          @db.Decimal(18, 3)
  remainingBirdsAfter   Int?

  note                  String?

  // Optional link to platform Order (when channel=VITOFARMS)
  orderId               String?

  createdAt             DateTime          @default(now())
  updatedAt             DateTime          @updatedAt

  farm                  Farm              @relation(fields: [farmId], references: [id], onDelete: Cascade)
  flock                 PoultryFlock      @relation(fields: [flockId], references: [id], onDelete: Cascade)
  order                 Order?            @relation(fields: [orderId], references: [id], onDelete: SetNull)

  @@index([farmId, soldAt])
  @@index([flockId, soldAt])
  @@index([orderId])
  @@index([farmId, channel, soldAt])
}

model PoultryNote {
  id          String        @id @default(cuid())
  farmId      String
  flockId     String?
  title       String?
  content     String

  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  farm        Farm          @relation(fields: [farmId], references: [id], onDelete: Cascade)
  flock       PoultryFlock? @relation(fields: [flockId], references: [id], onDelete: Cascade)

  @@index([farmId, createdAt])
  @@index([flockId, createdAt])
}
```

### Why expenses link to both `Farm` and optional `Flock`

Farmers often have:
- Batch-specific expenses (feed for one flock)
- Farm overhead (electricity shared across flocks)

So we store:
- Required `farmId`
- Optional `flockId`

---

## API design (tRPC) — proposed new router

We keep the existing `farmRouter` as-is and add a new router:
- `packages/api/src/routers/poultry/poultry.router.ts`

Add to `packages/api/src/root.ts`:
- `poultry: poultryRouter`

### Authorization rules

Every procedure:
- Requires login (`protectedProcedure`)
- Requires role `SELLER` or `ADMIN`
- Must verify farm ownership (unless admin) using existing `farmRepository.checkFarmOwnership(farmId, userId)`

### Procedures (MVP)

- **Flocks**
  - `poultry.listFlocks({ farmId })`
  - `poultry.createFlock({ farmId, name, placedAt, initialAgeDays, initialChickCount, breed?, supplier?, note? })`
  - `poultry.getFlockDetail({ flockId })` (includes latest derived metrics)
  - `poultry.markReadyForSale({ flockId, readyForSaleAt?, avgWeightKgOverride? })`
  - `poultry.closeFlock({ flockId, closedAt? })`

- **Sales & Revenue**
  - `poultry.addOutsideSale({ flockId, soldAt?, soldKg, totalAmount, soldBirdCount?, remainingKgAfter?, remainingBirdsAfter?, note? })`
  - `poultry.listSales({ farmId?, flockId?, channel?, fromDate?, toDate? })`
  - `poultry.getRevenueSummary({ farmId?, flockId?, fromDate?, toDate? })` (revenue, expenses, profit, totals)
  - `poultry.linkVitofarmsOrderToFlock({ orderId, flockId })`
    - Creates a `PoultrySale` with `channel=VITOFARMS` **when the order is delivered**
    - (or creates it immediately if already delivered)
    - Uses `Order.totalAmount` and `Order.quantity` (KG) for `soldKg`

- **Mortality**
  - `poultry.addMortalityEvent({ flockId, occurredAt?, deadCount, cause?, note? })`
  - `poultry.listMortalityEvents({ flockId, fromDate?, toDate? })`

- **Weights**
  - `poultry.addWeightEntry({ flockId, measuredAt?, avgWeightKg, sampleCount?, note? })`
  - `poultry.listWeightEntries({ flockId })`

- **Expenses**
  - `poultry.addExpense({ farmId, flockId?, category, customCategory?, amount, occurredAt?, description?, quantity?, unit?, vendor? })`
  - `poultry.listExpenses({ farmId, flockId?, category?, fromDate?, toDate? })`
  - `poultry.getExpenseSummary({ farmId, flockId?, fromDate?, toDate? })` (totals by category)

- **Notes**
  - `poultry.addNote({ farmId, flockId?, title?, content })`
  - `poultry.listNotes({ farmId, flockId? })`

### Optional integration procedure (recommended)

To avoid tricky client-side math when syncing capacity:
- `farmManagement.syncFarmCapacityFromFlock({ flockId, mode: "SET" | "INCREMENT" })`

Implementation:
- Computes aliveNow + latestAvgWeightKg server-side
- Writes a `FarmCapacityUpdate` with a clear `updateReason` like:
  - `"POULTRY_SYNC: flockId=..."`

---

## UI implementation (dashboard)

### Routes

- Farm-level poultry dashboard:
  - `apps/dashboard/src/app/[locale]/(dashboard)/seller/farms/[farmId]/poultry/page.tsx`
- Flock detail:
  - `apps/dashboard/src/app/[locale]/(dashboard)/seller/farms/[farmId]/poultry/[flockId]/page.tsx`

### Navigation

- Add link/button from `FarmDetailView` (or in farm detail header) to “Poultry Management”
- Keep it **inside the farm context** to avoid confusion for multi-farm sellers.

### Components (MVP)

- `PoultryDashboard.tsx`
  - Summary cards
  - Flock cards list
  - “Create flock” dialog
- `FlockDetail.tsx`
  - Tabs: Overview / Sales & Revenue / Expenses / Mortality / Weight / Notes
- Dialog components
  - `AddExpenseDialog`
  - `AddMortalityDialog`
  - `AddWeightDialog`
  - `MarkReadyForSaleDialog`
  - `AddOutsideSaleDialog`
  - `LinkVitofarmsOrderDialog`

### i18n

Add namespaces and keys similar to existing farm pages:
- `poultry`
- `poultryFlock`
- `poultryExpense`
- `poultryMortality`
- `poultryWeight`

---

## Migration plan

1. **Add Prisma enums/models** (above) in `packages/db/prisma/schema.prisma`.
2. Run Prisma migration (new tables only; no backfill needed).
3. Add API router + validations (zod schemas in `packages/validations`).
4. Add dashboard pages/components and wire up with tRPC.
5. Add optional capacity sync procedure + UI CTA.

---

## Rollout & safety

- Feature-gate in UI to `Farm.type === "CHICKEN"` (MVP).
- Optional environment flag for gradual rollout:
  - `NEXT_PUBLIC_POULTRY_MANAGEMENT_ENABLED=true`
- Keep capacity sync **explicit** and well-explained.

---

## Phase 2 ideas (after MVP)

- Auto-linking orders to flocks during offer acceptance / order confirmation (even less manual work)
- Deeper analytics: per-day weight gain curve, mortality trend, expense breakdown charts
- Feed consumption + FCR, per-day performance metrics
- Simple reminders (vaccines, weight checks)
- Charts (expenses over time, mortality trend, weight gain curve)

