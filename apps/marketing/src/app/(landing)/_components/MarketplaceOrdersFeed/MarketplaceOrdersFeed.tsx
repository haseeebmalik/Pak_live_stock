"use client"

import { useOrderActions } from "../../../../hooks/useOrderActions"
import { OrdersFeed } from "../OrdersFeed/OrdersFeed"

export function MarketplaceOrdersFeed() {
  const { handlePostBid, handleViewDetails } = useOrderActions()

  return (
    <OrdersFeed onPostBid={handlePostBid} onViewDetails={handleViewDetails} />
  )
}
