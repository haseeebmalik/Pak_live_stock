/*eslint-disable import/order, sort-imports, no-nested-ternary, react/jsx-sort-props, max-lines, react/jsx-max-depth, @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useEffect, useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@package/ui/table"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import { Textarea } from "@package/ui/textarea"
import { useToast } from "@package/ui/toast"
import { Feather, StickyNote } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import { formatDateTimeConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"

const NOTES_PER_PAGE = 10

export default function SellerFarmNotesPage() {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("farmManagement")
  const { toast } = useToast()

  const [selectedFarmId, setSelectedFarmId] = useState<string | null>(null)
  const [selectedFlockId, setSelectedFlockId] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)

  const [noteDialogOpen, setNoteDialogOpen] = useState(false)
  const [noteFarmIdForCreate, setNoteFarmIdForCreate] = useState<string | null>(
    null
  )
  const [noteTitle, setNoteTitle] = useState("")
  const [noteContent, setNoteContent] = useState("")
  const [noteFlockIdForCreate, setNoteFlockIdForCreate] =
    useState<string>("all")

  const {
    data: farms = [],
    isLoading: farmsLoading,
    error: farmsError,
  } = api.farm.getMyFarms.useQuery({
    productType: "CHICKEN",
  })

  useEffect(() => {
    if (!selectedFarmId && farms.length > 0) {
      setSelectedFarmId(farms[0].id)
    }
  }, [farms, selectedFarmId])

  const { data: flocksData, isLoading: flocksLoading } =
    api.farmManagement.listFlocks.useQuery(
      selectedFarmId
        ? {
            farmId: selectedFarmId,
            page: 1,
            limit: 50,
          }
        : {
            farmId: "",
            page: 1,
            limit: 50,
          },
      {
        enabled: !!selectedFarmId,
      }
    )

  const flocks = flocksData?.flocks ?? []

  const { data: createNoteFlocksData, isLoading: createNoteFlocksLoading } =
    api.farmManagement.listFlocks.useQuery(
      noteFarmIdForCreate
        ? {
            farmId: noteFarmIdForCreate,
            page: 1,
            limit: 50,
          }
        : {
            farmId: "",
            page: 1,
            limit: 50,
          },
      {
        enabled: !!noteFarmIdForCreate,
      }
    )

  const createNoteFlocks = createNoteFlocksData?.flocks ?? []

  const { data: notesData, isLoading: notesLoading } =
    api.farmManagement.listNotes.useQuery(
      selectedFarmId
        ? {
            farmId: selectedFarmId,
            flockId: selectedFlockId === "all" ? undefined : selectedFlockId,
            page: currentPage,
            limit: NOTES_PER_PAGE,
          }
        : {
            farmId: "",
            page: 1,
            limit: NOTES_PER_PAGE,
          },
      {
        enabled: !!selectedFarmId,
        refetchOnMount: true,
        refetchOnReconnect: true,
        refetchOnWindowFocus: true,
      }
    )

  const utils = api.useUtils()

  const createNoteMutation = api.farmManagement.createNote.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.listNotes.invalidate()
      setNoteDialogOpen(false)
      setNoteTitle("")
      setNoteContent("")
      setNoteFlockIdForCreate("all")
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

  const notes = notesData?.notes ?? []
  const totalCount = notesData?.totalCount ?? 0
  const totalPages = notesData?.totalPages ?? 1
  const hasNextPage = notesData?.hasNextPage ?? false
  const hasPreviousPage = notesData?.hasPreviousPage ?? false

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto space-y-6 p-4 md:p-6">
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                <StickyNote className="size-5" />
              </div>
              <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                {t("notes.globalTitle", "Farm notes")}
              </h1>
            </div>
            <Button
              className="h-11 shrink-0 rounded-xl bg-orange-600 text-white hover:bg-orange-700"
              disabled={farms.length === 0}
              onClick={() => {
                setNoteDialogOpen(true)
                setNoteFarmIdForCreate(
                  selectedFarmId ?? (farms[0] ? farms[0].id : null)
                )
                setNoteTitle("")
                setNoteContent("")
                setNoteFlockIdForCreate("all")
              }}
            >
              <Feather className="mr-2 size-4" />
              {t("notes.add", "Add note")}
            </Button>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            {t(
              "notes.globalSubtitle",
              "Keep a simple notepad of things to remember for each farm and flock."
            )}
          </p>
        </header>

        <Card className="rounded-2xl border-slate-200">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center justify-between gap-3">
              <span>{t("notes.filtersTitle", "Select farm and flock")}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {farmsError ? (
              <p className="text-sm text-destructive">
                {farmsError.message || "Failed to load farms."}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    {t("notes.filters.farmLabel", "Farm")}
                  </Label>
                  <Select
                    value={selectedFarmId ?? ""}
                    onValueChange={(value) => {
                      setSelectedFarmId(value || null)
                      setSelectedFlockId("all")
                      setCurrentPage(1)
                    }}
                    disabled={farmsLoading || farms.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={t(
                          "notes.filters.farmPlaceholder",
                          "Select a farm"
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {farms.map((farm) => (
                        <SelectItem key={farm.id} value={farm.id}>
                          {farm.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground">
                    {t("notes.filters.flockLabel", "Flock (optional)")}
                  </Label>
                  <Select
                    value={selectedFlockId}
                    onValueChange={(value) => {
                      setSelectedFlockId(value)
                      setCurrentPage(1)
                    }}
                    disabled={!selectedFarmId || flocksLoading}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={t(
                          "notes.filters.flockPlaceholder",
                          "All flocks"
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">
                        {t("notes.filters.allFlocks", "All flocks")}
                      </SelectItem>
                      {flocks.map((flock) => (
                        <SelectItem key={flock.id} value={flock.id}>
                          {flock.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {selectedFarmId && (
              <p className="text-xs text-muted-foreground">
                {t("notes.filters.meta", {
                  defaultValue:
                    "Showing notes linked to this farm and its flocks.",
                })}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold text-slate-900">
              {t("notes.tableTitle", "Notes")}
            </CardTitle>
            {notesData && (
              <span className="text-xs text-muted-foreground">
                {t("notes.table.metaCount", {
                  count: notes.length,
                  total: totalCount,
                  defaultValue: `Showing ${notes.length} of ${totalCount} notes`,
                })}
              </span>
            )}
          </CardHeader>
          <CardContent className="p-0 sm:px-4 sm:pb-4">
            {(!selectedFarmId || farms.length === 0) && !farmsLoading ? (
              <div className="px-4 pb-6 pt-4 text-sm text-slate-500">
                {t(
                  "notes.noFarmSelected",
                  "Create a farm first, then you can start keeping notes."
                )}
              </div>
            ) : notesLoading ? (
              <div className="flex min-h-[200px] items-center justify-center">
                <div className="size-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
              </div>
            ) : !notesData || notes.length === 0 ? (
              <div className="px-4 pb-6 pt-4 text-sm text-slate-500">
                {t(
                  "notes.emptyGlobal",
                  "No notes yet. Use the Add note button above to start recording reminders."
                )}
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          {t("notes.table.columns.title", "Title")}
                        </TableHead>
                        <TableHead>
                          {t("notes.table.columns.flock", "Flock")}
                        </TableHead>
                        <TableHead>
                          {t("notes.table.columns.updatedAt", "Last updated")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {notes.map((note) => (
                        <TableRow
                          key={note.id}
                          className="cursor-pointer hover:bg-slate-50"
                          onClick={() =>
                            router.push(
                              `/${locale}/seller/farm-notes/${note.id}`
                            )
                          }
                        >
                          <TableCell className="font-medium">
                            {note.title || t("notes.untitled", "Untitled")}
                          </TableCell>
                          <TableCell>
                            {note.flock
                              ? note.flock.name
                              : t("notes.farmLevel", "Farm level")}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">
                            {formatDateTimeConsistent(
                              new Date(
                                note.updatedAt as unknown as string
                              ).toISOString()
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {totalPages > 1 && (
                  <div className="mt-4 flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-0">
                    <div className="text-xs text-muted-foreground">
                      {t("pagination.showingRangeOf", {
                        from: (currentPage - 1) * NOTES_PER_PAGE + 1,
                        to: Math.min(currentPage * NOTES_PER_PAGE, totalCount),
                        total: totalCount,
                        defaultValue: `Showing ${
                          (currentPage - 1) * NOTES_PER_PAGE + 1
                        }-${Math.min(
                          currentPage * NOTES_PER_PAGE,
                          totalCount
                        )} of ${totalCount}`,
                      })}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!hasPreviousPage}
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(1, prev - 1))
                        }
                      >
                        {t("pagination.previous", "Previous")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!hasNextPage}
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(totalPages, prev + 1)
                          )
                        }
                      >
                        {t("pagination.next", "Next")}
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Create note dialog (for quick create; editing happens on detail page) */}
        <Dialog
          open={noteDialogOpen}
          onOpenChange={(open) => {
            setNoteDialogOpen(open)
            if (!open) {
              setNoteFarmIdForCreate(null)
              setNoteTitle("")
              setNoteContent("")
              setNoteFlockIdForCreate("all")
            }
          }}
        >
          <DialogContent className="left-4 right-4 w-auto max-w-md translate-x-0 rounded-3xl border-0 shadow-2xl p-6 sm:left-[50%] sm:right-auto sm:w-full sm:max-w-xl sm:translate-x-[-50%] sm:p-8 lg:max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {t("notes.createTitleGlobal", "Add note")}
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
                  required
                  placeholder={t(
                    "notes.form.titlePlaceholder",
                    "e.g. Tasks for next visit"
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  {t("notes.filters.farmLabel", "Farm")}
                </Label>
                <Select
                  value={noteFarmIdForCreate ?? ""}
                  onValueChange={(value) => {
                    setNoteFarmIdForCreate(value || null)
                    setNoteFlockIdForCreate("all")
                  }}
                  disabled={farmsLoading || farms.length === 0}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={t(
                        "notes.filters.farmPlaceholder",
                        "Select a farm"
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent side="bottom" position="item-aligned">
                    {farms.map((farm) => (
                      <SelectItem key={farm.id} value={farm.id}>
                        {farm.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-slate-700">
                  {t("notes.form.flockForNote", "Link to flock (optional)")}
                </Label>
                <Select
                  value={noteFlockIdForCreate}
                  onValueChange={setNoteFlockIdForCreate}
                  disabled={!noteFarmIdForCreate || createNoteFlocksLoading}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={t(
                        "notes.form.flockForNotePlaceholder",
                        "Choose flock or keep as farm note"
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent side="bottom" position="item-aligned">
                    <SelectItem value="all">
                      {t("notes.farmLevel", "Farm level")}
                    </SelectItem>
                    {createNoteFlocks.map((flock) => (
                      <SelectItem key={flock.id} value={flock.id}>
                        {flock.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                    "Write anything you want to remember..."
                  )}
                />
              </div>
            </div>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setNoteDialogOpen(false)
                  setNoteFarmIdForCreate(null)
                  setNoteTitle("")
                  setNoteContent("")
                  setNoteFlockIdForCreate("all")
                }}
              >
                {t("common.cancel", "Cancel")}
              </Button>
              <Button
                className="bg-orange-600 text-white hover:bg-orange-700"
                disabled={
                  !noteFarmIdForCreate ||
                  !noteTitle.trim() ||
                  !noteContent.trim() ||
                  createNoteMutation.isPending
                }
                onClick={() => {
                  const content = noteContent.trim()
                  const title = noteTitle.trim()
                  if (!noteFarmIdForCreate || !title || !content) return
                  createNoteMutation.mutate({
                    farmId: noteFarmIdForCreate,
                    flockId:
                      noteFlockIdForCreate === "all"
                        ? undefined
                        : noteFlockIdForCreate,
                    title,
                    content,
                  })
                }}
              >
                {t("notes.form.submit", "Save note")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
