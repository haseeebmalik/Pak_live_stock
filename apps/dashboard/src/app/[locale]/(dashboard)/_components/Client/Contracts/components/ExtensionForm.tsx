"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@package/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"
import { Textarea } from "@package/ui/textarea"
import { useForm } from "react-hook-form"
import { z } from "zod"

const extensionFormSchema = z.object({
  extensionDays: z
    .number()
    .min(1, "Extension must be at least 1 day")
    .max(365, "Extension cannot exceed 365 days"),
  reason: z
    .string()
    .min(10, "Please provide a reason (minimum 10 characters)")
    .max(500, "Reason cannot exceed 500 characters"),
})

type ExtensionFormData = z.infer<typeof extensionFormSchema>

type ExtensionFormProps = {
  maxExtensionDays?: number
  lastOrderDeliveryDate?: string
  isRequesting: boolean
  onSubmit: (data: ExtensionFormData) => Promise<void>
  onCancel: () => void
}

export function ExtensionForm({
  maxExtensionDays,
  lastOrderDeliveryDate,
  isRequesting,
  onSubmit,
  onCancel,
}: ExtensionFormProps) {
  const form = useForm<ExtensionFormData>({
    resolver: zodResolver(extensionFormSchema),
    defaultValues: {
      extensionDays: 30,
      reason: "",
    },
  })

  const formatDateOnly = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "2-digit",
    }).format(date)
  }

  const calculateExtensionStartDate = (extensionDays: number) => {
    if (!lastOrderDeliveryDate) return null

    const lastDelivery = new Date(lastOrderDeliveryDate)
    const extensionStart = new Date(lastDelivery)
    extensionStart.setDate(extensionStart.getDate() + 1) // Next day after last delivery

    const extensionEnd = new Date(extensionStart)
    extensionEnd.setDate(extensionEnd.getDate() + extensionDays - 1) // -1 because start day counts

    return {
      startDate: extensionStart,
      endDate: extensionEnd,
    }
  }

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="extensionDays"
          render={({ field }) => {
            const extensionDates = calculateExtensionStartDate(field.value)
            return (
              <FormItem>
                <FormLabel>Extension Duration (Days)</FormLabel>
                <FormControl>
                  <Input
                    max={maxExtensionDays || 365}
                    min="1"
                    type="number"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
                {maxExtensionDays && (
                  <p className="text-sm text-muted-foreground">
                    Maximum allowed: {maxExtensionDays} days
                  </p>
                )}
                {extensionDates && field.value > 0 && (
                  <div className="mt-2 rounded-md bg-blue-50 p-3 text-sm">
                    <p className="font-medium text-blue-900">
                      Extension Period:
                    </p>
                    <p className="text-blue-700">
                      {formatDateOnly(extensionDates.startDate.toISOString())} →{" "}
                      {formatDateOnly(extensionDates.endDate.toISOString())}
                    </p>
                    <p className="mt-1 text-xs text-blue-600">
                      Starts the day after last delivery (
                      {formatDateOnly(lastOrderDeliveryDate!)})
                    </p>
                  </div>
                )}
              </FormItem>
            )
          }}
        />

        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Reason for Extension</FormLabel>
              <FormControl>
                <Textarea
                  className="min-h-[100px]"
                  placeholder="Please explain why you need to extend this contract..."
                  {...field}
                />
              </FormControl>
              <FormMessage />
              <p className="text-sm text-muted-foreground">
                {field.value.length || 0}/500 characters
              </p>
            </FormItem>
          )}
        />

        <div className="flex gap-2">
          <Button
            className="flex-1"
            type="button"
            variant="outline"
            onClick={() => {
              onCancel()
              form.reset()
            }}
          >
            Cancel
          </Button>
          <Button className="flex-1" disabled={isRequesting} type="submit">
            {isRequesting ? "Submitting..." : "Submit Request"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
