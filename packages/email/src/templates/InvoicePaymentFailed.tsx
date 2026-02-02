import {
  Body,
  Container,
  Head,
  Html,
  Link,
  Preview,
  Tailwind,
  Text,
} from "@react-email/components"

import { getEmailTranslations } from "../locales"
import Footer from "./components/footer"

type InvoicePaymentFailedProps = {
  email: string
  portalUrl: string
  locale?: string | null
}

export default function InvoicePaymentFailed({
  email,
  portalUrl,
  locale,
}: InvoicePaymentFailedProps) {
  const t = getEmailTranslations(locale).invoicePaymentFailed
  return (
    <Html>
      <Head />
      <Preview>{t.preview}</Preview>
      <Tailwind>
        <Body className="m-auto bg-white font-sans">
          <Container className="my-10 flex max-w-[500px] rounded border border-solid border-gray-200 px-10 py-5">
            <Text className="text-2xl font-extrabold">{t.heading}</Text>
            <Text className="text-sm leading-6 text-black">{t.body}</Text>
            <Link
              className="mt-4 inline-block cursor-pointer rounded bg-green-600 px-4 py-2 text-white"
              href={portalUrl}
            >
              {t.button}
            </Link>
            <Text className="text-sm leading-6 text-black">{t.feedback}</Text>
            <Text className="text-sm font-light leading-6 text-gray-400">
              {t.signoff}
            </Text>
            <Footer email={email} locale={locale} />
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
