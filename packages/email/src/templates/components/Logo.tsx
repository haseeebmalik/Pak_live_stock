import { Text } from "@react-email/components"

interface LogoProps {
  size?: "sm" | "md" | "lg"
  alt?: string
}

export function Logo({ size = "lg", alt = "VitoFarms" }: LogoProps) {
  // Font size configuration based on size prop
  const sizeConfig = {
    sm: { fontSize: "24px", fontWeight: "500" },
    md: { fontSize: "28px", fontWeight: "500" },
    lg: { fontSize: "32px", fontWeight: "500" },
  }

  const { fontSize, fontWeight } = sizeConfig[size]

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
          <Text
            style={{
              fontSize: fontSize,
              fontWeight: fontWeight,
              margin: "0",
              color: "#000000",
              fontFamily: "Arial, sans-serif",
            }}
          >
            {alt}
          </Text>
        </td>
      </tr>
    </table>
  )
}

export default Logo
