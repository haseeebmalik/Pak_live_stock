import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Tailwind,
  Text,
} from "@react-email/components"

import { getEmailTranslations } from "../locales"
import Footer from "./components/footer"

type TrialEndingSoonProps = {
  email: string
  portalUrl: string
  locale?: string | null
}

export default function TrialEndingSoon({
  email,
  portalUrl,
  locale,
}: TrialEndingSoonProps) {
  const t = getEmailTranslations(locale).trialEndingSoon
  const profileUrl = process.env.NEXT_PUBLIC_APP_URL
    ? `${process.env.NEXT_PUBLIC_APP_URL}/profile`
    : ""
  return (
    <Html>
      <Head />
      <Preview>{t.preview}</Preview>
      <Tailwind>
        <Body className="m-auto bg-white font-sans">
          <Container className="mx-auto my-10 max-w-[500px] rounded border border-solid border-gray-200 px-10 py-5">
            <Heading className="mx-0 my-7 p-0 text-center text-xl font-semibold text-black">
              {t.heading}
            </Heading>
            <Text className="text-sm leading-6 text-black">{t.hi}</Text>
            <Text className="text-sm leading-6 text-black">{t.intro}</Text>
            <Text className="text-sm leading-6 text-black">{t.body}</Text>
            <Link href={portalUrl}>{t.manageLink}</Link>
            <Text>
              {t.orVisit}{" "}
              {profileUrl ? <Link href={profileUrl}>{profileUrl}</Link> : ""}
            </Text>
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
