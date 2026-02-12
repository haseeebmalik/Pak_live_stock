/*eslint-disable import/order, sort-imports, react/jsx-sort-props, max-lines, @typescript-eslint/no-unnecessary-condition*/
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { Switch } from "@package/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@package/ui/table"
import { useToast } from "@package/ui/toast"
import {
  ChevronLeft,
  ChevronRight,
  Edit,
  Feather,
  LayoutDashboard,
  Plus,
  Search,
  X,
} from "lucide-react"

import { useEffect, useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { useRouter } from "next/navigation"

import { useLocale } from "@/hooks/useLocale"
import { flockAgeDays } from "@/lib/flockAgeUtils"
import { formatDateConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"

type FarmManagementDashboardProps = {
  farmId: string
}

// Mobile-first farm management dashboard (currently poultry flocks only).
export function FarmManagementDashboard({
  farmId,
}: FarmManagementDashboardProps) {
  const { t } = useTranslation("farmManagement")
  const { toast } = useToast()
  const router = useRouter()
  const { locale } = useLocale()
  const nameFilterInputId = useId()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [newName, setNewName] = useState("")
  const [newCount, setNewCount] = useState<number | "">("")
  const [newAgeDays, setNewAgeDays] = useState<number | "">(0)
  const [newPerChickPrice, setNewPerChickPrice] = useState<number | "">("")
  const [newPlacedAt, setNewPlacedAt] = useState(() => {
    const d = new Date()
    return d.toISOString().slice(0, 10)
  })
  const [markReadyOnCreate, setMarkReadyOnCreate] = useState(false)
  const [newEstimatedWeightKg, setNewEstimatedWeightKg] = useState<number | "">(
    ""
  )

  const utils = api.useUtils()

  const flocksPerPage = 10
  const [currentPage, setCurrentPage] = useState(1)
  const [nameFilter, setNameFilter] = useState("")
  const [debouncedNameFilter, setDebouncedNameFilter] = useState("")

  // Debounce name filter to avoid API calls on every keystroke (orders page pattern)
  useEffect(() => {
    if (nameFilter.trim() === "") {
      setDebouncedNameFilter("")
      return
    }

    const tId = setTimeout(() => {
      setDebouncedNameFilter(nameFilter.trim())
    }, 600)

    return () => clearTimeout(tId)
  }, [nameFilter])

  const { data: flocksData, isLoading } =
    api.farmManagement.listFlocks.useQuery(
      {
        farmId,
        page: currentPage,
        limit: flocksPerPage,
        search: debouncedNameFilter || undefined,
      },
      {
        placeholderData: (prev) => prev,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
      }
    )

  const flocks = flocksData?.flocks ?? []
  const totalCount = flocksData?.totalCount ?? 0
  const totalPages = flocksData?.totalPages ?? 1
  const hasNextPage = flocksData?.hasNextPage ?? false
  const hasPreviousPage = flocksData?.hasPreviousPage ?? false

  const createFlockMutation = api.farmManagement.createFlock.useMutation({
    onSuccess: async (_, variables) => {
      await utils.farmManagement.listFlocks.invalidate()
      setIsCreateOpen(false)
      setNewName("")
      setNewCount("")
      setNewAgeDays(0)
      setNewPerChickPrice("")
      setMarkReadyOnCreate(false)
      setNewEstimatedWeightKg("")
      const d = new Date()
      setNewPlacedAt(d.toISOString().slice(0, 10))
      const wasMarkedReady = variables.markReadyForSale === true
      toast({
        title: t("toast.flockCreated", "Flock created"),
        description: wasMarkedReady
          ? t(
              "toast.flockCreatedReadyDescription",
              "Your new flock has been added, marked ready for sale, and your farm selling capacity has been updated."
            )
          : t(
              "toast.flockCreatedDescription",
              "Your new flock has been added."
            ),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description:
          err.message || t("toast.errorDescription", "Something went wrong."),
        variant: "destructive",
      })
    },
  })

  return (
    <div className="space-y-6">
      {/* Calm header (brand accent only) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LayoutDashboard className="size-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              {t("header.title", "Farm management")}
            </h1>
            <p className="text-sm text-slate-600">
              {t(
                "header.subtitle",
                "Track each flock’s age, mortality, expenses, and profit."
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="lg"
            className="h-11 rounded-xl border-slate-300 px-5 text-sm font-semibold"
            onClick={() =>
              router.push(`/${locale}/seller/farms/${farmId}/edit`)
            }
          >
            <Edit className="mr-2 size-4" />
            {t("actions.editFarm", "Edit Farm")}
          </Button>
          <Button
            size="lg"
            className="h-11 rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="mr-2 size-4" />
            {t("actions.addFlock", "Add flock")}
          </Button>
        </div>
      </div>

      {/* Flock list: single card with search, table, and pagination */}
      <Card className="rounded-2xl border-slate-200/80 shadow-sm overflow-hidden">
        <CardHeader className="border-b border-slate-100 bg-slate-50/50 pb-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-lg font-semibold text-slate-900">
              {t("flocks.title", "Flocks")}
            </CardTitle>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="relative flex-1 sm:min-w-[220px]">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id={nameFilterInputId}
                  value={nameFilter}
                  onChange={(e) => {
                    setNameFilter(e.target.value)
                    setCurrentPage(1)
                  }}
                  placeholder={t(
                    "flocks.filters.namePlaceholder",
                    "Search flocks…"
                  )}
                  aria-label={t("flocks.filters.name", "Filter by name")}
                  className="h-10 rounded-xl border-slate-200 bg-white pl-9 pr-4 text-sm placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-orange-500/20"
                />
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span>
                  {t("pagination.showingOf", {
                    count: flocks.length,
                    total: totalCount,
                    defaultValue: `Showing ${flocks.length} of ${totalCount}`,
                  })}
                </span>
                <span className="font-medium text-slate-600">
                  {t("pagination.pageOf", {
                    current: currentPage,
                    total: totalPages,
                    defaultValue: `Page ${currentPage} of ${totalPages}`,
                  })}
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        {!flocksData && isLoading && (
          <div className="flex min-h-[280px] items-center justify-center">
            <div className="size-9 animate-spin rounded-full border-2 border-slate-200 border-t-orange-500" />
          </div>
        )}

        {flocksData && flocks.length === 0 && (
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
              <Feather className="size-7" />
            </div>
            <div className="max-w-sm space-y-1">
              <p className="text-base font-semibold text-slate-900">
                {t("empty.noFlocksTitle", "No flocks added yet")}
              </p>
              <p className="text-sm text-slate-600">
                {t(
                  "empty.noFlocksDescription",
                  "Add your first flock to start tracking updates."
                )}
              </p>
            </div>
            <Button
              size="lg"
              className="mt-1 h-11 rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus className="mr-2 size-4" />
              {t("actions.createFirstFlock", "Create flock")}
            </Button>
          </CardContent>
        )}

        {!!flocksData?.flocks?.length && (
          <>
            <div className="overflow-x-auto px-4 py-4 sm:px-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-slate-100 bg-slate-50/80 hover:bg-slate-50/80">
                    <TableHead className="h-11 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      {t("table.name", "Name")}
                    </TableHead>
                    <TableHead className="hidden h-11 text-xs font-semibold uppercase tracking-wider text-slate-600 sm:table-cell">
                      {t("table.age", "Age")}
                    </TableHead>
                    <TableHead className="h-11 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                      {t("table.alive", "Alive")}
                    </TableHead>
                    <TableHead className="h-11 w-[120px] text-right text-xs font-semibold uppercase tracking-wider text-slate-600 sm:w-[140px]">
                      {t("table.actions", "Actions")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {flocks.map((flock) => {
                    const deaths = flock.mortalityEvents.reduce(
                      (sum, ev) => sum + ev.deadCount,
                      0
                    )
                    const soldChicks = flock.sales.reduce(
                      (sum, s) => sum + (s.soldBirdCount ?? 0),
                      0
                    )
                    const alive = Math.max(
                      flock.initialChickCount - deaths - soldChicks,
                      0
                    )
                    const ageDays = flockAgeDays(
                      flock.placedAt,
                      flock.initialAgeDays
                    )

                    const statusBadge = {
                      ACTIVE:
                        "border-emerald-200 bg-emerald-50 text-emerald-800",
                      READY_FOR_SALE:
                        "border-blue-200 bg-blue-50 text-blue-700",
                      SOLD_OUT: "border-slate-200 bg-slate-100 text-slate-600",
                    } as const
                    const statusLabel: Record<string, string> = {
                      ACTIVE: t("status.ACTIVE", "Active"),
                      READY_FOR_SALE: t(
                        "status.READY_FOR_SALE",
                        "Ready for sale"
                      ),
                      SOLD_OUT: t("status.SOLD_OUT", "Sold out"),
                    }

                    return (
                      <TableRow
                        key={flock.id}
                        className="border-b border-slate-100 transition-colors hover:bg-slate-50/60"
                      >
                        <TableCell className="align-top py-4">
                          <div className="space-y-1.5">
                            <p className="font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-none">
                              {flock.name}
                            </p>
                            <div className="space-y-1">
                              <span
                                className={`inline-flex shrink-0 items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                                  statusBadge[
                                    flock.status as keyof typeof statusBadge
                                  ]
                                }`}
                              >
                                {statusLabel[flock.status] ?? flock.status}
                              </span>
                              <span className="block text-xs text-slate-500">
                                {t("table.placed", "Placed")}:{" "}
                                {flock.initialChickCount.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="hidden align-top py-4 text-sm text-slate-600 sm:table-cell">
                          {ageDays} {t("flock.days", "days")}
                        </TableCell>

                        <TableCell className="align-top py-4 text-right">
                          <span className="font-semibold tabular-nums text-emerald-700">
                            {alive.toLocaleString()}
                          </span>
                        </TableCell>

                        <TableCell className="align-top py-4 text-right">
                          <Button
                            size="sm"
                            className="h-9 rounded-lg border-orange-200 bg-orange-50 px-4 font-medium text-orange-700 shadow-sm hover:bg-orange-100 hover:text-orange-800"
                            onClick={() => {
                              router.push(
                                `/${locale}/seller/farms/${farmId}/management/${flock.id}`
                              )
                            }}
                          >
                            {t("actions.manage", "Manage")}
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  {t("pagination.showingRangeOf", {
                    from: (currentPage - 1) * flocksPerPage + 1,
                    to: Math.min(currentPage * flocksPerPage, totalCount),
                    total: totalCount,
                    defaultValue: `Showing ${(currentPage - 1) * flocksPerPage + 1}-${Math.min(
                      currentPage * flocksPerPage,
                      totalCount
                    )} of ${totalCount}`,
                  })}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    disabled={!hasPreviousPage}
                    size="sm"
                    variant="outline"
                    className="h-9 w-9 rounded-lg border-slate-200 p-0 hover:bg-slate-100"
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <span className="min-w-[80px] px-3 py-1.5 text-center text-sm font-medium text-slate-600">
                    {currentPage} / {totalPages}
                  </span>
                  <Button
                    disabled={!hasNextPage}
                    size="sm"
                    variant="outline"
                    className="h-9 w-9 rounded-lg border-slate-200 p-0 hover:bg-slate-100"
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader className="pb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-orange-600 text-white">
                <Feather className="size-6" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-slate-900">
                  {t("create.title", "Create flock (batch)")}
                </DialogTitle>
                <p className="text-sm text-slate-600 mt-1">
                  {t("create.subtitle", "Add a new flock to start tracking")}
                </p>
              </div>
            </div>
          </DialogHeader>
          <div className="space-y-6 py-2">
            <div className="space-y-2">
              <Label
                htmlFor="flock-name"
                className="text-sm font-medium text-slate-700"
              >
                {t("create.nameLabel", "Flock name")}
              </Label>
              <Input
                id="flock-name"
                className="h-12 text-base rounded-lg border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder={t("create.namePlaceholder", "e.g. Jan-2026 batch")}
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="flock-count"
                className="text-sm font-medium text-slate-700"
              >
                {t("create.countLabel", "Number of chicks placed")}
              </Label>
              <Input
                id="flock-count"
                className="h-12 text-base rounded-lg border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                type="number"
                min={1}
                value={newCount === "" ? "" : newCount}
                onChange={(e) => {
                  const v = e.target.value
                  setNewCount(v === "" ? "" : Number(v))
                }}
                placeholder="500"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="flock-per-chick-price"
                className="text-sm font-medium text-slate-700"
              >
                {t("create.perChickPriceLabel", "Per chick price (PKR)")}
              </Label>
              <Input
                id="flock-per-chick-price"
                className="h-12  text-base rounded-lg border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                type="number"
                min={0}
                step={0.01}
                value={newPerChickPrice === "" ? "" : newPerChickPrice}
                onChange={(e) => {
                  const v = e.target.value
                  setNewPerChickPrice(v === "" ? "" : Number(v))
                }}
                placeholder={t("create.perChickPricePlaceholder", "e.g. 120")}
              />

              {typeof newCount === "number" &&
                newCount > 0 &&
                typeof newPerChickPrice === "number" &&
                newPerChickPrice > 0 && (
                  <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50/80 px-4 py-3">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {t("create.totalChickCost", "Total chick cost")}
                    </p>
                    <p className="mt-0.5 text-xl font-bold text-slate-900">
                      PKR {(newCount * newPerChickPrice).toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {t(
                        "create.recordedOnCreate",
                        "Recorded as CHICKS expense when you create the flock"
                      )}
                    </p>
                  </div>
                )}
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="flock-age-days"
                className="text-sm font-medium text-slate-700"
              >
                {t("create.chickAgeDaysLabel", "Chicks age today (in days)")}
              </Label>
              <Input
                id="flock-age-days"
                className="h-12 text-base rounded-lg border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                type="number"
                min={0}
                max={730}
                value={newAgeDays === "" ? "" : newAgeDays}
                onChange={(e) => {
                  const v = e.target.value
                  const num = v === "" ? "" : Number(v)
                  setNewAgeDays(num)
                  if (typeof num === "number" && num < 40)
                    setMarkReadyOnCreate(false)
                }}
                placeholder="0"
              />
              <p className="text-sm text-slate-500" aria-live="polite">
                {t("create.todayDateLabel", "Today's date")}:{" "}
                <span className="font-medium text-slate-700">
                  {formatDateConsistent(new Date().toISOString())}
                </span>
              </p>

              {typeof newAgeDays === "number" && newAgeDays >= 40 && (
                <>
                  <div className="mt-4 flex flex-col gap-2 rounded-xl border border-blue-200 bg-blue-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-slate-900">
                        {t("create.markReadyLabel", "Mark as ready for sale")}
                      </span>
                      <span className="text-xs text-slate-500">
                        {t(
                          "create.markReadyHint",
                          "List this flock for sale now. We’ll update your farm selling capacity using the weight below so you can sell on the platform."
                        )}
                      </span>
                    </div>
                    <Switch
                      checked={markReadyOnCreate}
                      onCheckedChange={(checked) => {
                        setMarkReadyOnCreate(checked)
                        if (!checked) setNewEstimatedWeightKg("")
                      }}
                      aria-label={t(
                        "create.markReadyLabel",
                        "Mark as ready for sale"
                      )}
                    />
                  </div>
                  {markReadyOnCreate && (
                    <div className="mt-3 space-y-2">
                      <Label
                        htmlFor="flock-estimated-weight"
                        className="text-sm font-medium text-slate-700"
                      >
                        {t(
                          "create.estimatedWeightLabel",
                          "Average weight per chick (kg)"
                        )}
                      </Label>
                      <Input
                        id="flock-estimated-weight"
                        className="h-12 text-base rounded-lg border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                        type="number"
                        min={0}
                        step={0.01}
                        value={
                          newEstimatedWeightKg === ""
                            ? ""
                            : newEstimatedWeightKg
                        }
                        onChange={(e) => {
                          const v = e.target.value
                          setNewEstimatedWeightKg(v === "" ? "" : Number(v))
                        }}
                        placeholder={t(
                          "create.estimatedWeightPlaceholder",
                          "e.g. 2.5"
                        )}
                      />
                      <p className="text-xs text-slate-500">
                        {t(
                          "create.estimatedWeightHint",
                          "Required to update your farm selling capacity when marking ready."
                        )}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="flock-placed-at"
                className="text-sm font-medium text-slate-700"
              >
                {t("create.placedAtLabel", "Chick placement date")}
              </Label>
              <Input
                id="flock-placed-at"
                className="h-12 text-base rounded-lg border-slate-200 focus:border-orange-500 focus:ring-orange-500"
                type="date"
                value={newPlacedAt}
                onChange={(e) => setNewPlacedAt(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-3 pt-6">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 min-h-12 py-3 rounded-lg border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:border-slate-400"
              onClick={() => setIsCreateOpen(false)}
            >
              <X className="mr-2 size-5 shrink-0" />
              {t("create.cancel", "Cancel")}
            </Button>
            <Button
              size="lg"
              className="flex-1 min-h-12 py-3 rounded-lg bg-orange-600 text-white shadow-md hover:bg-orange-700 focus-visible:ring-orange-600"
              disabled={
                !newName ||
                !newCount ||
                createFlockMutation.isPending ||
                (markReadyOnCreate &&
                  (newEstimatedWeightKg === "" ||
                    Number(newEstimatedWeightKg) <= 0))
              }
              onClick={() => {
                if (!newName || !newCount) return
                const ageDays =
                  newAgeDays === ""
                    ? 0
                    : Math.min(730, Math.max(0, Number(newAgeDays)))
                createFlockMutation.mutate({
                  farmId,
                  name: newName,
                  placedAt: new Date(newPlacedAt + "T00:00:00"),
                  initialChickCount: newCount as number,
                  initialAgeDays: ageDays,
                  perChickPrice:
                    newPerChickPrice === "" || newPerChickPrice < 0
                      ? undefined
                      : newPerChickPrice,
                  markReadyForSale:
                    ageDays >= 40 && markReadyOnCreate ? true : undefined,
                  estimatedAvgWeightKg:
                    ageDays >= 40 &&
                    markReadyOnCreate &&
                    newEstimatedWeightKg !== "" &&
                    Number(newEstimatedWeightKg) > 0
                      ? Number(newEstimatedWeightKg)
                      : undefined,
                })
              }}
            >
              {createFlockMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {t("create.creating", "Creating...")}
                </div>
              ) : (
                <>
                  <Plus className="mr-2 size-5 shrink-0" />
                  {t("create.submit", "Create flock")}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
