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

const resources = {
  en: { common: commonEn, contact: contactEn, faq: faqEn },
  ur: { common: commonUr, contact: contactUr, faq: faqUr },
}

const i18nextInstance = createInstance()

void i18nextInstance
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: defaultLocale,
    supportedLngs: locales,
    resources,
    ns: ["common", "contact", "faq"],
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
