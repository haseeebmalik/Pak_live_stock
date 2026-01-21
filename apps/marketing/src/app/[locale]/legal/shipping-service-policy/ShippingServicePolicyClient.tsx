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

export function ShippingServicePolicyClient({ locale }: { locale: string }) {
  const { t, i18n } = useTranslation("shipping-service-policy")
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

        <h2>{t("nonInvolvement.title")}</h2>

        <h3>{t("nonInvolvement.noDirect.title")}</h3>
        <p>
          <strong>{t("nonInvolvement.noDirect.notice")}</strong>
        </p>
        <ul>
          {tList("nonInvolvement.noDirect.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("nonInvolvement.userResponsibility.title")}</h3>
        <ul>
          {tList("nonInvolvement.userResponsibility.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h2>{t("transportationOptions.title")}</h2>

        <h3>{t("transportationOptions.negotiation.title")}</h3>
        <p>{t("transportationOptions.negotiation.content")}</p>
        <ul>
          {tList("transportationOptions.negotiation.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h3>{t("transportationOptions.serviceOptions.title")}</h3>
        <p>{t("transportationOptions.serviceOptions.content")}</p>
        <p>
          <strong>
            {t("transportationOptions.serviceOptions.option1.title")}
          </strong>
        </p>
        <ul>
          {tList("transportationOptions.serviceOptions.option1.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>
        <p>
          <strong>
            {t("transportationOptions.serviceOptions.option2.title")}
          </strong>
        </p>
        <ul>
          {tList("transportationOptions.serviceOptions.option2.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>
        <p>
          <strong>
            {t("transportationOptions.serviceOptions.option3.title")}
          </strong>
        </p>
        <ul>
          {tList("transportationOptions.serviceOptions.option3.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h3>{t("transportationOptions.mutualAgreement.title")}</h3>
        <p>
          <strong>{t("transportationOptions.mutualAgreement.critical")}</strong>
        </p>
        <ul>
          {tList("transportationOptions.mutualAgreement.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h2>{t("userResponsibilities.title")}</h2>

        <h3>{t("userResponsibilities.buyer.title")}</h3>
        <p>{t("userResponsibilities.buyer.content")}</p>
        <ul>
          {tList("userResponsibilities.buyer.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("userResponsibilities.seller.title")}</h3>
        <p>{t("userResponsibilities.seller.content")}</p>
        <ul>
          {tList("userResponsibilities.seller.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("reporting.title")}</h2>

        <h3>{t("reporting.rights.title")}</h3>
        <p>{t("reporting.rights.content")}</p>
        <p>
          <strong>{t("reporting.rights.issuesTitle")}</strong>
        </p>
        <ul>
          {tList("reporting.rights.issues").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("reporting.how.title")}</h3>
        <ol>
          {tList("reporting.how.steps").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ol>

        <h3>{t("reporting.timeline.title")}</h3>
        <ul>
          {tList("reporting.timeline.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("platformActions.title")}</h2>

        <h3>{t("platformActions.investigation.title")}</h3>
        <ol>
          {tList("platformActions.investigation.steps").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ol>

        <h3>{t("platformActions.types.title")}</h3>
        <p>{t("platformActions.types.content")}</p>
        <p>
          <strong>{t("platformActions.types.account.title")}</strong>
        </p>
        <ul>
          {tList("platformActions.types.account.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("platformActions.types.platform.title")}</strong>
        </p>
        <ul>
          {tList("platformActions.types.platform.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>
          <strong>{t("platformActions.types.serviceFee.title")}</strong>
        </p>
        <p>{t("platformActions.types.serviceFee.content")}</p>

        <h3>{t("platformActions.dispute.title")}</h3>
        <ul>
          {tList("platformActions.dispute.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("bestPractices.title")}</h2>

        <h3>{t("bestPractices.communication.title")}</h3>
        <p>{t("bestPractices.communication.content")}</p>
        <ul>
          {tList("bestPractices.communication.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("bestPractices.planning.title")}</h3>
        <ul>
          {tList("bestPractices.planning.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("limitations.title")}</h2>

        <h3>{t("limitations.platform.title")}</h3>
        <p>{t("limitations.platform.content")}</p>
        <ul>
          {tList("limitations.platform.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("limitations.user.title")}</h3>
        <ul>
          {tList("limitations.user.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("providers.title")}</h2>

        <h3>{t("providers.thirdParty.title")}</h3>
        <p>{t("providers.thirdParty.content")}</p>
        <ul>
          {tList("providers.thirdParty.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("providers.agreements.title")}</h3>
        <ul>
          {tList("providers.agreements.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("orderCompletion.title")}</h2>

        <h3>{t("orderCompletion.status.title")}</h3>
        <ul>
          {tList("orderCompletion.status.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("orderCompletion.delays.title")}</h3>
        <p>{t("orderCompletion.delays.content")}</p>
        <ul>
          {tList("orderCompletion.delays.items").map((item, index) => (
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
        <ul>
          {tList("acceptance.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>{t("acceptance.footer")}</p>

        <hr />
        <p>
          <strong>{t("footer")}</strong>
        </p>
      </DocsBody>
    </DocsPage>
  )
}
