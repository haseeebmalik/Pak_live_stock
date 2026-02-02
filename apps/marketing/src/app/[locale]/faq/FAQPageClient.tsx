/* eslint-disable react/jsx-max-depth */
/* eslint-disable react/no-unescaped-entities */
"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@package/ui/accordion"
import { Container } from "@package/ui/container"
import { Typography } from "@package/ui/typography"
import { useTranslation } from "react-i18next"

export function FAQPageClient() {
  const { t } = useTranslation("faq")

  return (
    <section className="bg-gradient-to-b from-slate-50 to-white py-12 md:py-16 lg:py-20">
      <Container>
        <div className="mx-auto max-w-4xl space-y-12">
          <div className="space-y-4 text-center">
            <Typography
              className="bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-4xl font-bold text-transparent md:text-5xl"
              variant="h1"
            >
              {t("title")}
            </Typography>
            <Typography
              className="mx-auto max-w-2xl text-lg leading-relaxed text-slate-600"
              variant="body"
            >
              {t("subtitle")}
            </Typography>
          </div>

          <Accordion collapsible className="w-full space-y-4" type="single">
            {/* Order lifecycle */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="order-flow"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("orderFlow.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("orderFlow.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Offerding */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="offerding"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("offers.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("offers.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Offers limit */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="offers-limit"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("offersLimit.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("offersLimit.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Farm capacity and types */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="farm-types-capacity"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("farmTypes.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("farmTypes.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Transport */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="transport"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("transport.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("transport.flexibleTitle")}
                    </strong>{" "}
                    {t("transport.flexibleText")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("transport.expenseTitle")}
                    </strong>{" "}
                    {t("transport.expenseText")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("transport.trackingTitle")}
                    </strong>{" "}
                    {t("transport.trackingText")}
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
                {t("payments.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("payments.codTitle")}
                    </strong>{" "}
                    {t("payments.codText")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("payments.verificationTitle")}
                    </strong>{" "}
                    {t("payments.verificationText")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("payments.importantTitle")}
                    </strong>{" "}
                    {t("payments.importantText")}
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
                {t("serviceFees.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("serviceFees.structureTitle")}
                    </strong>{" "}
                    {t("serviceFees.structureText")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("serviceFees.paymentTitle")}
                    </strong>{" "}
                    {t("serviceFees.paymentText")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("serviceFees.trackingTitle")}
                    </strong>{" "}
                    {t("serviceFees.trackingText")}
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
                {t("referral.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("referral.structureTitle")}
                    </strong>{" "}
                    {t("referral.structureText")}
                  </Typography>
                  <ul className="ml-6 space-y-2 text-slate-700">
                    <li>
                      • <strong>{t("referral.buyerReferral")}</strong>{" "}
                      {t("referral.buyerReferralText")}
                    </li>
                    <li>
                      • <strong>{t("referral.sellerReferral")}</strong>{" "}
                      {t("referral.sellerReferralText")}
                    </li>
                    <li>
                      • <strong>{t("referral.dualReferral")}</strong>{" "}
                      {t("referral.dualReferralText")}
                    </li>
                  </ul>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("referral.processTitle")}
                    </strong>{" "}
                    {t("referral.processText")}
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
                {t("cancellations.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-3">
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    {t("cancellations.answer")}
                  </Typography>
                  <Typography
                    className="leading-relaxed text-slate-700"
                    variant="body"
                  >
                    <strong className="font-semibold text-slate-900">
                      {t("cancellations.importantTitle")}
                    </strong>{" "}
                    {t("cancellations.importantText")}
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
                {t("reports.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("reports.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Reviews */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="reviews"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("reviews.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("reviews.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Safety & bans */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="safety-bans"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("safety.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <Typography
                  className="leading-relaxed text-slate-700"
                  variant="body"
                >
                  {t("safety.answer")}
                </Typography>
              </AccordionContent>
            </AccordionItem>

            {/* Scam prevention & best practices */}
            <AccordionItem
              className="rounded-lg border border-slate-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
              value="scam-prevention"
            >
              <AccordionTrigger className="px-6 py-5 text-left font-semibold text-slate-900 hover:text-slate-700 hover:no-underline">
                {t("scamPrevention.question")}
              </AccordionTrigger>
              <AccordionContent className="px-6 pb-6">
                <div className="space-y-4">
                  <div>
                    <Typography
                      className="leading-relaxed text-slate-700"
                      variant="body"
                    >
                      <strong className="font-semibold text-slate-900">
                        {t("scamPrevention.paymentTitle")}
                      </strong>{" "}
                      {t("scamPrevention.paymentText")}
                    </Typography>
                  </div>
                  <div>
                    <Typography
                      className="leading-relaxed text-slate-700"
                      variant="body"
                    >
                      <strong className="font-semibold text-slate-900">
                        {t("scamPrevention.verificationTitle")}
                      </strong>{" "}
                      {t("scamPrevention.verificationText")}
                    </Typography>
                  </div>
                  <div>
                    <Typography
                      className="leading-relaxed text-slate-700"
                      variant="body"
                    >
                      <strong className="font-semibold text-slate-900">
                        {t("scamPrevention.sellerTitle")}
                      </strong>{" "}
                      {t("scamPrevention.sellerText")}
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
