/* eslint-disable react/jsx-max-depth, import/order, react/jsx-sort-props   */
import { Card, CardContent } from "@package/ui/card"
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
import { useState } from "react"

import { Button } from "@package/ui/button"
import { Info, Languages, User, UserCircle } from "lucide-react"
import { useTranslation } from "react-i18next"

import { SUPPORTED_LOCALES } from "@package/utils"

import { useStepOneOnboarding } from "../../_hooks/useStepOneOnboarding"
import { MultiStepLayout } from "../MultiStepLayout/MultiStepLayout"
import { StepLayout } from "../StepLayout/StepLayout"

export function StepOne() {
  const { form, onSubmit } = useStepOneOnboarding()
  const { i18n } = useTranslation()
  const [cardLanguage, setCardLanguage] = useState<"en" | "ur">("en")
  const isUrdu = cardLanguage === "ur"

  const toggleCardLanguage = () => {
    setCardLanguage(cardLanguage === "en" ? "ur" : "en")
  }

  // Get translations for the selected card language
  const getCardTranslation = (key: string) => {
    return i18n.t(key, { lng: cardLanguage, ns: "common" })
  }

  return (
    <StepLayout
      handleSubmit={form.handleSubmit((values) => onSubmit(values))}
      isLoading={form.formState.isSubmitting}
    >
      <MultiStepLayout title="What's your name?">
        <Form {...form}>
          <form
            className="w-full space-y-6"
            onSubmit={(e) => e.preventDefault()}
          >
            {/* Name Input Section */}
            <Card className="border-2 border-gray-200 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="pt-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-base font-semibold">
                        <User className="size-4 text-primary" />
                        Name
                      </FormLabel>
                      <FormControl>
                        <Input
                          className="h-12 text-base"
                          disabled={form.formState.isSubmitting}
                          placeholder="Enter your full name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Role Selection Section */}
            <Card className="border-2 border-gray-200 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="pt-6">
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-base font-semibold">
                        <UserCircle className="size-4 text-primary" />
                        Role
                      </FormLabel>
                      <FormControl>
                        <Select
                          defaultValue={field.value}
                          disabled={form.formState.isSubmitting}
                          onValueChange={(v) => field.onChange(v)}
                        >
                          <SelectTrigger className="h-12 text-base">
                            <SelectValue placeholder="Select your role" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="CLIENT">Buyer</SelectItem>
                            <SelectItem value="SELLER">Seller</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Info Guide Section - Inside Role Card (Translated based on language selection) */}
                <div className="mt-6 rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50/50 to-indigo-50/30 px-3 py-4 md:px-4">
                  <div className="mb-3 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={toggleCardLanguage}
                      className="h-8 gap-1.5 text-xs"
                    >
                      <Languages className="size-3.5" />
                      {SUPPORTED_LOCALES[cardLanguage === "en" ? "ur" : "en"]}
                    </Button>
                  </div>
                  <div className="flex flex-col gap-3 md:flex-row md:gap-4">
                    {/* Icon - Top center on mobile, left on desktop */}
                    <div className="flex justify-center md:shrink-0 md:justify-start">
                      <div className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 shadow-sm">
                        <Info className="size-5 text-blue-600" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1 space-y-3">
                      <h3
                        className="break-words text-center text-base font-semibold text-gray-900"
                        dir={isUrdu ? "rtl" : "ltr"}
                      >
                        {getCardTranslation("onboarding.notSureTitle")}
                      </h3>
                      <div
                        className="space-y-2.5 text-sm leading-relaxed text-gray-700"
                        dir={isUrdu ? "rtl" : "ltr"}
                      >
                        <p>
                          <span className="font-semibold text-gray-900">
                            {getCardTranslation("onboarding.poultryFarmers")}
                          </span>{" "}
                          {getCardTranslation("onboarding.poultryFarmersDesc")}{" "}
                          <span className="font-semibold text-primary">
                            Seller
                          </span>
                          {isUrdu && " منتخب کریں"}
                          {!isUrdu && " Choose"}
                        </p>
                        <p>
                          <span className="font-semibold text-gray-900">
                            {getCardTranslation("onboarding.transporters")}
                          </span>{" "}
                          {getCardTranslation("onboarding.transportersDesc")}{" "}
                          <span className="font-semibold text-primary">
                            Buyer
                          </span>
                          {isUrdu && " منتخب کریں"}
                          {!isUrdu && " Choose"}
                        </p>
                        <p>
                          <span className="font-semibold text-gray-900">
                            {getCardTranslation("onboarding.partners")}
                          </span>{" "}
                          {getCardTranslation("onboarding.partnersDesc")}{" "}
                          <span className="font-semibold text-primary">
                            Buyer
                          </span>
                          {isUrdu && " منتخب کریں"}
                          {!isUrdu && " Choose"}
                        </p>
                      </div>
                      <div
                        className="mt-4 rounded-md border border-green-200 bg-gradient-to-r from-green-50/80 to-emerald-50/60 p-3"
                        dir={isUrdu ? "rtl" : "ltr"}
                      >
                        <p className="text-xs leading-relaxed text-gray-700">
                          <span className="font-semibold text-green-700">
                            {getCardTranslation("onboarding.earnMore")}
                          </span>{" "}
                          {getCardTranslation("onboarding.earnMoreDesc")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>
      </MultiStepLayout>
    </StepLayout>
  )
}
