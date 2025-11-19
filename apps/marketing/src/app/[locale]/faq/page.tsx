/* eslint-disable react/jsx-max-depth */
/* eslint-disable react/no-unescaped-entities */

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@package/ui/accordion"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "FAQ | Pak Livestock | Dairy & Poultry Marketplace",
  description:
    "Answers to common questions about buying and selling chicken on Pak Livestock, including orders, offers, delivery, and payments.",
}

export default function FAQPage() {
  return (
    <section className="bg-gradient-to-b from-slate-50 to-white py-12 md:py-16 lg:py-20">
      <Container>
        <div className="mx-auto max-w-4xl space-y-12">
          <div className="space-y-4 text-center">
            <Typography
              className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-4xl font-bold text-transparent md:text-5xl"
              variant="h1"
            >
              Frequently Asked Questions
            </Typography>
            <Typography
              className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-600"
              variant="body"
            >
              Your comprehensive guide to orders, offers, delivery,
              cancellations, and more on Pak Livestock marketplace.
            </Typography>
          </div>

          <Accordion collapsible className="w-full space-y-4" type="single">
            {/* Order lifecycle */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="order-flow"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How does an order work on the marketplace?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Buyers create an order specifying product type (chicken),
                  quantity, delivery address, date and time slot. Orders start
                  in PENDING status and can receive seller offers. Once a offers
                  is accepted, the order moves to CONFIRMED, then DISPATCHED,
                  ARRIVED, and finally DELIVERED. If not confirmed before its
                  expiry window, it can become EXPIRED. Cancellations are
                  tracked separately with reasons and audit history.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Bidding */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="bidding"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How do offers and counter-offers work?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Sellers submit an Offer to an order with price per unit and
                  total amount. Buyers can respond with actions like ACCEPT,
                  REJECT, or COUNTER via Offer Responses, optionally suggesting
                  a counter price, delivery date, or transport offer. Each offer
                  has an expiry; if an offer isn't accepted in time it becomes
                  EXPIRED.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Bids limit */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="bids-limit"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How many offers are allowed per order?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  5. If you send an offer, that offer is consumed and not
                  re-allotted even if you withdraw it later. Please be
                  calculated with your offers.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Contracts & recurring orders (temporarily unsupported) */}
            {/*
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="contracts"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                What are contracts and recurring orders?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Contracts define recurring supply between a buyer and a seller
                  for chicks, eggs, or milk. A contract includes delivery
                  frequency (e.g., daily,weekly etc), delivery time slot,
                  address, price per unit, and start/end dates. When confirmed,
                  the contract can generate scheduled orders. Contract statuses
                  include PENDING, CONFIRMED, ACTIVE, PAUSED, CANCELLED,
                  TERMINATED, and ENDED.
                </Typography>
              </AccordionContent>
            </AccordionItem>
            */}

            {/* Contract extensions (temporarily unsupported) */}
            {/*
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="contract-extensions"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                Can I extend a contract?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Yes. A buyer or seller can request a Contract Extension with
                  the desired extension days and new dates. The request has a
                  status lifecycle (REQUESTED, ACCEPTED, REJECTED, WITHDRAWN, or
                  EXPIRED if not acted upon in time). Each request records who
                  requested and who responded, with timestamps.
                </Typography>
              </AccordionContent>
            </AccordionItem>
            */}

            {/* Farm capacity and types */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="farm-types-capacity"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                What farm types and capacity modes are supported?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  We currently support CHICKEN only. Capacity is ONE_TIME (but
                  updateable) for finite stock. Once an order is confirmed, the
                  capacity is updated automatically.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Transport */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="transport"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                Do sellers offer transport and live location?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Sellers can indicate if they offer transport when sending an
                  offer for an order. When assigned, orders may include a
                  Transport Assignment with driver details and links for
                  WhatsApp live location and Google Maps drop-off, helping
                  buyers track delivery.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Payments */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="payments"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How are payments and commissions handled?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Payments are tied to orders with amount, commission, and
                  status (PENDING, PROCESSING, COMPLETED, FAILED, or REFUNDED).
                  Payment timing depends on order completion and agreed terms.
                  Transaction references can be stored for reconciliation.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Cancellations */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="cancellations"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                What happens if an order is cancelled?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Only pending or scheduled orders can be cancelled. Once an
                  order status is confirmed it cannot be cancelled.
                  Cancellations store who cancelled, when, and why, preserving a
                  clear audit trail for support.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Reports & disputes */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="reports"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How do I report an issue or dispute?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Use Order Reports to flag issues like quality, delivery,
                  quantity, pricing disputes, or behavioral concerns. Reports
                  record the reporter, the party being reported. Once the report
                  is done our team will review it and take appropriate action.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Reviews & seller levels */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="reviews-levels"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How are reviews and seller levels managed?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Buyers can review sellers after delivery. Reviews are linked
                  to the order and both users, and prevent duplicates per order.
                  Seller performance is tracked with metrics like average
                  rating, and completed orders. Seller levels progress from NEW
                  SELLER to LEVEL 1, LEVEL 2, TOP RATED, and ACE, based on
                  performance.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Safety & bans */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="safety-bans"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                What safety measures exist against bad actors?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  We maintain ban records with reasons and timestamps. Admins
                  can ban or unban users, and status changes are auditable.
                  Report and cancellation workflows also help surface policy
                  violations and protect marketplace integrity.
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Scam prevention & best practices */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="scam-prevention"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How can I avoid scams and what are the best practices for safe
                transactions?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-4">
                  <div>
                    <Typography
                      className="leading-relaxed text-slate-700"
                      variant="body"
                    >
                      <strong className="font-semibold text-slate-900">
                        Payment Guidelines:
                      </strong>{" "}
                      Only release payment after delivery if the seller provides
                      the vehicle - confirm the vehicle number matches before
                      payment. If you own the vehicle, make payment once the
                      items are loaded. Never make advance payments.
                    </Typography>
                  </div>
                  <div>
                    <Typography
                      className="leading-relaxed text-slate-700"
                      variant="body"
                    >
                      <strong className="font-semibold text-slate-900">
                        Order Verification:
                      </strong>{" "}
                      Once an order is confirmed and the items match the product
                      description, you are liable to complete the purchase. If
                      items don't match the description, you can report the
                      order to avoid charges.
                    </Typography>
                  </div>
                  <div>
                    <Typography
                      className="leading-relaxed text-slate-700"
                      variant="body"
                    >
                      <strong className="font-semibold text-slate-900">
                        Seller Verification:
                      </strong>{" "}
                      Always check the seller's level and ratings in the
                      negotiation screen before accepting any offer.
                      Higher-rated sellers with good track records are generally
                      more reliable.
                    </Typography>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </Container>
    </section>
  )
}
