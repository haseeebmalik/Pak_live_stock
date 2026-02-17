/* eslint-disable import/order */
import { defaultLocale, LOCALE_STORAGE_KEY, locales } from "@package/utils"
import { createInstance } from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"

// Import translation files
import commonEn from "../../public/locales/en/common.json"
import commonUr from "../../public/locales/ur/common.json"
import contactEn from "../../public/locales/en/contact.json"
import contactUr from "../../public/locales/ur/contact.json"
import faqEn from "../../public/locales/en/faq.json"
import faqUr from "../../public/locales/ur/faq.json"
import partnershipEn from "../../public/locales/en/partnership.json"
import partnershipUr from "../../public/locales/ur/partnership.json"
import farmManagementEn from "../../public/locales/en/farm-management.json"
import farmManagementUr from "../../public/locales/ur/farm-management.json"
import privacyPolicyEn from "../../public/locales/en/privacy-policy.json"
import privacyPolicyUr from "../../public/locales/ur/privacy-policy.json"
import termsOfServiceEn from "../../public/locales/en/terms-of-service.json"
import termsOfServiceUr from "../../public/locales/ur/terms-of-service.json"
import returnRefundPolicyEn from "../../public/locales/en/return-refund-policy.json"
import returnRefundPolicyUr from "../../public/locales/ur/return-refund-policy.json"
import shippingServicePolicyEn from "../../public/locales/en/shipping-service-policy.json"
import shippingServicePolicyUr from "../../public/locales/ur/shipping-service-policy.json"
import pricingEn from "../../public/locales/en/pricing.json"
import pricingUr from "../../public/locales/ur/pricing.json"
import howToUseVitofarmsEn from "../../public/locales/en/how-to-use-vitofarms.json"
import howToUseVitofarmsUr from "../../public/locales/ur/how-to-use-vitofarms.json"

const resources = {
  en: {
    common: commonEn,
    contact: contactEn,
    faq: faqEn,
    partnership: partnershipEn,
    "farm-management": farmManagementEn,
    "privacy-policy": privacyPolicyEn,
    "terms-of-service": termsOfServiceEn,
    "return-refund-policy": returnRefundPolicyEn,
    "shipping-service-policy": shippingServicePolicyEn,
    pricing: pricingEn,
    "how-to-use-vitofarms": howToUseVitofarmsEn,
  },
  ur: {
    common: commonUr,
    contact: contactUr,
    faq: faqUr,
    partnership: partnershipUr,
    "farm-management": farmManagementUr,
    "privacy-policy": privacyPolicyUr,
    "terms-of-service": termsOfServiceUr,
    "return-refund-policy": returnRefundPolicyUr,
    "shipping-service-policy": shippingServicePolicyUr,
    pricing: pricingUr,
    "how-to-use-vitofarms": howToUseVitofarmsUr,
  },
}

const i18nextInstance = createInstance()

void i18nextInstance
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: defaultLocale,
    supportedLngs: locales,
    resources,
    ns: [
      "common",
      "contact",
      "faq",
      "partnership",
      "farm-management",
      "privacy-policy",
      "terms-of-service",
      "return-refund-policy",
      "shipping-service-policy",
      "pricing",
      "how-to-use-vitofarms",
    ],
    defaultNS: "common",

    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: LOCALE_STORAGE_KEY,
      caches: ["localStorage"],
    },

    interpolation: {
      escapeValue: false,
    },

    react: {
      useSuspense: false,
    },
  })

export const i18n = i18nextInstance
