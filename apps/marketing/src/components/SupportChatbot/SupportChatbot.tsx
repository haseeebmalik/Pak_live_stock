"use client"

import type React from "react"
import { useState } from "react"

import { Button } from "@package/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@package/ui/card"
import { Input } from "@package/ui/input"
import { Textarea } from "@package/ui/textarea"
import {
  CheckCircle,
  HelpCircle,
  Mail,
  MessageCircle,
  Phone,
  Send,
  X,
} from "lucide-react"

interface SupportFormData {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
}

const quickResponses = [
  { id: "general", label: "General Question", icon: HelpCircle },
  { id: "technical", label: "Technical Support", icon: Phone },
  { id: "payments", label: "Payments Inquiry", icon: Mail },
  { id: "partnership", label: "Partnership", icon: MessageCircle },
]

export function SupportChatbot() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showQuickResponses, setShowQuickResponses] = useState(true)
  const [contactMethod, setContactMethod] = useState<"email" | "phone">("email")
  const [formData, setFormData] = useState<SupportFormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })

  const handleInputChange = (field: keyof SupportFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    // basic client-side validation based on selected contact method
    if (contactMethod === "email" && !formData.email) {
      setError("Please enter your email")
      setIsLoading(false)
      return
    }
    if (contactMethod === "phone" && !formData.phone) {
      setError("Please enter your phone number")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setIsSubmitted(true)

        // Reset form after 3 seconds
        setTimeout(() => {
          setIsSubmitted(false)
          setIsOpen(false)
          setFormData({
            name: "",
            email: "",
            phone: "",
            subject: "",
            message: "",
          })
          setShowQuickResponses(true)
        }, 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.error || "Failed to submit support request")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickResponse = (type: string) => {
    const subjects = {
      general: "General Question",
      technical: "Technical Support",
      payments: "Payments Inquiry",
      partnership: "Partnership Inquiry",
    }

    setFormData((prev) => ({
      ...prev,
      subject: subjects[type as keyof typeof subjects],
    }))
    setShowQuickResponses(false)
  }

  const toggleChatbot = () => {
    setIsOpen(!isOpen)
    if (isOpen) {
      setIsSubmitted(false)
      setShowQuickResponses(true)
      setError(null)
    }
  }

  const renderChatContent = () => {
    if (isSubmitted) {
      return (
        <div className="flex flex-col items-center justify-center space-y-4 py-8">
          <CheckCircle className="size-12 text-green-500" />
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              Message Sent!
            </h3>
            <p className="text-sm text-gray-600">
              We&apos;ll get back to you within 24 hours.
            </p>
          </div>
        </div>
      )
    }

    if (showQuickResponses) {
      return (
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="mb-2 text-lg font-semibold text-gray-900">
              How can we help you?
            </h3>
            <p className="text-sm text-gray-600">
              Choose a category to get started
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {quickResponses.map((response) => {
              const IconComponent = response.icon
              return (
                <Button
                  key={response.id}
                  className="flex h-auto flex-col items-center space-y-1 rounded-lg py-3 hover:border-orange-300 hover:bg-orange-50 sm:space-y-2 sm:py-4"
                  variant="outline"
                  onClick={() => handleQuickResponse(response.id)}
                >
                  <IconComponent className="size-4 sm:size-5" />
                  <span className="text-center text-xs font-medium leading-tight">
                    {response.label}
                  </span>
                </Button>
              )
            })}
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-4">
        <div className="mb-2 flex items-center justify-between md:mb-1">
          <Button
            className="h-7 shrink-0 rounded-lg px-2 text-xs text-gray-600 hover:text-gray-900"
            size="sm"
            variant="ghost"
            onClick={() => setShowQuickResponses(true)}
          >
            <span className="hidden sm:inline">← Back</span>
            <span className="sm:hidden">←</span>
          </Button>
          <h3 className="flex-1 px-2 text-center text-sm font-semibold text-gray-900 md:text-xs">
            Send us a message
          </h3>
          <div className="w-8 shrink-0 sm:w-16" /> {/* Responsive spacer */}
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form className="space-y-1 md:space-y-2" onSubmit={handleSubmit}>
          <div>
            <label
              className="mb-0.5 block text-xs font-medium text-gray-700"
              htmlFor="name"
            >
              Name *
            </label>
            <Input
              required
              className="h-8 w-full rounded-lg text-xs md:h-8"
              id="name"
              placeholder="Your name"
              type="text"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
            />
          </div>

          {/* Contact method selector */}
          <div>
            <span className="mb-1 block text-xs font-medium text-gray-700">
              Preferred contact
            </span>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input
                  checked={contactMethod === "email"}
                  className="size-3"
                  name="contactMethod"
                  type="radio"
                  value="email"
                  onChange={() => {
                    setContactMethod("email")
                    setFormData((prev) => ({ ...prev, phone: "" }))
                  }}
                />
                <span>Email</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input
                  checked={contactMethod === "phone"}
                  className="size-3"
                  name="contactMethod"
                  type="radio"
                  value="phone"
                  onChange={() => {
                    setContactMethod("phone")
                    setFormData((prev) => ({ ...prev, email: "" }))
                  }}
                />
                <span>Phone</span>
              </label>
            </div>
          </div>

          {contactMethod === "email" ? (
            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="email"
              >
                Email*
              </label>
              <Input
                className="h-8 w-full rounded-lg text-xs md:h-8"
                id="email"
                placeholder="your.email@example.com"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
              />
            </div>
          ) : (
            <div>
              <label
                className="mb-0.5 block text-xs font-medium text-gray-700"
                htmlFor="phone"
              >
                Phone*
              </label>
              <Input
                className="h-8 w-full rounded-lg text-xs md:h-8"
                id="phone"
                placeholder="e.g. +92 300 1234567"
                type="tel"
                value={formData.phone || ""}
                onChange={(e) => handleInputChange("phone", e.target.value)}
              />
            </div>
          )}

          <div>
            <label
              className="mb-0.5 block text-xs font-medium text-gray-700"
              htmlFor="subject"
            >
              Subject *
            </label>
            <Input
              required
              className="h-8 w-full rounded-lg text-xs md:h-8"
              id="subject"
              placeholder="What's this about?"
              type="text"
              value={formData.subject}
              onChange={(e) => handleInputChange("subject", e.target.value)}
            />
          </div>

          <div>
            <label
              className="mb-0.5 block text-xs font-medium text-gray-700"
              htmlFor="message"
            >
              Message *
            </label>
            <Textarea
              required
              className="w-full resize-none rounded-lg text-xs md:min-h-[60px]"
              id="message"
              placeholder="Describe your question or issue..."
              rows={2}
              value={formData.message}
              onChange={(e) => handleInputChange("message", e.target.value)}
            />
          </div>

          <Button
            className="h-8 w-full rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 md:h-8"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? (
              <>
                <div className="mr-1 size-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span className="text-xs">Sending...</span>
              </>
            ) : (
              <>
                <Send className="mr-1 size-3" />
                <span className="text-xs">Send Message</span>
              </>
            )}
          </Button>
        </form>
      </div>
    )
  }

  return (
    <>
      {/* Floating Chat Button */}
      <button
        aria-label="Open support chat"
        className="fixed bottom-4 right-4 z-50 flex size-12 items-center justify-center rounded-full bg-orange-600 text-white shadow-lg transition-all duration-300 hover:scale-110 hover:bg-orange-700 hover:shadow-xl sm:bottom-6 sm:right-6 sm:size-14"
        onClick={toggleChatbot}
      >
        {isOpen ? (
          <X className="size-5 sm:size-6" />
        ) : (
          <MessageCircle className="size-5 sm:size-6" />
        )}
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4">
          {/* Backdrop */}
          <div
            aria-label="Close support chat"
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            role="button"
            tabIndex={0}
            onClick={toggleChatbot}
            onKeyDown={(e) => e.key === "Enter" && toggleChatbot()}
          />

          {/* Chat Card */}
          <Card className="relative my-6 flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-xl duration-300 animate-in slide-in-from-bottom-4 sm:my-8 sm:max-h-[85vh] sm:slide-in-from-right-4">
            <CardHeader className="sticky top-0 z-10 rounded-t-xl bg-orange-600 py-3 text-white md:py-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold md:text-sm">
                  Support Center
                </CardTitle>
                <Button
                  className="size-6 p-0 text-white hover:bg-white/20"
                  size="sm"
                  variant="ghost"
                  onClick={toggleChatbot}
                >
                  <X className="size-3" />
                </Button>
              </div>
              <p className="text-xs text-orange-100 md:text-xs">
                How can we help you today?
              </p>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-4 pt-6 sm:p-6 sm:pt-8 md:p-4">
              {renderChatContent()}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
