import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "VitoFarms | FAQ  | Poultry Marketplace",
  description:
    "Answers to common questions about buying and selling bulk live chicken on VitoFarms, including orders, offers, delivery, and payments.",
}

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
