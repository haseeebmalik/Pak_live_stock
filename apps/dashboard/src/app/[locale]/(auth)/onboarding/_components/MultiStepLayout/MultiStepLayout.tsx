import { Typography } from "@package/ui/typography"
import { cn } from "@package/utils"

type OnboardingLayoutProps = React.HTMLAttributes<HTMLDivElement> & {
  children: React.ReactNode
  title: string
  description?: string
}

export function MultiStepLayout({
  children,
  title,
  description,
  className,
}: OnboardingLayoutProps) {
  return (
    <section className="flex w-full justify-center">
      <section
        className={cn("flex w-full flex-col items-center gap-6", className)}
      >
        <div className="space-y-2 text-center">
          <Typography className="text-pretty text-center" variant="h1">
            {title}
          </Typography>
          {description && (
            <Typography className="text-pretty text-center text-muted-foreground">
              {description}
            </Typography>
          )}
        </div>
        <section className="mt-2 w-full">{children}</section>
      </section>
    </section>
  )
}
