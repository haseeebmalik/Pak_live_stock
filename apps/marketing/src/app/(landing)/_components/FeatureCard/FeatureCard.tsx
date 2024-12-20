import { Card } from "@package/ui/card"
import { Typography } from "@package/ui/typography"

type FeatureCardProps = {
  title: string
  text: string
  icon: React.ReactNode
}

export function FeatureCard({ title, text, icon }: FeatureCardProps) {
  return (
    <Card className="mr-1 h-[270px] w-full p-9 md:p-16">
      {icon}
      <Typography className="mb-2" variant="h3">
        {title}
      </Typography>
      <Typography>{text}</Typography>
    </Card>
  )
}
