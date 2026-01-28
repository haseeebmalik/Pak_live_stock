import { NextResponse } from "next/server"

import { getMarketingUrl } from "@/lib/marketing-url"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const base = new URL(getMarketingUrl())
    const targetUrl = `${base.toString()}api/support/tickets`

    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    const responseBody = await response
      .json()
      .catch(() => ({ error: "Invalid response from support service" }))

    return NextResponse.json(responseBody, { status: response.status })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Error proxying support ticket from dashboard:", error)

    return NextResponse.json(
      { error: "Failed to submit support request" },
      { status: 500 }
    )
  }
}
