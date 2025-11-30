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

import { Logo } from "./components/Logo"

interface PasswordResetEmailProps {
  resetLink: string
  userName: string
  isSettingPassword?: boolean
}

export function PasswordResetEmail({
  resetLink,
  userName,
  isSettingPassword = false,
}: PasswordResetEmailProps) {
  const actionTextCapitalized = isSettingPassword ? "Set" : "Reset"

  return (
    <Html>
      <Head />
      <Preview>{actionTextCapitalized} your password</Preview>
      <Body style={main}>
        <Container style={container}>
          <Logo />
          <Heading style={heading}>
            {isSettingPassword ? "Set Your Password" : "Password Reset Request"}
          </Heading>
          <Section>
            <Text style={paragraph}>Hi {userName},</Text>
            <Text style={paragraph}>
              {isSettingPassword ? (
                <>
                  You can now set a password for your account. This will allow
                  you to sign in with your email and password in addition to
                  using Google sign-in. Click the button below to set your
                  password:
                </>
              ) : (
                <>
                  Someone (hopefully you) has requested to reset the password
                  for your account. Click the button below to reset your
                  password:
                </>
              )}
            </Text>
            <Button href={resetLink} style={button}>
              {actionTextCapitalized} Password
            </Button>
            <Text style={paragraph}>
              {isSettingPassword ? (
                <>
                  If you did not request to set a password, please ignore this
                  email or contact support if you have concerns.
                </>
              ) : (
                <>
                  If you did not request a password reset, please ignore this
                  email or contact support if you have concerns.
                </>
              )}
            </Text>
            <Text style={paragraph}>
              This password reset link will expire in 1 hour.
            </Text>
            <Text style={paragraph}>
              If the button above doesn&apos;t work, copy and paste this URL
              into your browser:
            </Text>
            <Text style={code}>{resetLink}</Text>
            <Text style={paragraph}>
              Thanks,
              <br />
              The Team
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
