/*eslint-disable import/order, sort-imports*/
"use client"

import { useId } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Textarea } from "@package/ui/textarea"
import { Star, X } from "lucide-react"

type Props = {
  open: boolean
  rating: number
  comment: string
  onClose: () => void
  onSubmit: () => void
  onSetRating: (value: number) => void
  onSetComment: (value: string) => void
  isSubmitting?: boolean
}

export function ReviewModal({
  open,
  rating,
  comment,
  onClose,
  onSubmit,
  onSetRating,
  onSetComment,
  isSubmitting = false,
}: Props): JSX.Element | null {
  const commentId = useId()
  const { t } = useTranslation("orderDetail")

  if (!open) return null

  const ratingLabel =
    rating >= 1 && rating <= 5
      ? t(`reviewModal.ratingLabels.${rating}` as "reviewModal.ratingLabels.1")
      : ""

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card
        aria-labelledby="review-title"
        aria-modal="true"
        className="w-full max-w-md"
        role="dialog"
      >
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle id="review-title">{t("reviewModal.title")}</CardTitle>
          <Button
            aria-label={t("reviewModal.closeAriaLabel")}
            size="sm"
            variant="ghost"
            onClick={onClose}
          >
            <X className="size-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <p className="mb-4 text-sm text-muted-foreground">
              {t("reviewModal.subtitle")}
            </p>
            <div
              aria-label={t("reviewModal.ratingAriaLabel")}
              className="flex justify-center gap-2"
              role="radiogroup"
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  aria-label={t("reviewModal.starLabel", { count: star })}
                  aria-pressed={star === rating}
                  className="p-1"
                  onClick={() => onSetRating(star)}
                >
                  <Star
                    className={`size-8 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                {ratingLabel}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor={commentId}
            >
              {t("reviewModal.commentsLabel")}
            </label>
            <Textarea
              id={commentId}
              placeholder={t("reviewModal.commentsPlaceholder")}
              rows={3}
              value={comment}
              onChange={(e) => onSetComment(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <Button
              className="flex-1"
              disabled={isSubmitting}
              variant="outline"
              onClick={onClose}
            >
              {t("reviewModal.cancel")}
            </Button>
            <Button
              className="flex-1"
              disabled={rating === 0 || isSubmitting}
              onClick={onSubmit}
            >
              {isSubmitting
                ? t("reviewModal.submitting")
                : t("reviewModal.submitReview")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
