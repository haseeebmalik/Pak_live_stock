import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@package/ui/form"
import { Input } from "@package/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@package/ui/select"

import { useStepOneOnboarding } from "../../_hooks/useStepOneOnboarding"
import { MultiStepLayout } from "../MultiStepLayout/MultiStepLayout"
import { StepLayout } from "../StepLayout/StepLayout"

export function StepOne() {
  const { form, onSubmit } = useStepOneOnboarding()

  return (
    <StepLayout
      handleSubmit={form.handleSubmit((values) => onSubmit(values))}
      isLoading={form.formState.isSubmitting}
    >
      <MultiStepLayout title="What's your name?">
        <Form {...form}>
          <form
            className="w-full space-y-2"
            onSubmit={(e) => e.preventDefault()}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input
                      disabled={form.formState.isSubmitting}
                      placeholder="Name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/** Role selection added for single-step onboarding */}
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <FormControl>
                    <Select
                      defaultValue={field.value}
                      disabled={form.formState.isSubmitting}
                      onValueChange={(v) => field.onChange(v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {/** Keep role names as-is */}
                        <SelectItem value="CLIENT">Buyer</SelectItem>
                        <SelectItem value="SUPPLIER">Seller</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </MultiStepLayout>
    </StepLayout>
  )
}
