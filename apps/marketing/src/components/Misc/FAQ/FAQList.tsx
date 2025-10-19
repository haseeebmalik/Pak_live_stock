"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@package/ui/accordion"
import { Typography } from "@package/ui/typography"

export function FAQList() {
  return (
    <Accordion
      collapsible
      className="w-full divide-y rounded-md border"
      type="single"
    >
      <AccordionItem value="order-flow">
        <AccordionTrigger>
          How does an order work on the marketplace?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Buyers create an order specifying product type (chicken, eggs, or
            milk), quantity, delivery address, date and time slot. Orders start
            in ORDER_PENDING status and can receive seller bids. Once a bid is
            accepted, the order moves to ORDER_CONFIRMED, then ORDER_DISPATCHED,
            ORDER_ARRIVED, and finally ORDER_DELIVERED. If not confirmed before
            its expiry window, it can become ORDER_EXPIRED. Cancellations are
            tracked separately with reasons and audit history.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="bidding">
        <AccordionTrigger>
          How do bids and counter-offers work?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Sellers submit a Bid to an order with price per unit and total
            amount. Buyers can respond with actions like ACCEPT, REJECT, or
            COUNTER via Bid Responses, optionally suggesting a counter price,
            delivery date, or transport offer. Each bid has an expiry; if a bid
            isn’t accepted in time it becomes BID_EXPIRED.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="contracts">
        <AccordionTrigger>
          What are contracts and recurring orders?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Contracts define recurring supply between a buyer and a seller for
            poultry, eggs, or milk. A contract includes delivery frequency
            (e.g., daily or weekly), delivery time slot, address, price per
            unit, and start/end dates. When confirmed, the contract can generate
            scheduled orders. Contract statuses include CONTRACT_PENDING,
            CONTRACT_CONFIRMED, CONTRACT_ACTIVE, CONTRACT_PAUSED,
            CONTRACT_CANCELLED, CONTRACT_TERMINATED, and CONTRACT_ENDED.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="contract-extensions">
        <AccordionTrigger>Can I extend a contract?</AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Yes. A buyer can request a Contract Extension with the desired
            extension days and new dates. The request has a status lifecycle
            (REQUESTED, ACCEPTED, REJECTED, WITHDRAWN, or EXPIRED if not acted
            upon in time). Each request records who requested and who responded,
            with timestamps.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="farm-types-capacity">
        <AccordionTrigger>
          What farm types and capacity modes are supported?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            We support CHICKEN, EGG, and MILK farms. Capacity can be ONE_TIME
            for finite stock (e.g., chickens) or PER_DAY for daily production
            (e.g., milk and eggs). Quantities use units like KG, DOZEN, or
            LITER. For eggs, you can specify size (SMALL to EXTRA_LARGE),
            category (TABLE_EGGS vs HATCHING_EGGS), and subtype (e.g., DESI,
            POULTRY_LAYER).
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="transport">
        <AccordionTrigger>
          Do sellers offer transport and live location?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Sellers can indicate if they offer transport when bidding or
            contracting. When assigned, orders may include a Transport
            Assignment with driver details and links for WhatsApp live location
            and Google Maps drop-off, helping buyers track delivery.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="payments">
        <AccordionTrigger>
          How are payments and commissions handled?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Payments are tied to orders with amount, commission, and status
            (PENDING, PROCESSING, COMPLETED, FAILED, or REFUNDED). Payment
            timing depends on order completion and agreed terms. Transaction
            references can be stored for reconciliation.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="cancellations">
        <AccordionTrigger>
          What happens if an order or contract is cancelled?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Cancellations store who cancelled, when, and why. Orders can have an
            OrderCancellation with reason categories (e.g., buyer request or
            farm unavailable). Contracts have a ContractCancellation with the
            cancelling role tracked. This preserves a clear audit trail for
            support.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="reports">
        <AccordionTrigger>
          How do I report an issue or dispute?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Use Order Reports to flag issues like quality, delivery, quantity,
            pricing disputes, or behavioral concerns. Reports record the
            reporter, the party being reported, category, status workflow (OPEN
            to RESOLVED/CLOSED), optional assignment to support agents, and a
            full status history.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="reviews-levels">
        <AccordionTrigger>
          How are reviews and seller levels managed?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            Buyers can review sellers after delivery. Reviews are linked to the
            order and both users, and prevent duplicates per order. Seller
            performance is tracked with metrics like average rating, on-time
            delivery, and completed orders. Seller levels progress from
            NEW_SELLER to LEVEL_1, LEVEL_2, TOP_RATED, and ACE, based on
            performance.
          </Typography>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="safety-bans">
        <AccordionTrigger>
          What safety measures exist against bad actors?
        </AccordionTrigger>
        <AccordionContent>
          <Typography className="text-slate-700" variant="body">
            We maintain ban records with reasons and timestamps. Admins can ban
            or unban users, and status changes are auditable. Report and
            cancellation workflows also help surface policy violations and
            protect marketplace integrity.
          </Typography>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
