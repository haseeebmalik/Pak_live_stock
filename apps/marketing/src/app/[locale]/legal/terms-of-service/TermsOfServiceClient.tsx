/* eslint-disable import/order*/
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { DocsBody, DocsPage } from "fumadocs-ui/page"

type TranslationFunction = ReturnType<typeof useTranslation>["t"]

function useListTranslations(t: TranslationFunction) {
  return (key: string): string[] => {
    const value = t(key, { returnObjects: true }) as unknown

    if (Array.isArray(value)) return value as string[]
    if (typeof value === "string" && value.trim().length > 0) return [value]

    return []
  }
}

export function TermsOfServiceClient({ locale }: { locale: string }) {
  const { t, i18n } = useTranslation("terms-of-service")
  const tList = useListTranslations(t)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let isMounted = true

    const ensureLanguage = async () => {
      try {
        if (i18n.language !== locale) {
          await i18n.changeLanguage(locale)
        }
        if (isMounted) {
          setReady(true)
        }
      } catch {
        if (isMounted) {
          setReady(true)
        }
      }
    }

    void ensureLanguage()

    return () => {
      isMounted = false
    }
  }, [i18n, locale])

  if (!ready) {
    return null
  }

  return (
    <DocsPage lastUpdate="2025-01-01">
      <DocsBody>
        <h1>{t("title")}</h1>

        <p>
          <strong>{t("lastUpdatedLabel")}</strong> {t("lastUpdatedValue")}
        </p>

        <h2>{t("acceptance.title")}</h2>
        <p>{t("acceptance.content")}</p>

        <h2>{t("serviceDescription.title")}</h2>
        <p>{t("serviceDescription.intro")}</p>
        <ul>
          {tList("serviceDescription.livestock").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>{t("serviceDescription.platformIntro")}</p>
        <ul>
          {tList("serviceDescription.platformItems").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("accounts.title")}</h2>
        <h3>{t("accounts.creation.title")}</h3>
        <ul>
          {tList("accounts.creation.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("accounts.roles.title")}</h3>
        <p>{t("accounts.roles.intro")}</p>
        <ul>
          <li>{t("accounts.roles.buyer")}</li>
          <li>{t("accounts.roles.seller")}</li>
        </ul>

        <h2>{t("seller.title")}</h2>
        <h3>{t("seller.registration.title")}</h3>
        <ul>
          {tList("seller.registration.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("seller.capacity.title")}</h3>
        <ul>
          {tList("seller.capacity.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("orders.title")}</h2>
        <h3>{t("orders.placement.title")}</h3>
        <ul>
          {tList("orders.placement.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("orders.offers.title")}</h3>
        <ul>
          {tList("orders.offers.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("orders.cancellation.title")}</h3>
        <ul>
          {tList("orders.cancellation.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h4>{t("orders.nonAcceptance.noticeTitle")}</h4>
        <ul>
          {tList("orders.nonAcceptance.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("payments.title")}</h2>
        <h3>{t("payments.orderProcessing.title")}</h3>
        <ul>
          {tList("payments.orderProcessing.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("payments.serviceFees.title")}</h3>
        <p>{t("payments.serviceFees.intro")}</p>
        <ul>
          {tList("payments.serviceFees.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("payments.feeTerms.title")}</h3>
        <ul>
          {tList("payments.feeTerms.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("payments.referral.title")}</h3>
        <p>{t("payments.referral.intro")}</p>
        <p>
          <strong>{t("payments.referral.ratesTitle")}</strong>
        </p>
        <ul>
          {tList("payments.referral.rates").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("payments.referral.termsTitle")}</strong>
        </p>
        <ul>
          {tList("payments.referral.terms").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("payments.pricing.title")}</h3>
        <ul>
          {tList("payments.pricing.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("delivery.title")}</h2>
        <h3>{t("delivery.requirements.title")}</h3>
        <ul>
          {tList("delivery.requirements.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("delivery.transport.title")}</h3>
        <p>{t("delivery.transport.intro")}</p>
        <p>
          <strong>{t("delivery.transport.optionsTitle")}</strong>
        </p>
        <ul>
          {tList("delivery.transport.options").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("delivery.transport.negotiationTitle")}</strong>
        </p>
        <ul>
          {tList("delivery.transport.negotiation").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("delivery.transport.expenseTitle")}</strong>
        </p>
        <ul>
          {tList("delivery.transport.expense").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("delivery.process.title")}</h3>
        <ul>
          {tList("delivery.process.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("delivery.verification.title")}</h3>
        <p>
          <strong>{t("delivery.verification.noticeTitle")}</strong>
        </p>
        <p>
          <strong>{t("delivery.verification.requirementsTitle")}</strong>
        </p>
        <ul>
          {tList("delivery.verification.requirements").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("delivery.verification.finalityTitle")}</strong>
        </p>
        <ul>
          {tList("delivery.verification.finality").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("delivery.verification.roleTitle")}</strong>
        </p>
        <ul>
          {tList("delivery.verification.role").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("quality.title")}</h2>
        <h3>{t("quality.product.title")}</h3>
        <p>
          <strong>{t("quality.product.requirementsTitle")}</strong>
        </p>
        <ul>
          {tList("quality.product.requirements").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("quality.product.standardsTitle")}</strong>
        </p>
        <ul>
          {tList("quality.product.standards").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("quality.fraud.title")}</h3>
        <p>
          <strong>{t("quality.fraud.commitmentTitle")}</strong>
        </p>
        <ul>
          {tList("quality.fraud.commitment").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("quality.fraud.activitiesTitle")}</strong>
        </p>
        <ul>
          {tList("quality.fraud.activities").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h4>{t("quality.fraud.reportingTitle")}</h4>
        <p>{t("quality.fraud.reportingIntro")}</p>
        <ul>
          {tList("quality.fraud.reporting").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("quality.fraud.responseTitle")}</strong>
        </p>
        <ul>
          {tList("quality.fraud.response").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("quality.disputes.title")}</h3>
        <ul>
          {tList("quality.disputes.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("reviews.title")}</h2>
        <h3>{t("reviews.process.title")}</h3>
        <ul>
          {tList("reviews.process.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("reviews.performance.title")}</h3>
        <ul>
          {tList("reviews.performance.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("disputes.title")}</h2>
        <h3>{t("disputes.categories.title")}</h3>
        <p>{t("disputes.categories.intro")}</p>
        <ul>
          {tList("disputes.categories.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("disputes.process.title")}</h3>
        <ul>
          {tList("disputes.process.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("suspension.title")}</h2>
        <h3>{t("suspension.reasons.title")}</h3>
        <ul>
          {tList("suspension.reasons.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("suspension.ban.title")}</h3>
        <ul>
          {tList("suspension.ban.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("support.title")}</h2>
        <h3>{t("support.categories.title")}</h3>
        <p>{t("support.categories.intro")}</p>
        <ul>
          {tList("support.categories.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("support.process.title")}</h3>
        <ul>
          {tList("support.process.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("dataProtection.title")}</h2>
        <h3>{t("dataProtection.collection.title")}</h3>
        <ul>
          {tList("dataProtection.collection.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("dataProtection.usage.title")}</h3>
        <ul>
          {tList("dataProtection.usage.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("ip.title")}</h2>
        <h3>{t("ip.platform.title")}</h3>
        <ul>
          {tList("ip.platform.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("ip.user.title")}</h3>
        <ul>
          {tList("ip.user.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("liability.title")}</h2>
        <h3>{t("liability.availability.title")}</h3>
        <ul>
          {tList("liability.availability.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("liability.risks.title")}</h3>
        <ul>
          {tList("liability.risks.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("modifications.title")}</h2>
        <h3>{t("modifications.updates.title")}</h3>
        <ul>
          {tList("modifications.updates.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("modifications.notification.title")}</h3>
        <ul>
          {tList("modifications.notification.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("governingLaw.title")}</h2>
        <h3>{t("governingLaw.applicable.title")}</h3>
        <ul>
          {tList("governingLaw.applicable.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <h3>{t("governingLaw.disputes.title")}</h3>
        <ul>
          {tList("governingLaw.disputes.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("contact.title")}</h2>
        <p>{t("contact.intro")}</p>
        <ul>
          {tList("contact.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("severability.title")}</h2>
        <p>{t("severability.content")}</p>

        <h2>{t("entireAgreement.title")}</h2>
        <p>{t("entireAgreement.content")}</p>

        <hr />
        <p>
          <strong>{t("footer")}</strong>
        </p>
      </DocsBody>
    </DocsPage>
  )
}
