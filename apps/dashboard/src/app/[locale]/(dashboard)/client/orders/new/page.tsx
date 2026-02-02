import dynamic from "next/dynamic"

// OrderPlacement uses client-side i18n; disable SSR to avoid hydration text mismatches (same approach as marketing site).
// Import from the component file directly so we don't pull in the Client/Orders barrel (which re-exports OrderDetailsHeader etc. and triggers "use client" errors).
const OrderPlacement = dynamic(
  () =>
    import("../../../_components/Client/Orders/components/OrderPlacement").then(
      (mod) => ({ default: mod.OrderPlacement })
    ),
  { ssr: false, loading: () => null }
)

export default function NewOrderPage() {
  return <OrderPlacement />
}
