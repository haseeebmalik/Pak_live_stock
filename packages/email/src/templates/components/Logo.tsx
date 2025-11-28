import { Img, Link } from "@react-email/components"

interface LogoProps {
  size?: "sm" | "md" | "lg"
  alt?: string
}

export function Logo({ size = "lg", alt = "VitoFarms" }: LogoProps) {
  // Use server-side environment variables (no NEXT_PUBLIC_ prefix needed on server)
  const marketingUrl = process.env.NEXTAUTH_URL

  // IMPORTANT: Gmail cannot load localhost images!
  // Use production URL even in development for email images
  const isLocalhost = marketingUrl?.includes("localhost")

  let logoBaseUrl: string | undefined
  if (isLocalhost) {
    // Use server-side environment variable
    logoBaseUrl = process.env.NEXTAUTH_URL
  } else if (marketingUrl?.includes("app.")) {
    logoBaseUrl = marketingUrl.replace("app.", "")
  } else {
    logoBaseUrl = marketingUrl
  }

  const logoUrl = `${logoBaseUrl}/logo.svg`

  // Industry standard: Use fluid/percentage-based sizing instead of fixed pixels
  // This creates inherent responsiveness without relying on media queries
  const sizeConfig = {
    sm: { width: "60px", maxWidth: "60px" }, // 60px base, scales down naturally
    md: { width: "80px", maxWidth: "80px" }, // 80px base, scales down naturally
    lg: { width: "100px", maxWidth: "100px" }, // 100px base, scales down naturally (mobile-first)
  }

  const { width, maxWidth } = sizeConfig[size]

  // Industry standard: Table-based layout for maximum email client compatibility
  return (
    <table
      border={0}
      cellPadding="0"
      cellSpacing="0"
      role="presentation"
      style={{
        width: "100%",
        marginBottom: "20px",
      }}
    >
      <tr>
        <td
          align="center"
          style={{
            padding: "0",
            lineHeight: "1",
          }}
        >
          <Link
            href={marketingUrl}
            style={{
              display: "inline-block",
              textDecoration: "none",
              border: "none",
            }}
          >
            <Img
              alt={alt}
              src={logoUrl}
              width={width}
              style={{
                display: "block",
                maxWidth: maxWidth,
                width: width,
                height: "auto",
                margin: "0 auto",
                border: "none",
                outline: "none",
                // Fluid scaling: Image naturally scales down on smaller screens
                // No media queries needed - this works across all email clients
              }}
            />
          </Link>
        </td>
      </tr>
    </table>
  )
}

export default Logo
