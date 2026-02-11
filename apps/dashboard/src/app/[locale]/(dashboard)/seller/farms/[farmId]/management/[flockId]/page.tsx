/*eslint-disable import/order, sort-imports, no-nested-ternary, react/jsx-sort-props, max-lines, react/jsx-max-depth, @typescript-eslint/no-unnecessary-condition, max-lines*/
"use client"

import { useMemo, useState } from "react"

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@package/ui/table"
import { Textarea } from "@package/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import { Switch } from "@package/ui/switch"
import { useToast } from "@package/ui/toast"
import {
  ArrowLeft,
  DollarSign,
  Scale,
  Skull,
  Wallet,
  X,
  XCircle,
  StickyNote,
  Trash2,
  Edit,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import { flockAgeDays } from "@/lib/flockAgeUtils"
import {
  formatDateConsistent,
  formatDateTimeConsistent,
} from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"
import type { AddPoultryExpenseInput } from "@package/validations"

const EXPENSE_CATEGORIES = [
  "CHICKS",
  "FEED",
  "MEDICINE",
  "WOOD",
  "LABOUR",
  "ELECTRICITY",
  "WATER",
  "VACCINE",
  "TRANSPORT",
  "RENT",
  "OTHER",
] as const

interface FarmManagementFlockDetailPageProps {
  params: {
    farmId: string
    flockId: string
  }
}

export default function FarmManagementFlockDetailPage({
  params,
}: FarmManagementFlockDetailPageProps) {
  const { farmId, flockId } = params
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("farmManagement")
  const { toast } = useToast()
  const utils = api.useUtils()

  const { data: flock, isLoading } = api.farmManagement.getFlockDetail.useQuery(
    { flockId },
    {
      refetchOnMount: true,
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
    }
  )

  const deaths = useMemo(() => {
    if (!flock) return 0
    return flock.mortalityEvents
      .filter((ev) => !ev.cancelledAt)
      .reduce((sum, ev) => sum + ev.deadCount, 0)
  }, [flock])

  const alive = useMemo(() => {
    if (!flock) return 0
    return Math.max(flock.initialChickCount - deaths, 0)
  }, [flock, deaths])

  const soldChicks = useMemo(() => {
    if (!flock) return 0
    return flock.sales.reduce((sum, s) => sum + (s.soldBirdCount ?? 0), 0)
  }, [flock])

  const remaining = useMemo(() => {
    return Math.max(alive - soldChicks, 0)
  }, [alive, soldChicks])

  const daysOld = useMemo(() => {
    if (!flock) return null
    return flockAgeDays(flock.placedAt, flock.initialAgeDays ?? 0)
  }, [flock])

  const latestWeight = flock?.weightEntries?.[0]

  const totalExpense = useMemo(() => {
    if (!flock) return 0
    return flock.expenses
      .filter((e) => !e.cancelledAt)
      .reduce((sum, e) => sum + Number(e.amount), 0)
  }, [flock])

  const totalRevenue = useMemo(() => {
    if (!flock) return 0
    return flock.sales.reduce((sum, s) => sum + Number(s.totalAmount), 0)
  }, [flock])

  const profit = totalRevenue - totalExpense

  // Dialog states (single flock)
  const [mortalityOpen, setMortalityOpen] = useState(false)
  const [expenseOpen, setExpenseOpen] = useState(false)
  const [weightOpen, setWeightOpen] = useState(false)
  const [readyOpen, setReadyOpen] = useState(false)
  const [saleOpen, setSaleOpen] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  // Confirm cancel entry (expense or mortality)
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)
  const [confirmCancelPayload, setConfirmCancelPayload] = useState<
    | { type: "expense"; expenseId: string }
    | { type: "mortality"; eventId: string }
    | null
  >(null)

  // Notes state
  const [noteDialogOpen, setNoteDialogOpen] = useState(false)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [noteTitle, setNoteTitle] = useState("")
  const [noteContent, setNoteContent] = useState("")

  const { data: notesData, isLoading: notesLoading } =
    api.farmManagement.listNotes.useQuery(
      {
        farmId,
        flockId,
        page: 1,
        limit: 50,
      },
      {
        refetchOnMount: true,
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
      }
    )

  const notes = notesData?.notes ?? []

  // Mortality form
  const [mortDeadCount, setMortDeadCount] = useState<number | "">(1)
  const [mortDate, setMortDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [mortCause, setMortCause] = useState("")

  // Expense form
  const [expCategory, setExpCategory] =
    useState<AddPoultryExpenseInput["category"]>("FEED")
  const [expAmount, setExpAmount] = useState<number | "">("")
  const [expDate, setExpDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [expDescription, setExpDescription] = useState("")

  // Weight form
  const [weightAvgKg, setWeightAvgKg] = useState<number | "">("")
  const [weightDate, setWeightDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [weightSampleCount, setWeightSampleCount] = useState<number | "">(1)

  // Ready for sale form
  const [readyWeightOverride, setReadyWeightOverride] = useState<number | "">(
    ""
  )

  // Sale form
  const [saleAmount, setSaleAmount] = useState<number | "">("")
  const [saleDate, setSaleDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  )
  const [saleSoldKg, setSaleSoldKg] = useState<number | "">("")
  const [saleSoldBirdCount, setSaleSoldBirdCount] = useState<number | "">("")
  const [saleMarkSoldOut, setSaleMarkSoldOut] = useState(false)

  const addMortalityMutation = api.farmManagement.addMortality.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      setMortalityOpen(false)
      setMortDeadCount(1)
      setMortDate(new Date().toISOString().slice(0, 10))
      setMortCause("")
      toast({
        title: t("toast.mortalityAdded", "Mortality recorded"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const addExpenseMutation = api.farmManagement.addExpense.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      setExpenseOpen(false)
      setExpAmount("")
      setExpDate(new Date().toISOString().slice(0, 10))
      setExpDescription("")
      toast({
        title: t("toast.expenseAdded", "Expense added"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const addWeightMutation = api.farmManagement.addWeightEntry.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      setWeightOpen(false)
      setWeightAvgKg("")
      setWeightDate(new Date().toISOString().slice(0, 10))
      setWeightSampleCount(1)
      toast({
        title: t("toast.weightAdded", "Weight recorded"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const markReadyMutation = api.farmManagement.markReadyForSale.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      setReadyOpen(false)
      setReadyWeightOverride("")
      toast({
        title: t("toast.readyForSale", "Marked ready for sale"),
        description: t(
          "toast.readyForSaleCapacity",
          "Farm selling capacity has been updated."
        ),
      })
    },
    onSettled: () => setReadyOpen(false),
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const addSaleMutation = api.farmManagement.addOutsideSale.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      setSaleOpen(false)
      setSaleAmount("")
      setSaleDate(new Date().toISOString().slice(0, 10))
      setSaleSoldKg("")
      setSaleSoldBirdCount("")
      setSaleMarkSoldOut(false)
      toast({
        title: t("toast.saleAdded", "Sale recorded"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const closeFlockMutation = api.farmManagement.closeFlock.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      setCloseOpen(false)
      toast({
        title: t("toast.flockClosed", "Flock closed"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const deleteFlockMutation = api.farmManagement.deleteFlock.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.listFlocks.invalidate()
      setDeleteOpen(false)
      toast({
        title: t("toast.flockDeleted", "Flock deleted"),
      })
      router.push(`/${locale}/seller/farms/${farmId}/management`)
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const cancelExpenseMutation = api.farmManagement.cancelExpense.useMutation({
    onSuccess: async () => {
      setConfirmCancelOpen(false)
      setConfirmCancelPayload(null)
      await utils.farmManagement.getFlockDetail.invalidate({ flockId })
      await utils.farmManagement.listFlocks.invalidate()
      toast({
        title: t("toast.expenseCancelled", "Expense cancelled"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const cancelMortalityMutation =
    api.farmManagement.cancelMortality.useMutation({
      onSuccess: async () => {
        setConfirmCancelOpen(false)
        setConfirmCancelPayload(null)
        await utils.farmManagement.getFlockDetail.invalidate({ flockId })
        await utils.farmManagement.listFlocks.invalidate()
        toast({
          title: t("toast.mortalityCancelled", "Mortality entry cancelled"),
        })
      },
      onError: (err) => {
        toast({
          title: t("toast.error", "Error"),
          description: err.message,
          variant: "destructive",
        })
      },
    })

  const createNoteMutation = api.farmManagement.createNote.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.listNotes.invalidate()
      setNoteDialogOpen(false)
      setEditingNoteId(null)
      setNoteTitle("")
      setNoteContent("")
      toast({
        title: t("notes.toastCreated", "Note added"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const updateNoteMutation = api.farmManagement.updateNote.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.listNotes.invalidate()
      setNoteDialogOpen(false)
      setEditingNoteId(null)
      setNoteTitle("")
      setNoteContent("")
      toast({
        title: t("notes.toastUpdated", "Note updated"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const deleteNoteMutation = api.farmManagement.deleteNote.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.listNotes.invalidate()
      toast({
        title: t("notes.toastDeleted", "Note deleted"),
      })
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  const handleConfirmCancel = () => {
    if (!confirmCancelPayload) return
    if (confirmCancelPayload.type === "expense") {
      cancelExpenseMutation.mutate({
        expenseId: confirmCancelPayload.expenseId,
      })
    } else {
      cancelMortalityMutation.mutate({ eventId: confirmCancelPayload.eventId })
    }
  }

  if (isLoading && !flock) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    )
  }

  if (!flock) {
    return (
      <div className="space-y-4">
        <Button
          variant="outline"
          onClick={() =>
            router.push(`/${locale}/seller/farms/${farmId}/management`)
          }
        >
          <ArrowLeft className="mr-2 size-4" />
          {t("common.back", "Back")}
        </Button>
        <p className="text-sm text-slate-600">
          {t("flock.notFound", "Flock not found.")}
        </p>
      </div>
    )
  }

  const statusBadge = {
    ACTIVE: "border-emerald-400 bg-emerald-200/80 text-emerald-900",
    READY_FOR_SALE: "border-blue-200 bg-blue-50 text-blue-700",
    SOLD_OUT: "border-slate-200 bg-slate-100 text-slate-700",
  } as const

  const statusLabel: Record<string, string> = {
    ACTIVE: t("status.ACTIVE", "Active"),
    READY_FOR_SALE: t("status.READY_FOR_SALE", "Ready for sale"),
    SOLD_OUT: t("status.SOLD_OUT", "Sold out"),
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <header className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit text-slate-600 hover:text-slate-900"
          onClick={() =>
            router.push(`/${locale}/seller/farms/${farmId}/management`)
          }
        >
          <ArrowLeft className="mr-2 size-4 shrink-0" />
          {t("common.back", "Back")}
        </Button>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="min-w-0 break-words text-2xl font-semibold text-slate-900 sm:text-3xl">
              {flock.name}
            </h1>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                statusBadge[flock.status as keyof typeof statusBadge]
              }`}
            >
              {flock.status === "ACTIVE" && (
                <span
                  className="inline-flex size-1.5 shrink-0 rounded-full bg-emerald-600"
                  aria-hidden
                />
              )}
              {statusLabel[flock.status] ?? flock.status}
            </span>
          </div>

          {/* Ready for sale switch — above actions, read-only once set */}
          <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-slate-900">
                {t("ready.switchLabel", "Ready for sale at VitoFarms")}
              </span>
              <span className="text-xs text-slate-500">
                {flock.status === "READY_FOR_SALE" ||
                flock.status === "SOLD_OUT"
                  ? t(
                      "ready.switchReadOnly",
                      "This flock is marked ready for sale. This cannot be undone."
                    )
                  : t(
                      "ready.switchHint",
                      "Turn on to list this flock for sale. This cannot be undone."
                    )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={
                  flock.status === "READY_FOR_SALE" ||
                  flock.status === "SOLD_OUT"
                }
                disabled={
                  flock.status === "READY_FOR_SALE" ||
                  flock.status === "SOLD_OUT" ||
                  markReadyMutation.isPending
                }
                onCheckedChange={(checked) => {
                  if (checked && flock.status === "ACTIVE") setReadyOpen(true)
                }}
                aria-label={t(
                  "ready.switchLabel",
                  "Ready for sale at VitoFarms"
                )}
              />
              {(flock.status === "READY_FOR_SALE" ||
                flock.status === "SOLD_OUT") && (
                <span className="text-xs text-slate-500">
                  {t("ready.readOnly", "Read-only")}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-9 shrink-0"
              onClick={() => setMortalityOpen(true)}
            >
              <Skull className="mr-1.5 size-4 shrink-0 text-rose-600 sm:mr-2" />
              {t("actions.addMortality", "Add mortality")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-9 shrink-0"
              onClick={() => setExpenseOpen(true)}
            >
              <Wallet className="mr-1.5 size-4 shrink-0 text-amber-600 sm:mr-2" />
              {t("actions.addExpense", "Add expense")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-9 shrink-0"
              onClick={() => setWeightOpen(true)}
            >
              <Scale className="mr-1.5 size-4 shrink-0 text-blue-600 sm:mr-2" />
              {t("actions.addWeight", "Add weight")}
            </Button>
            {flock.status !== "SOLD_OUT" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 shrink-0"
                  onClick={() => setSaleOpen(true)}
                >
                  <DollarSign className="mr-1.5 size-4 shrink-0 text-emerald-600 sm:mr-2" />
                  {t("actions.addSale", "Sold outside VitoFarms")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-9 shrink-0 border-rose-200 text-rose-700 hover:bg-rose-50"
                  onClick={() => setCloseOpen(true)}
                >
                  <XCircle className="mr-1.5 size-4 shrink-0 text-rose-600 sm:mr-2" />
                  {t("actions.closeFlock", "Close flock")}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Metrics */}
      <section className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        <Metric
          label={t("flock.placedOn", "Placed on")}
          value={formatDateConsistent(flock.placedAt.toISOString())}
        />
        <Metric
          label={t("flock.ageAtPlacement", "Age at placement")}
          value={`${flock.initialAgeDays ?? 0} ${t("flock.days", "days")}`}
        />
        <Metric
          label={t("flock.placed", "Placed")}
          value={String(flock.initialChickCount)}
        />
        <Metric
          label={t("flock.mortality", "Mortality")}
          value={String(deaths)}
        />
        <Metric label={t("flock.aliveShort", "Alive")} value={String(alive)} />
        <Metric
          label={t("flock.soldChicks", "Sold chicks")}
          value={String(soldChicks)}
        />
        <Metric
          label={t("flock.remaining", "Current count")}
          value={String(remaining)}
        />
        <Metric
          label={t("flock.daysOld", "Days old")}
          value={daysOld !== null ? String(daysOld) : "—"}
        />
        <Metric
          label={t("flock.latestWeight", "Avg weight")}
          value={
            latestWeight
              ? `${Number(latestWeight.avgWeightKg).toFixed(2)} kg`
              : "—"
          }
        />
        <Metric
          label={t("flock.expenses", "Expenses")}
          value={`PKR ${totalExpense.toLocaleString()}`}
        />
        <Metric
          label={t("flock.revenue", "Revenue")}
          value={`PKR ${totalRevenue.toLocaleString()}`}
        />
        <Metric
          label={t("flock.profit", "Profit")}
          value={`PKR ${profit.toLocaleString()}`}
          tone={profit >= 0 ? "good" : "bad"}
        />
      </section>

      {/* Data cards */}
      <section className="space-y-6">
        <Card className="overflow-hidden rounded-2xl border border-slate-200/80">
          <CardHeader className="space-y-1 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
            <CardTitle className="text-base font-semibold text-slate-900">
              {t("details.expenses", "Expenses")}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
            {flock.expenses.length === 0 ? (
              <p className="text-sm text-slate-500">
                {t("empty.noExpenses", "No expenses yet.")}
              </p>
            ) : (
              <>
                <ul className="space-y-3 md:hidden">
                  {flock.expenses.map((e) => {
                    const cancelled = !!e.cancelledAt
                    const rawDescription = e.description ?? undefined
                    const translatedDescription =
                      rawDescription === "Chick purchase (placement cost)"
                        ? t(
                            "expense.auto.chickPurchasePlacement",
                            "Chick purchase (placement cost)"
                          )
                        : rawDescription
                    return (
                      <li
                        key={e.id}
                        className={`flex min-w-0 flex-col gap-2 rounded-lg border p-3 ${
                          cancelled
                            ? "border-slate-200 bg-slate-100/60 opacity-75"
                            : "border-slate-100 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 text-sm">
                          <span className="font-medium text-slate-700">
                            {formatDateConsistent(e.occurredAt.toISOString())}
                          </span>
                          <span
                            className={
                              cancelled
                                ? "font-medium text-slate-500 line-through"
                                : "font-semibold text-slate-900"
                            }
                          >
                            PKR {Number(e.amount).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {t(
                            `expense.categoryLabels.${e.category}`,
                            e.category.replace(/_/g, " ")
                          )}
                        </p>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-slate-500">
                            {t("expense.description", "Description")}
                          </p>
                          <p className="mt-0.5 break-words text-sm text-slate-700">
                            {translatedDescription ?? "—"}
                          </p>
                        </div>
                        <div className="flex justify-end border-t border-slate-100 pt-2 mt-0.5">
                          {cancelled ? (
                            <span className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
                              {t("entry.cancelled", "Cancelled")}
                            </span>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                              disabled={cancelExpenseMutation.isPending}
                              onClick={() => {
                                setConfirmCancelPayload({
                                  type: "expense",
                                  expenseId: e.id,
                                })
                                setConfirmCancelOpen(true)
                              }}
                            >
                              <X className="size-3.5" />
                              {t("entry.cancelEntry", "Cancel entry")}
                            </Button>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("common.date", "Date")}</TableHead>
                        <TableHead>
                          {t("expense.category", "Category")}
                        </TableHead>
                        <TableHead className="text-right">
                          {t("expense.amount", "Amount")}
                        </TableHead>
                        <TableHead>
                          {t("expense.description", "Description")}
                        </TableHead>
                        <TableHead className="w-[100px] text-right">
                          {t("common.actions", "Actions")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {flock.expenses.map((e) => {
                        const cancelled = !!e.cancelledAt
                        const rawDescription = e.description ?? undefined
                        const translatedDescription =
                          rawDescription === "Chick purchase (placement cost)"
                            ? t(
                                "expense.auto.chickPurchasePlacement",
                                "Chick purchase (placement cost)"
                              )
                            : rawDescription
                        return (
                          <TableRow
                            key={e.id}
                            className={
                              cancelled
                                ? "bg-slate-50/80 opacity-80"
                                : undefined
                            }
                          >
                            <TableCell>
                              {formatDateConsistent(e.occurredAt.toISOString())}
                            </TableCell>
                            <TableCell>
                              {t(
                                `expense.categoryLabels.${e.category}`,
                                e.category.replace(/_/g, " ")
                              )}
                            </TableCell>
                            <TableCell
                              className={`text-right ${cancelled ? "text-slate-500 line-through" : ""}`}
                            >
                              PKR {Number(e.amount).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              {translatedDescription ?? "—"}
                            </TableCell>
                            <TableCell className="text-right align-middle">
                              {cancelled ? (
                                <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                                  {t("entry.cancelled", "Cancelled")}
                                </span>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="h-8 gap-1 border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                  disabled={cancelExpenseMutation.isPending}
                                  onClick={() => {
                                    setConfirmCancelPayload({
                                      type: "expense",
                                      expenseId: e.id,
                                    })
                                    setConfirmCancelOpen(true)
                                  }}
                                  title={t(
                                    "entry.cancelEntry",
                                    "Cancel this entry (wrong entry)"
                                  )}
                                >
                                  <X className="size-3.5" />
                                  {t("entry.cancelEntryShort", "Cancel")}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-2xl border border-slate-200/80">
          <CardHeader className="space-y-1 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
            <CardTitle className="text-base font-semibold text-slate-900">
              {t("details.mortality", "Mortality")}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
            {flock.mortalityEvents.length === 0 ? (
              <p className="text-sm text-slate-500">
                {t("empty.noMortality", "No mortality events yet.")}
              </p>
            ) : (
              <>
                <ul className="space-y-3 md:hidden">
                  {flock.mortalityEvents.map((m) => {
                    const cancelled = !!m.cancelledAt
                    return (
                      <li
                        key={m.id}
                        className={`flex flex-col gap-2 rounded-lg border p-3 ${
                          cancelled
                            ? "border-slate-200 bg-slate-100/60 opacity-75"
                            : "border-slate-100 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 text-sm">
                          <span className="font-medium text-slate-700">
                            {formatDateConsistent(m.occurredAt.toISOString())}
                          </span>
                          <span
                            className={
                              cancelled
                                ? "font-medium text-slate-500 line-through"
                                : "font-semibold text-slate-900"
                            }
                          >
                            {m.deadCount} {t("mortality.deadCount", "deaths")}
                          </span>
                        </div>
                        {m.cause ? (
                          <p className="text-xs text-slate-600">{m.cause}</p>
                        ) : null}
                        <div className="flex justify-end border-t border-slate-100 pt-2 mt-0.5">
                          {cancelled ? (
                            <span className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-800">
                              {t("entry.cancelled", "Cancelled")}
                            </span>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1.5 border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                              disabled={cancelMortalityMutation.isPending}
                              onClick={() => {
                                setConfirmCancelPayload({
                                  type: "mortality",
                                  eventId: m.id,
                                })
                                setConfirmCancelOpen(true)
                              }}
                            >
                              <X className="size-3.5" />
                              {t("entry.cancelEntry", "Cancel entry")}
                            </Button>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("common.date", "Date")}</TableHead>
                        <TableHead className="text-right">
                          {t("mortality.deadCount", "Deaths")}
                        </TableHead>
                        <TableHead>{t("mortality.cause", "Cause")}</TableHead>
                        <TableHead className="w-[100px] text-right">
                          {t("common.actions", "Actions")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {flock.mortalityEvents.map((m) => {
                        const cancelled = !!m.cancelledAt
                        return (
                          <TableRow
                            key={m.id}
                            className={
                              cancelled
                                ? "bg-slate-50/80 opacity-80"
                                : undefined
                            }
                          >
                            <TableCell>
                              {formatDateConsistent(m.occurredAt.toISOString())}
                            </TableCell>
                            <TableCell
                              className={`text-right ${cancelled ? "text-slate-500 line-through" : ""}`}
                            >
                              {m.deadCount}
                            </TableCell>
                            <TableCell>{m.cause ?? "—"}</TableCell>
                            <TableCell className="text-right align-middle">
                              {cancelled ? (
                                <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800">
                                  {t("entry.cancelled", "Cancelled")}
                                </span>
                              ) : (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  className="h-8 gap-1 border-slate-200 text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                                  disabled={cancelMortalityMutation.isPending}
                                  onClick={() => {
                                    setConfirmCancelPayload({
                                      type: "mortality",
                                      eventId: m.id,
                                    })
                                    setConfirmCancelOpen(true)
                                  }}
                                  title={t(
                                    "entry.cancelEntry",
                                    "Cancel this entry (wrong entry)"
                                  )}
                                >
                                  <X className="size-3.5" />
                                  {t("entry.cancelEntryShort", "Cancel")}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-2xl border border-slate-200/80">
          <CardHeader className="space-y-1 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
            <CardTitle className="text-base font-semibold text-slate-900">
              {t("details.weights", "Weights")}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
            {flock.weightEntries.length === 0 ? (
              <p className="text-sm text-slate-500">
                {t("empty.noWeights", "No weight entries yet.")}
              </p>
            ) : (
              <>
                <ul className="space-y-3 md:hidden">
                  {flock.weightEntries.map((w) => (
                    <li
                      key={w.id}
                      className="flex flex-col gap-1 rounded-lg border border-slate-100 bg-slate-50/50 p-3"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">
                          {formatDateConsistent(w.measuredAt.toISOString())}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {Number(w.avgWeightKg).toFixed(2)} kg
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {t("weight.sampleCount", "Sample")}: {w.sampleCount}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("common.date", "Date")}</TableHead>
                        <TableHead className="text-right">
                          {t("weight.avgKg", "Avg kg")}
                        </TableHead>
                        <TableHead className="text-right">
                          {t("weight.sampleCount", "Sample")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {flock.weightEntries.map((w) => (
                        <TableRow key={w.id}>
                          <TableCell>
                            {formatDateConsistent(w.measuredAt.toISOString())}
                          </TableCell>
                          <TableCell className="text-right">
                            {Number(w.avgWeightKg).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            {w.sampleCount}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-2xl border border-slate-200/80">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
            <div className="flex items-center gap-2">
              <StickyNote className="size-4 text-orange-600" />
              <CardTitle className="text-base font-semibold text-slate-900">
                {t("notes.title", "Notes")}
              </CardTitle>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-lg"
              onClick={() => {
                setEditingNoteId(null)
                setNoteTitle("")
                setNoteContent("")
                setNoteDialogOpen(true)
              }}
            >
              {t("notes.add", "Add note")}
            </Button>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
            {notesLoading ? (
              <div className="flex min-h-[120px] items-center justify-center">
                <div className="size-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
              </div>
            ) : notes.length === 0 ? (
              <p className="text-sm text-slate-500">
                {t("notes.empty", "No notes yet for this flock.")}
              </p>
            ) : (
              <ul className="space-y-3">
                {notes.map((note) => (
                  <li key={note.id}>
                    <button
                      type="button"
                      className="flex w-full cursor-pointer flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-left transition hover:bg-slate-100"
                      onClick={() => {
                        setEditingNoteId(note.id)
                        setNoteTitle(note.title ?? "")
                        setNoteContent(note.content ?? "")
                        setNoteDialogOpen(true)
                      }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-900">
                            {note.title || t("notes.untitled", "Untitled")}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDateTimeConsistent(
                              new Date(
                                note.updatedAt as unknown as string
                              ).toISOString()
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7 text-slate-500 hover:text-slate-900"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingNoteId(note.id)
                              setNoteTitle(note.title ?? "")
                              setNoteContent(note.content ?? "")
                              setNoteDialogOpen(true)
                            }}
                            title={t("notes.edit", "Edit note")}
                          >
                            <Edit className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            className="size-7 text-rose-500 hover:text-rose-700"
                            disabled={deleteNoteMutation.isPending}
                            onClick={(e) => {
                              e.stopPropagation()
                              deleteNoteMutation.mutate({ noteId: note.id })
                            }}
                            title={t("notes.delete", "Delete note")}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {note.content}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Danger zone: delete flock */}
        <Card className="overflow-hidden rounded-2xl border border-rose-200/80 bg-rose-50/30">
          <CardHeader className="space-y-1 px-4 pb-3 pt-4 sm:px-6 sm:pt-5">
            <CardTitle className="text-base font-semibold text-rose-900">
              {t("delete.dangerZone", "Danger zone")}
            </CardTitle>
            <p className="text-sm text-slate-600">
              {t(
                "delete.description",
                "Deleting this flock will permanently remove it and all its expenses, mortality, weights, sales, and notes. This cannot be undone."
              )}
            </p>
          </CardHeader>
          <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
            <Button
              variant="outline"
              size="sm"
              className="border-rose-300 text-rose-700 hover:bg-rose-100 hover:text-rose-800"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 className="mr-1.5 size-4 shrink-0 sm:mr-2" />
              {t("delete.button", "Delete flock")}
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Mortality dialog */}
      <Dialog open={mortalityOpen} onOpenChange={setMortalityOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>
              {t("mortality.title", "Record mortality")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              {t("mortality.aliveHint", "Alive now")}: {alive}
            </p>
            <div className="space-y-2">
              <Label>{t("mortality.deadCount", "Number of deaths")}</Label>
              <Input
                type="number"
                min={1}
                max={alive}
                value={mortDeadCount === "" ? "" : mortDeadCount}
                onChange={(e) =>
                  setMortDeadCount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
            </div>
            <div className="space-y-2">
              <Label>{t("mortality.date", "Date")}</Label>
              <Input
                type="date"
                value={mortDate}
                onChange={(e) => setMortDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">
                {t("mortality.cause", "Cause (optional)")}
              </Label>
              <Input
                value={mortCause}
                onChange={(e) => setMortCause(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setMortalityOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-orange-600 text-white hover:bg-orange-700"
              disabled={
                mortDeadCount === "" ||
                mortDeadCount < 1 ||
                addMortalityMutation.isPending
              }
              onClick={() => {
                if (mortDeadCount === "" || mortDeadCount < 1) return
                addMortalityMutation.mutate({
                  flockId,
                  deadCount: mortDeadCount as number,
                  occurredAt: new Date(mortDate + "T12:00:00"),
                  cause: mortCause || undefined,
                })
              }}
            >
              {t("mortality.submit", "Record")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Expense dialog */}
      <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>{t("expense.title", "Add expense")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t("expense.category", "Category")}</Label>
              <Select
                value={expCategory}
                onValueChange={(value) =>
                  setExpCategory(value as AddPoultryExpenseInput["category"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {t(
                        `expense.categoryLabels.${cat}`,
                        cat.replace(/_/g, " ")
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("expense.amount", "Amount (PKR)")}</Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                value={expAmount === "" ? "" : expAmount}
                onChange={(e) =>
                  setExpAmount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
            </div>
            <div className="space-y-2">
              <Label>{t("expense.date", "Date")}</Label>
              <Input
                type="date"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">
                {t("expense.description", "Description (optional)")}
              </Label>
              <Input
                value={expDescription}
                onChange={(e) => setExpDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setExpenseOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-orange-600 text-white hover:bg-orange-700"
              disabled={
                expAmount === "" ||
                Number(expAmount) < 0 ||
                addExpenseMutation.isPending
              }
              onClick={() => {
                if (expAmount === "" || Number(expAmount) < 0) return
                addExpenseMutation.mutate({
                  farmId,
                  flockId,
                  category: expCategory,
                  amount: Number(expAmount),
                  occurredAt: new Date(expDate + "T12:00:00"),
                  description: expDescription || undefined,
                })
              }}
            >
              {t("expense.submit", "Add expense")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Weight dialog */}
      <Dialog open={weightOpen} onOpenChange={setWeightOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>{t("weight.title", "Add weight entry")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t("weight.avgKg", "Avg weight per bird (kg)")}</Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                value={weightAvgKg === "" ? "" : weightAvgKg}
                onChange={(e) =>
                  setWeightAvgKg(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
            </div>
            <div className="space-y-2">
              <Label>{t("weight.date", "Date")}</Label>
              <Input
                type="date"
                value={weightDate}
                onChange={(e) => setWeightDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">
                {t("weight.sampleCount", "Sample count (optional)")}
              </Label>
              <Input
                type="number"
                min={1}
                value={weightSampleCount === "" ? "" : weightSampleCount}
                onChange={(e) =>
                  setWeightSampleCount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setWeightOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-orange-600 text-white hover:bg-orange-700"
              disabled={
                weightAvgKg === "" ||
                Number(weightAvgKg) < 0 ||
                addWeightMutation.isPending
              }
              onClick={() => {
                if (weightAvgKg === "" || Number(weightAvgKg) < 0) return
                addWeightMutation.mutate({
                  flockId,
                  avgWeightKg: Number(weightAvgKg),
                  measuredAt: new Date(weightDate + "T12:00:00"),
                  sampleCount:
                    weightSampleCount === ""
                      ? 1
                      : Math.max(1, Number(weightSampleCount)),
                })
              }}
            >
              {t("weight.submit", "Save weight")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Ready for sale dialog */}
      <Dialog open={readyOpen} onOpenChange={setReadyOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>
              {t("ready.confirmTitle", "Mark flock ready for sale")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {t(
                "ready.confirmMessage",
                "Enter the average weight per chick so we can update your farm selling capacity."
              )}
            </p>
            <div className="space-y-2">
              <Label htmlFor="ready-weight-override">
                {t("ready.weightLabel", "Average weight per chick (kg)")}
              </Label>
              <Input
                id="ready-weight-override"
                type="number"
                min={0}
                step={0.01}
                value={readyWeightOverride === "" ? "" : readyWeightOverride}
                onChange={(e) =>
                  setReadyWeightOverride(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder={t("ready.weightPlaceholder", "e.g. 2.5")}
              />
              <p className="text-xs text-slate-500">
                {t(
                  "ready.weightHint",
                  "Required to update your farm selling capacity."
                )}
              </p>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setReadyOpen(false)}
              disabled={markReadyMutation.isPending}
            >
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-orange-600 text-white hover:bg-orange-700"
              disabled={
                markReadyMutation.isPending ||
                readyWeightOverride === "" ||
                Number(readyWeightOverride) <= 0
              }
              onClick={() => {
                if (
                  readyWeightOverride === "" ||
                  Number(readyWeightOverride) <= 0
                )
                  return
                markReadyMutation.mutate({
                  flockId,
                  readyForSaleAt: new Date(),
                  avgWeightKgOverride: Number(readyWeightOverride),
                })
              }}
            >
              {markReadyMutation.isPending
                ? t("ready.confirming", "Confirming…")
                : t("ready.confirmButton", "Mark ready")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sale dialog */}
      <Dialog open={saleOpen} onOpenChange={setSaleOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>
              {t("sale.title", "Record sale outside VitoFarms")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{t("sale.amount", "Amount received (PKR)")}</Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                value={saleAmount === "" ? "" : saleAmount}
                onChange={(e) =>
                  setSaleAmount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label>{t("sale.date", "Date")}</Label>
              <Input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>
                {t("sale.soldBirdCountRequired", "Chicks/birds sold")}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                min={0}
                max={remaining}
                value={saleSoldBirdCount === "" ? "" : saleSoldBirdCount}
                onChange={(e) =>
                  setSaleSoldBirdCount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder={t("sale.soldBirdCountPlaceholder", "e.g. 50")}
              />
              {remaining > 0 && (
                <p className="text-xs text-slate-500">
                  {t("sale.remainingHint", "Current count")}: {remaining}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">
                {t("sale.soldKg", "Kg sold (optional)")}
              </Label>
              <Input
                type="number"
                min={0}
                step={0.01}
                value={saleSoldKg === "" ? "" : saleSoldKg}
                onChange={(e) =>
                  setSaleSoldKg(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={saleMarkSoldOut}
                onChange={(e) => setSaleMarkSoldOut(e.target.checked)}
                className="rounded border-slate-300"
              />
              {t("sale.markFlockSoldOut", "Mark flock as sold out")}
            </label>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSaleOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-orange-600 text-white hover:bg-orange-700"
              disabled={
                saleAmount === "" ||
                Number(saleAmount) < 0 ||
                saleSoldBirdCount === "" ||
                Number(saleSoldBirdCount) < 0 ||
                (remaining >= 0 && Number(saleSoldBirdCount) > remaining) ||
                addSaleMutation.isPending
              }
              onClick={() => {
                if (
                  saleAmount === "" ||
                  Number(saleAmount) < 0 ||
                  saleSoldBirdCount === "" ||
                  Number(saleSoldBirdCount) < 0
                )
                  return
                if (remaining >= 0 && Number(saleSoldBirdCount) > remaining)
                  return
                addSaleMutation.mutate({
                  flockId,
                  totalAmount: Number(saleAmount),
                  soldAt: new Date(saleDate + "T12:00:00"),
                  soldKg: saleSoldKg === "" ? undefined : Number(saleSoldKg),
                  soldBirdCount: Number(saleSoldBirdCount),
                  markFlockSoldOut: saleMarkSoldOut,
                })
              }}
            >
              {t("sale.submit", "Record outside sale")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close flock dialog */}
      <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>{t("close.title", "Close flock")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            {t(
              "close.confirm",
              "This will mark the flock as sold out. You can still view history."
            )}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCloseOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-red-600 text-white hover:bg-red-700"
              disabled={closeFlockMutation.isPending}
              onClick={() => closeFlockMutation.mutate({ flockId })}
            >
              {t("close.submit", "Close flock")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete flock confirmation */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle className="text-rose-700">
              {t("delete.confirmTitle", "Delete this flock?")}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            {t(
              "delete.confirmMessage",
              "This will permanently delete the flock and all its data (expenses, mortality, weights, sales, notes). This action cannot be undone."
            )}
          </p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-rose-600 text-white hover:bg-rose-700"
              disabled={deleteFlockMutation.isPending}
              onClick={() => deleteFlockMutation.mutate({ flockId })}
            >
              {deleteFlockMutation.isPending
                ? t("delete.deleting", "Deleting…")
                : t("delete.confirmButton", "Yes, delete flock")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm cancel entry (expense or mortality) */}
      <Dialog
        open={confirmCancelOpen}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmCancelOpen(false)
            setConfirmCancelPayload(null)
          }
        }}
      >
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>
              {confirmCancelPayload?.type === "expense"
                ? t("confirmCancel.expenseTitle", "Cancel this expense?")
                : t(
                    "confirmCancel.mortalityTitle",
                    "Cancel this mortality entry?"
                  )}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            {confirmCancelPayload?.type === "expense"
              ? t(
                  "confirmCancel.expenseMessage",
                  "This entry will be marked as cancelled and excluded from totals. You can still see it in the list."
                )
              : t(
                  "confirmCancel.mortalityMessage",
                  "This mortality entry will be marked as cancelled and excluded from alive count. You can still see it in the list."
                )}
          </p>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setConfirmCancelOpen(false)
                setConfirmCancelPayload(null)
              }}
            >
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-rose-600 text-white hover:bg-rose-700"
              disabled={
                cancelExpenseMutation.isPending ||
                cancelMortalityMutation.isPending
              }
              onClick={handleConfirmCancel}
            >
              {cancelExpenseMutation.isPending ||
              cancelMortalityMutation.isPending
                ? t("confirmCancel.confirming", "Cancelling…")
                : t("confirmCancel.confirmButton", "Yes, cancel entry")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Note create/edit dialog */}
      <Dialog
        open={noteDialogOpen}
        onOpenChange={(open) => {
          setNoteDialogOpen(open)
          if (!open) {
            setEditingNoteId(null)
            setNoteTitle("")
            setNoteContent("")
          }
        }}
      >
        <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl sm:left-[50%] sm:right-auto sm:w-full sm:max-w-md sm:translate-x-[-50%]">
          <DialogHeader>
            <DialogTitle>
              {editingNoteId
                ? t("notes.editTitle", "Edit note")
                : t("notes.createTitle", "Add note for this flock")}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                {t("notes.form.titleLabel", "Title")}
              </Label>
              <Input
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder={t(
                  "notes.form.titlePlaceholder",
                  "e.g. Next vaccine schedule"
                )}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                {t("notes.form.contentLabel", "Note")}
              </Label>
              <Textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                rows={5}
                placeholder={t(
                  "notes.form.contentPlaceholder",
                  "Write anything you want to remember for this flock..."
                )}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setNoteDialogOpen(false)
                setEditingNoteId(null)
                setNoteTitle("")
                setNoteContent("")
              }}
            >
              {t("common.cancel", "Cancel")}
            </Button>
            <Button
              className="bg-orange-600 text-white hover:bg-orange-700"
              disabled={
                !noteContent.trim() ||
                createNoteMutation.isPending ||
                updateNoteMutation.isPending
              }
              onClick={() => {
                const content = noteContent.trim()
                const title = noteTitle.trim()
                if (!title || !content) return
                if (editingNoteId) {
                  updateNoteMutation.mutate({
                    noteId: editingNoteId,
                    title,
                    content,
                  })
                } else {
                  createNoteMutation.mutate({
                    farmId,
                    flockId,
                    title,
                    content,
                  })
                }
              }}
            >
              {editingNoteId
                ? t("notes.form.save", "Save changes")
                : t("notes.form.submit", "Save note")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Metric({
  label,
  value,
  tone = "default",
}: {
  label: string
  value: string
  tone?: "default" | "good" | "bad"
}) {
  const valueClass =
    tone === "good"
      ? "text-emerald-700"
      : tone === "bad"
        ? "text-rose-700"
        : "text-slate-900"

  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-4 sm:py-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p
        className={`mt-0.5 truncate text-sm font-semibold sm:text-base ${valueClass}`}
      >
        {value}
      </p>
    </div>
  )
}
