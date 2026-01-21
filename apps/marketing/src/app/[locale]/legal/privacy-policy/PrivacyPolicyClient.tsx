/* eslint-disable import/order*/
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { DocsBody, DocsPage } from "fumadocs-ui/page"

type TranslationFunction = ReturnType<typeof useTranslation>["t"]

function useListTranslations(t: TranslationFunction) {
  return (key: string): string[] => {
    const value = t(key, { returnObjects: true }) as unknown

    if (Array.isArray(value)) {
      return value as string[]
    }

    if (typeof value === "string" && value.trim().length > 0) {
      return [value]
    }

    return []
  }
}

export function PrivacyPolicyClient({ locale }: { locale: string }) {
  const { t, i18n } = useTranslation("privacy-policy")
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
    <DocsPage lastUpdate="2024-12-19">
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

        <h2>{t("informationWeCollect.title")}</h2>

        <h3>{t("informationWeCollect.personalInfo.title")}</h3>
        <p>{t("informationWeCollect.personalInfo.content")}</p>

        <p>
          <strong>
            {t("informationWeCollect.personalInfo.account.title")}
          </strong>
        </p>
        <ul>
          {tList("informationWeCollect.personalInfo.account.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <p>
          <strong>{t("informationWeCollect.personalInfo.seller.title")}</strong>
        </p>
        <ul>
          {tList("informationWeCollect.personalInfo.seller.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <p>
          <strong>{t("informationWeCollect.personalInfo.buyer.title")}</strong>
        </p>
        <ul>
          {tList("informationWeCollect.personalInfo.buyer.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <p>
          <strong>
            {t("informationWeCollect.personalInfo.communication.title")}
          </strong>
        </p>
        <ul>
          {tList("informationWeCollect.personalInfo.communication.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h3>{t("informationWeCollect.technical.title")}</h3>
        <ul>
          {tList("informationWeCollect.technical.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("informationWeCollect.transaction.title")}</h3>
        <ul>
          {tList("informationWeCollect.transaction.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h2>{t("howWeUse.title")}</h2>

        <h3>{t("howWeUse.service.title")}</h3>
        <ul>
          {tList("howWeUse.service.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("howWeUse.platform.title")}</h3>
        <ul>
          {tList("howWeUse.platform.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("howWeUse.communication.title")}</h3>
        <ul>
          {tList("howWeUse.communication.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("howWeUse.analytics.title")}</h3>
        <ul>
          {tList("howWeUse.analytics.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("legalBasis.title")}</h2>
        <p>{t("legalBasis.content")}</p>
        <ul>
          {tList("legalBasis.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("informationSharing.title")}</h2>

        <h3>{t("informationSharing.thirdParty.title")}</h3>
        <p>{t("informationSharing.thirdParty.content")}</p>
        <ul>
          {tList("informationSharing.thirdParty.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("informationSharing.businessPartners.title")}</h3>
        <ul>
          {tList("informationSharing.businessPartners.items").map(
            (item, index) => (
              <li key={index}>{item}</li>
            )
          )}
        </ul>

        <h3>{t("informationSharing.legal.title")}</h3>
        <p>{t("informationSharing.legal.content")}</p>
        <ul>
          {tList("informationSharing.legal.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("informationSharing.businessTransfers.title")}</h3>
        <p>{t("informationSharing.businessTransfers.content")}</p>

        <h2>{t("dataSecurity.title")}</h2>

        <h3>{t("dataSecurity.measures.title")}</h3>
        <p>{t("dataSecurity.measures.content")}</p>
        <ul>
          {tList("dataSecurity.measures.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("dataSecurity.retention.title")}</h3>
        <p>{t("dataSecurity.retention.content")}</p>
        <ul>
          {tList("dataSecurity.retention.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("yourRights.title")}</h2>

        <h3>{t("yourRights.access.title")}</h3>
        <p>{t("yourRights.access.content")}</p>
        <ul>
          {tList("yourRights.access.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("yourRights.deletion.title")}</h3>
        <p>{t("yourRights.deletion.content")}</p>
        <ul>
          {tList("yourRights.deletion.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("yourRights.communication.title")}</h3>
        <p>{t("yourRights.communication.content")}</p>
        <ul>
          {tList("yourRights.communication.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("yourRights.portability.title")}</h3>
        <p>{t("yourRights.portability.content")}</p>

        <h2>{t("cookies.title")}</h2>

        <h3>{t("cookies.types.title")}</h3>
        <p>{t("cookies.types.content")}</p>
        <ul>
          {tList("cookies.types.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("cookies.management.title")}</h3>
        <p>{t("cookies.management.content")}</p>
        <ul>
          {tList("cookies.management.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("internationalTransfers.title")}</h2>
        <p>{t("internationalTransfers.content")}</p>
        <ul>
          {tList("internationalTransfers.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("childrenPrivacy.title")}</h2>
        <p>{t("childrenPrivacy.content")}</p>

        <h2>{t("changes.title")}</h2>
        <p>{t("changes.content")}</p>
        <ul>
          {tList("changes.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
        <p>{t("changes.continued")}</p>

        <h2>{t("contact.title")}</h2>
        <p>{t("contact.content")}</p>
        <p>
          <strong>{t("contact.team")}</strong>
          <br />
          {t("contact.email")}
        </p>

        <h2>{t("complaints.title")}</h2>
        <p>{t("complaints.content")}</p>
        <ul>
          {tList("complaints.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h2>{t("governingLaw.title")}</h2>
        <p>{t("governingLaw.content")}</p>

        <h2>{t("pakistaniLaw.title")}</h2>

        <h3>{t("pakistaniLaw.bill.title")}</h3>
        <p>{t("pakistaniLaw.bill.content")}</p>
        <ul>
          {tList("pakistaniLaw.bill.items").map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>

        <h3>{t("pakistaniLaw.secp.title")}</h3>
        <p>{t("pakistaniLaw.secp.content")}</p>

        <hr />
        <p>
          <strong>{t("footer")}</strong>
        </p>
      </DocsBody>
    </DocsPage>
  )
}
