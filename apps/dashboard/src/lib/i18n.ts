/* eslint-disable import/order, sort-imports */
import { defaultLocale, LOCALE_STORAGE_KEY, locales } from "@package/utils"
import i18nextInstance from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"

// Import translation files
import commonEn from "../../public/locales/en/common.json"
import commonUr from "../../public/locales/ur/common.json"
import dashboardEn from "../../public/locales/en/dashboard.json"
import dashboardUr from "../../public/locales/ur/dashboard.json"
import orderCreateEn from "../../public/locales/en/orderCreate.json"
import orderCreateUr from "../../public/locales/ur/orderCreate.json"
import orderDetailEn from "../../public/locales/en/orderDetail.json"
import orderDetailUr from "../../public/locales/ur/orderDetail.json"
import orderAllEn from "../../public/locales/en/orderAll.json"
import orderAllUr from "../../public/locales/ur/orderAll.json"
import farmsEn from "../../public/locales/en/farms.json"
import farmsUr from "../../public/locales/ur/farms.json"
import farmDetailEn from "../../public/locales/en/farmDetail.json"
import farmDetailUr from "../../public/locales/ur/farmDetail.json"
import createFarmEn from "../../public/locales/en/createFarm.json"
import createFarmUr from "../../public/locales/ur/createFarm.json"
import editFarmEn from "../../public/locales/en/editFarm.json"
import editFarmUr from "../../public/locales/ur/editFarm.json"
import profileEn from "../../public/locales/en/profile.json"
import profileUr from "../../public/locales/ur/profile.json"
import authEn from "../../public/locales/en/auth.json"
import authUr from "../../public/locales/ur/auth.json"
import negotiationEn from "../../public/locales/en/negotiation.json"
import negotiationUr from "../../public/locales/ur/negotiation.json"
import transportVerifyEn from "../../public/locales/en/transportVerify.json"
import transportVerifyUr from "../../public/locales/ur/transportVerify.json"
import farmManagementEn from "../../public/locales/en/farmManagement.json"
import farmManagementUr from "../../public/locales/ur/farmManagement.json"

const resources = {
  en: {
    common: commonEn,
    dashboard: dashboardEn,
    orderCreate: orderCreateEn,
    orderDetail: orderDetailEn,
    orderAll: orderAllEn,
    farms: farmsEn,
    farmDetail: farmDetailEn,
    createFarm: createFarmEn,
    editFarm: editFarmEn,
    profile: profileEn,
    auth: authEn,
    negotiation: negotiationEn,
    transportVerify: transportVerifyEn,
    farmManagement: farmManagementEn,
  },
  ur: {
    common: commonUr,
    dashboard: dashboardUr,
    orderCreate: orderCreateUr,
    orderDetail: orderDetailUr,
    orderAll: orderAllUr,
    farms: farmsUr,
    farmDetail: farmDetailUr,
    createFarm: createFarmUr,
    editFarm: editFarmUr,
    profile: profileUr,
    auth: authUr,
    negotiation: negotiationUr,
    transportVerify: transportVerifyUr,
    farmManagement: farmManagementUr,
  },
}

void i18nextInstance
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: defaultLocale,
    supportedLngs: locales,
    resources,
    ns: [
      "common",
      "dashboard",
      "orderCreate",
      "orderDetail",
      "orderAll",
      "farms",
      "farmDetail",
      "createFarm",
      "editFarm",
      "profile",
      "auth",
      "negotiation",
      "transportVerify",
      "farmManagement",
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
