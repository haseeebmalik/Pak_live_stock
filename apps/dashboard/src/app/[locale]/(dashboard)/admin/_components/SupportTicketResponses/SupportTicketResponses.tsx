import { Badge } from "@package/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Typography } from "@package/ui/typography"
import { formatDateToMonthDayYear } from "@package/utils"

import type { RouterOutputs } from "@package/api"

type SupportTicketResponsesProps = {
  responses: RouterOutputs["admin"]["support"]["getById"]["responses"]
}

export function SupportTicketResponses({
  responses,
}: SupportTicketResponsesProps) {
  if (responses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Responses</CardTitle>
        </CardHeader>
        <CardContent>
          <Typography variant="muted">No responses yet.</Typography>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Responses ({responses.length})</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {responses.map((response) => (
          <section
            key={response.id}
            className="flex flex-col gap-3 rounded-lg border p-4"
          >
            <section className="flex flex-wrap items-center justify-between gap-2">
              <section className="flex items-center gap-2">
                {response.isCustomerResponse ? (
                  <Badge className="bg-blue-50 text-blue-800" variant="outline">
                    Customer
                  </Badge>
                ) : (
                  <Badge
                    className="bg-green-50 text-green-800"
                    variant="outline"
                  >
                    Support Agent
                  </Badge>
                )}
                {response.isInternal && (
                  <Badge className="bg-gray-50 text-gray-800" variant="outline">
                    Internal
                  </Badge>
                )}
              </section>
              <Typography className="text-sm" variant="muted">
                {formatDateToMonthDayYear(response.createdAt)}
              </Typography>
            </section>

            {response.responder && (
              <section className="flex flex-col">
                <Typography className="text-sm font-bold">Responder</Typography>
                <Typography className="text-sm">
                  {response.responder.name ?? response.responder.email}
                </Typography>
              </section>
            )}

            <section className="flex flex-col">
              <Typography className="text-sm font-bold">Message</Typography>
              <Typography className="whitespace-pre-wrap text-sm">
                {response.message}
              </Typography>
            </section>
          </section>
        ))}
      </CardContent>
    </Card>
  )
}
