/* eslint-disable react/jsx-sort-props, import/order, no-nested-ternary, @typescript-eslint/no-unnecessary-condition */
"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@package/ui/dialog"
import { Spinner } from "@package/ui/spinner"
import { Typography } from "@package/ui/typography"
import { OfferStatus } from "@package/db"

import { api } from "@/lib/trpc/react"

const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  [OfferStatus.OFFER_PENDING]: "Pending",
  [OfferStatus.OFFER_ACCEPTED]: "Accepted",
  [OfferStatus.OFFER_REJECTED]: "Rejected",
  [OfferStatus.OFFER_COUNTERED]: "Countered",
  [OfferStatus.OFFER_EXPIRED]: "Expired",
  [OfferStatus.OFFER_WITHDRAWN]: "Withdrawn",
}

type ViewOrderBidsDialogProps = {
  orderId: string
}

export function ViewOrderBidsDialog({ orderId }: ViewOrderBidsDialogProps) {
  const [open, setOpen] = useState(false)

  const {
    data: offers,
    isLoading,
    refetch,
  } = api.admin.orders.getOffersForOrder.useQuery(
    { orderId },
    {
      enabled: open,
    }
  )

  const confirmOfferMutation = api.admin.orders.confirmOffer.useMutation({
    onSuccess: () => {
      void refetch()
    },
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          View Bids
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bids for Order {orderId}</DialogTitle>
          <DialogDescription>
            View all bids/offers submitted for this order
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner />
          </div>
        ) : !offers || offers.length === 0 ? (
          <div className="py-8 text-center">
            <Typography variant="muted">
              No bids have been submitted for this order yet.
            </Typography>
          </div>
        ) : (
          <div className="space-y-4">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="rounded-lg border border-gray-200 p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div>
                      <Typography className="font-semibold">
                        {offer.farmName}
                      </Typography>
                      <Typography variant="muted" className="text-sm">
                        Seller: {offer.sellerName || "Unknown"} (
                        {offer.sellerEmail || "N/A"})
                      </Typography>
                      {offer.farmLocation && (
                        <Typography variant="muted" className="text-sm">
                          Location: {offer.farmLocation}
                        </Typography>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Typography variant="muted" className="text-xs">
                          Price per Unit
                        </Typography>
                        <Typography className="font-semibold">
                          PKR {offer.pricePerUnit.toLocaleString()}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="muted" className="text-xs">
                          Total Amount
                        </Typography>
                        <Typography className="font-semibold">
                          PKR {offer.totalAmount.toLocaleString()}
                        </Typography>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div>
                        <Typography variant="muted" className="text-xs">
                          Transport
                        </Typography>
                        <Typography className="text-sm">
                          {offer.offersTransport
                            ? "Seller Provides"
                            : "Buyer Arranges"}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="muted" className="text-xs">
                          Status
                        </Typography>
                        <Typography className="text-sm">
                          {OFFER_STATUS_LABELS[offer.status] || offer.status}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="muted" className="text-xs">
                          Attempt #
                        </Typography>
                        <Typography className="text-sm">
                          {offer.offerAttemptNumber}
                        </Typography>
                      </div>
                    </div>

                    {offer.status === OfferStatus.OFFER_PENDING && (
                      <div className="mt-4">
                        <Button
                          onClick={() => {
                            if (
                              confirm(
                                `Are you sure you want to confirm this offer? This will update the order status to CONFIRMED.`
                              )
                            ) {
                              confirmOfferMutation.mutate({
                                orderId,
                                offerId: offer.id,
                              })
                            }
                          }}
                          disabled={confirmOfferMutation.isPending}
                          variant="default"
                          size="sm"
                        >
                          {confirmOfferMutation.isPending ? (
                            <>
                              <Spinner className="mr-2 h-4 w-4" />
                              Confirming...
                            </>
                          ) : (
                            "Confirm Order"
                          )}
                        </Button>
                      </div>
                    )}

                    {offer.offerResponses &&
                      offer.offerResponses.length > 0 && (
                        <div className="mt-2 rounded bg-gray-50 p-2">
                          <Typography variant="muted" className="text-xs">
                            Counter Offers:
                          </Typography>
                          {offer.offerResponses.map((response) => (
                            <div key={response.id} className="mt-1 text-sm">
                              <Typography variant="muted">
                                Counter Price: PKR{" "}
                                {response.counterPricePerUnit?.toLocaleString() ||
                                  "N/A"}
                                {response.counterOfferAccepted && " (Accepted)"}
                                {response.counterOfferRejected && " (Rejected)"}
                              </Typography>
                            </div>
                          ))}
                        </div>
                      )}

                    <div className="text-xs text-gray-500">
                      Created: {new Date(offer.createdAt).toLocaleString()}
                      {offer.expiresAt &&
                        ` | Expires: ${new Date(offer.expiresAt).toLocaleString()}`}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
