import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@package/ui/dialog"
import { Label } from "@package/ui/label"
import { Textarea } from "@package/ui/textarea"
import { Star } from "lucide-react"

type ReviewModalProps = {
  isOpen: boolean
  onClose: () => void
  onSubmit: (rating: number, comment: string) => void
  initialRating?: number
  initialComment?: string
}

export function ReviewModal({
  isOpen,
  onClose,
  onSubmit,
  initialRating = 0,
  initialComment = "",
}: ReviewModalProps) {
  const [rating, setRating] = useState(initialRating)
  const [comment, setComment] = useState(initialComment)

  const handleSubmit = () => {
    if (rating > 0) {
      onSubmit(rating, comment)
      setRating(0)
      setComment("")
    }
  }

  const handleClose = () => {
    setRating(initialRating)
    setComment(initialComment)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Write a Review</DialogTitle>
          <DialogDescription>
            Share your experience with this order. Your feedback helps improve
            our service.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Star Rating */}
          <div className="space-y-2">
            <Label htmlFor="rating">Rating</Label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  className="focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  type="button"
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`size-6 ${
                      star <= rating
                        ? "fill-current text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-muted-foreground">
                {rating > 0 && `${rating} star${rating > 1 ? "s" : ""}`}
              </span>
            </div>
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <Label htmlFor="comment">Comment (Optional)</Label>
            <Textarea
              id="comment"
              placeholder="Share your thoughts about this order..."
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 text-white shadow hover:from-orange-600 hover:via-orange-700 hover:to-red-700"
            disabled={rating === 0}
            onClick={handleSubmit}
          >
            Submit Review
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
