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

export function ReturnRefundPolicyClient({ locale }: { locale: string }) {
  const { t, i18n } = useTranslation("return-refund-policy")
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
          <strong>{t("effectiveDate")}</strong> {t("date")}
          <br />
          <strong>{t("lastUpdated")}</strong> {t("date")}
        </p>

        <h2>{t("introduction.title")}</h2>
        <p>{t("introduction.content")}</p>
        <p>{t("introduction.agreement")}</p>

        <hr />

        <h2>{t("important.title")}</h2>
        <p>
          <strong>{t("important.critical")}</strong>
        </p>
        <ul>
          <li>
            <strong>{t("important.deadline")}</strong>
          </li>
          <li>{t("important.noLateReports")}</li>
          <li>{t("important.startTime")}</li>
          <li>{t("important.autoReject")}</li>
          <li>{t("important.enforcement")}</li>
        </ul>
        <p>
          <strong>{t("important.note")}</strong>
        </p>

        <hr />

        <h2>{t("verification.title")}</h2>

        <h3>{t("verification.pickup.title")}</h3>
        <p>{t("verification.pickup.content")}</p>
        <p>
          <strong>{t("verification.pickup.payment.title")}</strong>
        </p>
        <ul>
          {tList("verification.pickup.payment.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("verification.pickup.rejection.title")}</strong>
        </p>
        <ul>
          {tList("verification.pickup.rejection.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("verification.delivery.title")}</h3>
        <p>{t("verification.delivery.content")}</p>
        <p>
          <strong>{t("verification.delivery.confirmation.title")}</strong>
        </p>
        <ul>
          {tList("verification.delivery.confirmation.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>
        <p>
          <strong>{t("verification.delivery.payment.title")}</strong>
        </p>
        <ul>
          {tList("verification.delivery.payment.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("paymentRecommendations.title")}</h2>

        <h3>{t("paymentRecommendations.bestPractices.title")}</h3>
        <p>{t("paymentRecommendations.bestPractices.content")}</p>
        <ul>
          {tList("paymentRecommendations.bestPractices.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h3>{t("paymentRecommendations.nonInvolvement.title")}</h3>
        <p>
          <strong>{t("paymentRecommendations.nonInvolvement.notice")}</strong>
        </p>
        <ul>
          {tList("paymentRecommendations.nonInvolvement.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h2>{t("serviceFee.title")}</h2>

        <h3>{t("serviceFee.collection.title")}</h3>
        <ul>
          {tList("serviceFee.collection.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("serviceFee.disputes.title")}</h3>
        <p>
          <strong>{t("serviceFee.disputes.refund.title")}</strong>
        </p>
        <ul>
          {tList("serviceFee.disputes.refund.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("serviceFee.disputes.resolution.title")}</strong>
        </p>
        <ul>
          {tList("serviceFee.disputes.resolution.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("serviceFee.reportedDelivery.title")}</h3>
        <ul>
          {tList("serviceFee.reportedDelivery.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("reporting.title")}</h2>

        <h3>{t("reporting.mandatory.title")}</h3>
        <ol>
          {tList("reporting.mandatory.steps").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ol>

        <h3>{t("reporting.consequences.title")}</h3>
        <ul>
          {tList("reporting.consequences.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("disputeResolution.title")}</h2>

        <h3>{t("disputeResolution.filing.title")}</h3>
        <p>
          <strong>{t("disputeResolution.filing.warning")}</strong>
        </p>
        <ol>
          {tList("disputeResolution.filing.steps").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ol>

        <h3>{t("disputeResolution.timeline.title")}</h3>
        <ul>
          {tList("disputeResolution.timeline.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("refundEligibility.title")}</h2>

        <h3>{t("refundEligibility.serviceFee.title")}</h3>
        <p>{t("refundEligibility.serviceFee.content")}</p>
        <ul>
          {tList("refundEligibility.serviceFee.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("refundEligibility.nonRefundable.title")}</h3>
        <p>{t("refundEligibility.nonRefundable.content")}</p>
        <ul>
          {tList("refundEligibility.nonRefundable.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("userResponsibilities.title")}</h2>

        <h3>{t("userResponsibilities.buyer.title")}</h3>
        <ul>
          {tList("userResponsibilities.buyer.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("userResponsibilities.seller.title")}</h3>
        <ul>
          {tList("userResponsibilities.seller.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("platformProtection.title")}</h2>

        <h3>{t("platformProtection.quality.title")}</h3>
        <p>{t("platformProtection.quality.content")}</p>
        <ul>
          {tList("platformProtection.quality.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("platformProtection.support.title")}</h3>
        <p>{t("platformProtection.support.content")}</p>
        <ul>
          {tList("platformProtection.support.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("policyUpdates.title")}</h2>

        <h3>{t("policyUpdates.changes.title")}</h3>
        <ul>
          {tList("policyUpdates.changes.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("policyUpdates.contact.title")}</h3>
        <p>{t("policyUpdates.contact.content")}</p>

        <h2>{t("acceptance.title")}</h2>
        <p>{t("acceptance.content")}</p>

        <hr />
        <p>
          <strong>{t("footer")}</strong>
        </p>
      </DocsBody>
    </DocsPage>
  )
}
