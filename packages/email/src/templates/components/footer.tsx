import { Hr, Tailwind, Text } from "@react-email/components"

import { getEmailTranslations } from "../../locales"

export default function Footer({
  email,
  marketing,
  locale,
}: {
  email: string
  marketing?: boolean
  locale?: string | null
}) {
  if (marketing) {
    return null
  }

  const t = getEmailTranslations(locale).footer
  return (
    <Tailwind>
      <Hr className="mx-0 my-6 w-full border border-gray-200" />
      <Text className="text-[12px] leading-6 text-gray-500">
        {t.intended} <span className="text-black">{email}</span>.{" "}
        {t.notExpecting}
      </Text>
    </Tailwind>
  )
}
