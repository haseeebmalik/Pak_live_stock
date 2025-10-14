"use client"

import { useState } from "react"

import { Button } from "@package/ui/button"
import { Copy } from "lucide-react"

export function CopyPhoneButton({ phoneNumber }: { phoneNumber: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phoneNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (_err) {
      // swallow silently
    }
  }

  return (
    <Button
      className="size-6 p-0 hover:bg-gray-200"
      size="sm"
      title={copied ? "Copied!" : "Copy phone number"}
      variant="ghost"
      onClick={handleCopy}
    >
      <Copy
        className={`size-3 ${copied ? "text-green-600" : "text-gray-500"}`}
      />
    </Button>
  )
}
