import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components"

import { getEmailTranslations } from "../locales"

interface PasswordResetEmailProps {
  resetLink: string
  userName: string
  isSettingPassword?: boolean
  locale?: string | null
}

export function PasswordResetEmail({
  resetLink,
  userName,
  isSettingPassword = false,
  locale,
}: PasswordResetEmailProps) {
  const t = getEmailTranslations(locale).passwordReset
  const isSet = !!isSettingPassword
  return (
    <Html>
      <Head />
      <Preview>{isSet ? t.setPreview : t.resetPreview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={heading}>
            {isSet ? t.setHeading : t.resetHeading}
          </Heading>
          <Section>
            <Text style={paragraph}>
              {t.hi} {userName},
            </Text>
            <Text style={paragraph}>{isSet ? t.setIntro : t.resetIntro}</Text>
            <Button href={resetLink} style={button}>
              {isSet ? t.setButton : t.resetButton}
            </Button>
            <Text style={paragraph}>{isSet ? t.setIgnore : t.resetIgnore}</Text>
            <Text style={paragraph}>{t.expiry}</Text>
            <Text style={paragraph}>{t.copyLink}</Text>
            <Text style={code}>{resetLink}</Text>
            <Text style={paragraph}>
              {t.thanks}
              <br />
              {t.team}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

// Styles
const main = {
  backgroundColor: "#f6f9fc",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
}

const container = {
  backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
  marginBottom: "64px",
  borderRadius: "5px",
  boxShadow: "0 2px 5px rgba(0, 0, 0, 0.05)",
}

const heading = {
  fontSize: "32px",
  lineHeight: "1.3",
  fontWeight: "700",
  color: "#484848",
  padding: "17px 0 0",
}

const paragraph = {
  margin: "0 0 15px",
  fontSize: "15px",
  lineHeight: "1.4",
  color: "#3c4149",
}

const button = {
  backgroundColor: "#5850eb",
  borderRadius: "5px",
  color: "#fff",
  fontSize: "15px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  width: "210px",
  padding: "14px 7px",
  margin: "20px auto",
}

const code = {
  fontFamily: "monospace",
  fontWeight: "400",
  padding: "1px 4px",
  backgroundColor: "#f6f9fc",
  letterSpacing: "-0.3px",
  fontSize: "14px",
  borderRadius: "4px",
  color: "#3c4149",
  wordBreak: "break-all" as const,
}

export default PasswordResetEmail
