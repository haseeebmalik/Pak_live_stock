/*eslint-disable import/order, sort-imports, @typescript-eslint/no-unnecessary-condition*/
/**
 * Server-side push notification translations.
 * Used when sending web push so each user receives notifications in their preferred locale.
 */

import { db } from "@package/db"

export type PushLocale = "en" | "ur"

const PUSH_KEYS = [
  "sellerSentOffer",
  "sellerAcceptedCounterOffer",
  "orderReceivedFromSeller",
  "sellerDeliveredOrder",
  "sellerDispatchedOrder",
  "buyerSentCounterOffer",
  "buyerAcceptedOffer",
  "buyerOnTheWay",
  "buyerArrivedAtFarm",
  "dispatchToBuyer",
  "dispatchToSeller",
  "driverArrivedAtFarmToBuyer",
  "driverArrivedAtFarmToSeller",
  "orderArrivedToBuyer",
  "orderArrivedToSeller",
  "orderDeliveredToBuyer",
  "orderDeliveredToSeller",
  "viewDetail",
] as const

export type PushMessageKey = (typeof PUSH_KEYS)[number]

export interface PushParams {
  sellerName?: string
  buyerName?: string
  driverName?: string
  formattedPricePerUnit?: string
  unit?: string
  formattedTotalAmount?: string
  orderId?: string
}

interface PushMessages {
  title: string
  body: string
}

const PUSH_TRANSLATIONS: Record<
  PushLocale,
  Record<PushMessageKey, PushMessages | string>
> = {
  en: {
    sellerSentOffer: {
      title: "🚨 {{sellerName}} Sent You an Offer!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    sellerAcceptedCounterOffer: {
      title: "✅ {{sellerName}} Accepted Your Counter Offer!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    orderReceivedFromSeller: {
      title: "✅ Order Received from {{sellerName}}!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}. Thank you for trusting VitoFarms!",
    },
    sellerDeliveredOrder: {
      title: "📦 {{sellerName}} Delivered Your Order!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}. Thank you for trusting VitoFarms!",
    },
    sellerDispatchedOrder: {
      title: "🚚 {{sellerName}} Dispatched Your Order!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    buyerSentCounterOffer: {
      title: "💬 {{buyerName}} Sent You a Counter Offer!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    buyerAcceptedOffer: {
      title: "✅ {{buyerName}} Accepted Your Offer!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    buyerOnTheWay: {
      title: "🚗 {{buyerName}} is On The Way!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    buyerArrivedAtFarm: {
      title: "📍 {{buyerName}} Arrived at Your Farm!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    dispatchToBuyer: {
      title: "🚚 {{sellerName}} Dispatched Your Order!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    dispatchToSeller: {
      title: "🚚 Your Order Has Been Dispatched!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    driverArrivedAtFarmToBuyer: {
      title: "📍 Your Driver Arrived at {{sellerName}}'s Farm!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    driverArrivedAtFarmToSeller: {
      title: "📍 {{buyerName}}'s Driver Arrived at Your Farm!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    orderArrivedToBuyer: {
      title: "📍 Your Order from {{sellerName}} Has Arrived!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    orderArrivedToSeller: {
      title: "📍 {{driverName}} Arrived at Buyer Location!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    orderDeliveredToBuyer: {
      title: "✅ Your Order from {{sellerName}} is Delivered!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    orderDeliveredToSeller: {
      title: "✅ {{driverName}} Delivered Your Order!",
      body: "Price: {{formattedPricePerUnit}}/{{unit}}, Total: {{formattedTotalAmount}}. Order ID: {{orderId}}",
    },
    viewDetail: "View Detail",
  },
  ur: {
    sellerSentOffer: {
      title: "🚨 {{sellerName}} نے آپ کو آفر بھیجی!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    sellerAcceptedCounterOffer: {
      title: "✅ {{sellerName}} نے آپ کی کاؤنٹر آفر قبول کر لی!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    orderReceivedFromSeller: {
      title: "✅ {{sellerName}} سے آرڈر موصول ہو گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}. وائٹو فارمز پر بھروسہ کرنے کا شکریہ!",
    },
    sellerDeliveredOrder: {
      title: "📦 {{sellerName}} نے آپ کا آرڈر ڈیلیور کر دیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}. وائٹو فارمز پر بھروسہ کرنے کا شکریہ!",
    },
    sellerDispatchedOrder: {
      title: "🚚 {{sellerName}} نے آپ کا آرڈر روانہ کر دیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    buyerSentCounterOffer: {
      title: "💬 {{buyerName}} نے آپ کو کاؤنٹر آفر بھیجی!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    buyerAcceptedOffer: {
      title: "✅ {{buyerName}} نے آپ کی آفر قبول کر لی!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    buyerOnTheWay: {
      title: "🚗 {{buyerName}} راستے میں ہے!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    buyerArrivedAtFarm: {
      title: "📍 {{buyerName}} آپ کے فارم پر پہنچ گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    dispatchToBuyer: {
      title: "🚚 {{sellerName}} نے آپ کا آرڈر روانہ کر دیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    dispatchToSeller: {
      title: "🚚 آپ کا آرڈر روانہ ہو گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    driverArrivedAtFarmToBuyer: {
      title: "📍 آپ کا ڈرائیور {{sellerName}} کے فارم پر پہنچ گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    driverArrivedAtFarmToSeller: {
      title: "📍 {{buyerName}} کا ڈرائیور آپ کے فارم پر پہنچ گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    orderArrivedToBuyer: {
      title: "📍 {{sellerName}} سے آپ کا آرڈر پہنچ گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    orderArrivedToSeller: {
      title: "📍 {{driverName}} خریدار کے پاس پہنچ گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    orderDeliveredToBuyer: {
      title: "✅ {{sellerName}} سے آپ کا آرڈر ڈیلیور ہو گیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    orderDeliveredToSeller: {
      title: "✅ {{driverName}} نے آپ کا آرڈر ڈیلیور کر دیا!",
      body: "قیمت: {{formattedPricePerUnit}}/{{unit}}, کل: {{formattedTotalAmount}}. آرڈر ID: {{orderId}}",
    },
    viewDetail: "تفصیل دیکھیں",
  },
}

function interpolate(template: string, params: PushParams): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: keyof PushParams) => {
    const value = params[key]
    return value !== undefined && value !== null ? String(value) : ""
  })
}

/**
 * Get translated title and body for a push notification.
 * For keys that are just a string (e.g. viewDetail), returns { title: value, body: "" }.
 */
export function getPushMessage(
  locale: PushLocale,
  key: PushMessageKey,
  params: PushParams = {}
): { title: string; body: string } {
  const normalizedLocale = locale === "ur" ? "ur" : "en"
  const entry = PUSH_TRANSLATIONS[normalizedLocale][key]
  if (typeof entry === "string") {
    return { title: interpolate(entry, params), body: "" }
  }
  return {
    title: interpolate(entry.title, params),
    body: interpolate(entry.body, params),
  }
}

/**
 * Get translated "View Detail" action label for push notification buttons.
 */
export function getPushViewDetailLabel(locale: PushLocale): string {
  const entry = PUSH_TRANSLATIONS[locale === "ur" ? "ur" : "en"].viewDetail
  return typeof entry === "string" ? entry : (entry as PushMessages).title
}

/**
 * Fetch user's preferred locale from DB. Defaults to "en" if not set or user not found.
 */
export async function getPreferredLocale(userId: string): Promise<PushLocale> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { preferredLocale: true },
  })
  const locale = user?.preferredLocale
  return locale === "ur" ? "ur" : "en"
}

/**
 * Batch-fetch preferred locales for multiple users (one DB round-trip).
 * Use when notifying multiple recipients (e.g. buyer + seller) to avoid N+1.
 */
export async function getPreferredLocales(
  userIds: string[]
): Promise<Map<string, PushLocale>> {
  const uniqueIds = [...new Set(userIds)].filter(Boolean)
  if (uniqueIds.length === 0) return new Map()

  const users = await db.user.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true, preferredLocale: true },
  })
  const map = new Map<string, PushLocale>()
  for (const u of users) {
    map.set(u.id, u.preferredLocale === "ur" ? "ur" : "en")
  }
  for (const id of uniqueIds) {
    if (!map.has(id)) map.set(id, "en")
  }
  return map
}
