/*eslint-disable react/jsx-sort-props*/
import { cn } from "@package/utils"

type LogoProps = {
  className?: string
  size?: "sm" | "md" | "lg" | "xl" | "xxl" | "xxxl"
}

export function Logo({ className, size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: "h-8",
    md: "h-10",
    lg: "h-12",
    xl: "h-16",
    xxl: "h-20",
    xxxl: "h-24",
  }

  return (
    <section
      className={cn("flex items-center gap-2 font-semibold", className)}
      style={{
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        textRendering: "optimizeLegibility",
      }}
    >
      <img
        alt="vitoFarms Logo"
        className={cn(
          "w-auto max-w-full flex-shrink-0 object-contain",
          sizeClasses[size]
        )}
        decoding="async"
        loading="eager"
        src="/logo.svg"
        style={{
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
          imageRendering: "crisp-edges",
        }}
      />
    </section>
  )
}
