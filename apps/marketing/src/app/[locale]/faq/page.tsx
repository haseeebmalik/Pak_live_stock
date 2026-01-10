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
  title: "VitoFarms | FAQ  | Poultry Marketplace",
  description:
    "Answers to common questions about buying and selling bulk live chicken on VitoFarms, including orders, offers, delivery, and payments.",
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
              cancellations, and more on VitoFarms marketplace.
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

            {/* Offerding */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="offerding"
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

            {/* Offers limit */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="offers-limit"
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
                How do transport arrangements work?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Flexible Transport Options:
                    </strong>{" "}
                    Both buyers and sellers can offer transport services.
                    Transport arrangements are negotiated during the negociation
                    process and must be agreed upon before order confirmation.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Transport Expense Policy:
                    </strong>{" "}
                    The party providing transport services bears all
                    transport-related expenses including fuel, vehicle
                    maintenance, and driver fees. Transport costs are separate
                    from product pricing and platform service fees.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Tracking & Delivery:
                    </strong>{" "}
                    When transport is assigned, orders include driver details
                    and may require live location sharing for tracking. Sellers
                    are responsible for marking orders as "delivered" and
                    ensuring payment collection at delivery point.
                  </Typography>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Order Payments */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="order-payments"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How do order payments work?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Cash on Delivery (COD):
                    </strong>{" "}
                    All order payments are processed through Cash on Delivery.
                    Buyers pay sellers directly upon receiving the order at the
                    delivery location.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Payment Verification:
                    </strong>{" "}
                    Buyers must thoroughly inspect the delivered products before
                    making payment. Verify quantity, quality, and specifications
                    match your order. Once payment is made, the transaction is
                    considered final.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Important:
                    </strong>{" "}
                    Never make advance payments. The platform is not responsible
                    for product quality or delivery disputes after payment is
                    completed.
                  </Typography>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Platform Service Fees */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="service-fees"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                What are the platform service fees?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Service Fee Structure:
                    </strong>{" "}
                    The platform charges PKR 199 seller service fee and PKR 299
                    buyer service fee per completed order. Seller need to get
                    buyer service fee from buyer within the order price and pay
                    it to the platform, both fees are collected from the seller
                    after order completion.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Payment Terms:
                    </strong>{" "}
                    Seller need to pay service fees with in due date after each
                    order completion.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Fee Tracking:
                    </strong>{" "}
                    Service fees are automatically calculated and tracked in
                    your seller account dashboard. You can monitor your fees and
                    payment due dates at any time.
                  </Typography>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Referral Commissions */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="referral-commissions"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How does the referral payment system work?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Referral Payment Structure:
                    </strong>{" "}
                    Earn money from bringing new users to the platform:
                  </Typography>
                  <ul className="ml-6 space-y-2 text-slate-700">
                    <li>
                      • <strong>Buyer Referral:</strong> PKR 200 per completed
                      order for each referred buyer
                    </li>
                    <li>
                      • <strong>Seller Referral:</strong> PKR 100 per completed
                      order for each referred seller
                    </li>
                    <li>
                      • <strong>Dual Referral:</strong> PKR 300 per completed
                      order when you refer both buyer and seller
                    </li>
                  </ul>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Payment Process:
                    </strong>{" "}
                    Referral commissions are paid by the platform after order
                    completion and confirmation. Payments are processed
                    according to the platform payment schedule using unique
                    referral tracking codes.
                  </Typography>
                </div>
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
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    Only pending orders can be cancelled. Once an order status
                    is confirmed it cannot be cancelled. Cancellations store who
                    cancelled, when, and why, preserving a clear audit trail for
                    support.
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      Important:
                    </strong>{" "}
                    Even though confirmed orders cannot be cancelled, if you
                    have a valid reason to not accept the order or find an issue
                    with the product (such as misinformation, affected/damaged
                    products, or products not matching the description), you can
                    report the order and choose not to accept it. However, the
                    non-acceptance reason must be valid and legitimate.
                  </Typography>
                </div>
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

            {/* Reviews */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="reviews"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                How are reviews managed?
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  Buyers can review sellers after delivery. Reviews are linked
                  to the order and both users, and prevent duplicates per order.
                  Seller performance is tracked with metrics like average rating
                  and completed orders to help buyers make informed decisions.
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
                      Always check the seller's ratings in the negotiation
                      screen before accepting any offer. Higher-rated sellers
                      with good track records are generally more reliable.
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
