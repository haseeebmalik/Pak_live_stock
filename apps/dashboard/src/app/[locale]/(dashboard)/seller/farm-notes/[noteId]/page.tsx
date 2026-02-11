/*eslint-disable import/order, sort-imports, react/jsx-sort-props, react/jsx-max-depth, @typescript-eslint/no-unnecessary-condition*/
"use client"

import { useEffect, useState } from "react"

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@package/ui/alert-dialog"
import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Label } from "@package/ui/label"
import { Textarea } from "@package/ui/textarea"
import { useToast } from "@package/ui/toast"
import { ArrowLeft, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "react-i18next"

import { useLocale } from "@/hooks/useLocale"
import { formatDateTimeConsistent } from "@/lib/sellerStatusAndDateUtils/dateUtils"
import { api } from "@/lib/trpc/react"

type SellerNoteDetailPageProps = {
  params: {
    locale: string
    noteId: string
  }
}

export default function SellerNoteDetailPage({
  params,
}: SellerNoteDetailPageProps) {
  const router = useRouter()
  const { locale } = useLocale()
  const { t } = useTranslation("farmManagement")
  const { toast } = useToast()

  const { noteId } = params

  const { data: note, isLoading } = api.farmManagement.getNote.useQuery(
    { noteId },
    {
      refetchOnMount: true,
      refetchOnReconnect: true,
      refetchOnWindowFocus: true,
    }
  )

  const utils = api.useUtils()

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const updateNoteMutation = api.farmManagement.updateNote.useMutation({
    onSuccess: async () => {
      await utils.farmManagement.getNote.invalidate({ noteId })
      await utils.farmManagement.listNotes.invalidate()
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

  // Initialize local state from loaded note once
  useEffect(() => {
    if (note) {
      setTitle(note.title ?? "")
      setContent(note.content ?? "")
    }
  }, [note?.id])

  const deleteNoteMutation = api.farmManagement.deleteNote.useMutation({
    onSuccess: async () => {
      setIsDeleteDialogOpen(false)
      await utils.farmManagement.listNotes.invalidate()
      toast({
        title: t("notes.toastDeleted", "Note deleted"),
      })
      router.push(`/${locale}/seller/farm-notes`)
    },
    onError: (err) => {
      toast({
        title: t("toast.error", "Error"),
        description: err.message,
        variant: "destructive",
      })
    },
  })

  if (isLoading && !note) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-50 to-white">
        <div className="size-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
      </div>
    )
  }

  if (!note) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
        <div className="container mx-auto space-y-6 p-4 md:p-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/${locale}/seller/farm-notes`)}
          >
            <ArrowLeft className="mr-2 size-4" />
            {t("common.back", "Back")}
          </Button>
          <p className="text-sm text-slate-600">
            {t("flock.notFound", "Flock not found.")}
          </p>
        </div>
      </div>
    )
  }

  const lastUpdatedLabel = note.updatedAt
    ? formatDateTimeConsistent(
        new Date(note.updatedAt as unknown as string).toISOString()
      )
    : ""

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="container mx-auto max-w-3xl space-y-6 p-4 md:p-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-600 hover:text-slate-900"
            onClick={() => router.push(`/${locale}/seller/farm-notes`)}
          >
            <ArrowLeft className="mr-2 size-4" />
            {t("common.back", "Back")}
          </Button>
          <span className="text-xs text-slate-500">
            {lastUpdatedLabel
              ? t("notes.table.columns.updatedAt", "Last updated") +
                ": " +
                lastUpdatedLabel
              : null}
          </span>
        </div>

        <Card className="rounded-2xl border-slate-200">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              {note.farm?.name ?? t("notes.globalTitle", "Farm notes")}
              {note.flock ? ` • ${note.flock.name}` : ""}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                {t("notes.form.titleLabel", "Title")}
              </Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t(
                  "notes.form.titlePlaceholder",
                  "e.g. Tasks for next visit"
                )}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-slate-700">
                {t("notes.form.contentLabel", "Note")}
              </Label>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={12}
                className="resize-none"
                placeholder={t(
                  "notes.form.contentPlaceholder",
                  "Write anything you want to remember..."
                )}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <AlertDialog
                open={isDeleteDialogOpen}
                onOpenChange={(open) => {
                  if (!deleteNoteMutation.isPending) {
                    setIsDeleteDialogOpen(open)
                  }
                }}
              >
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="border-rose-200 text-rose-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                    disabled={deleteNoteMutation.isPending}
                  >
                    <Trash2 className="mr-2 size-4" />
                    {t("notes.delete", "Delete note")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="mx-auto w-full max-w-[min(26rem,calc(100%-2rem))] rounded-2xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {t("notes.deleteConfirmTitle", "Delete this note?")}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {t(
                        "notes.deleteConfirmMessage",
                        "This action cannot be undone."
                      )}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={deleteNoteMutation.isPending}>
                      {t("common.cancel", "Cancel")}
                    </AlertDialogCancel>
                    <Button
                      type="button"
                      className="bg-rose-600 text-white hover:bg-rose-700"
                      disabled={deleteNoteMutation.isPending}
                      onClick={() => {
                        if (!deleteNoteMutation.isPending) {
                          deleteNoteMutation.mutate({ noteId })
                        }
                      }}
                    >
                      {t("notes.delete", "Delete note")}
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button
                type="button"
                className="bg-orange-600 text-white hover:bg-orange-700"
                disabled={
                  !title.trim() ||
                  !content.trim() ||
                  updateNoteMutation.isPending
                }
                onClick={() => {
                  const nextTitle = title.trim()
                  const nextContent = content.trim()
                  if (!nextTitle || !nextContent) return
                  updateNoteMutation.mutate({
                    noteId,
                    title: nextTitle,
                    content: nextContent,
                  })
                }}
              >
                {t("notes.form.save", "Save changes")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
