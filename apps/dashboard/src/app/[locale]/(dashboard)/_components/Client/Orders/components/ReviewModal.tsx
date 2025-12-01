"use client"

import { useId } from "react"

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

function getRatingText(rating: number): string {
  switch (rating) {
    case 1:
      return "Poor"
    case 2:
      return "Fair"
    case 3:
      return "Good"
    case 4:
      return "Very Good"
    case 5:
      return "Excellent"
    default:
      return ""
  }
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

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card
        aria-labelledby="review-title"
        aria-modal="true"
        className="w-full max-w-md"
        role="dialog"
      >
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle id="review-title">Rate Your Experience</CardTitle>
          <Button
            aria-label="Close review modal"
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
              How was your order experience?
            </p>
            <div
              aria-label="Rating"
              className="flex justify-center gap-2"
              role="radiogroup"
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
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
                {getRatingText(rating)}
              </p>
            )}
          </div>

          <div>
            <label
              className="mb-2 block text-sm font-medium"
              htmlFor={commentId}
            >
              Comments (Optional)
            </label>
            <Textarea
              id={commentId}
              placeholder="Share your experience..."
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
              Cancel
            </Button>
            <Button
              className="flex-1"
              disabled={rating === 0 || isSubmitting}
              onClick={onSubmit}
            >
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
