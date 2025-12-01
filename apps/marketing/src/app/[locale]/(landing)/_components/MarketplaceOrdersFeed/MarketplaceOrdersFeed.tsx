"use client"

import { useOrderActions } from "@/hooks/useOrderActions"

import { OrdersFeed } from "../OrdersFeed/OrdersFeed"

export function MarketplaceOrdersFeed() {
  const { handlePostOffer, handleViewDetails } = useOrderActions()

  return (
    <OrdersFeed
      onPostOffer={handlePostOffer}
      onViewDetails={handleViewDetails}
    />
  )
}
