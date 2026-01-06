/*eslint-disable import/order, @typescript-eslint/no-unnecessary-condition, max-depth, max-lines, sort-imports, no-nested-ternary, @typescript-eslint/no-explicit-any*/
import { TRPCError } from "@trpc/server"
import Safepay from "@sfpy/node-core"
import crypto from "crypto"

import type {
  CreateCheckoutArgs,
  CreateCustomerArgs,
  CreateRefundArgs,
  ProcessWebhookArgs,
  SafePayCheckoutResponse,
  SafePayCustomerResponse,
  SafePayPaymentStatus,
  SafePayRefundResponse,
  // SafePayWebhookPayload,
  SafePayWebhookData,
} from "../types/safepay.types"

import { SafePayState, SafePayWebhookType } from "../types/safepay.types"
import { safePayRepository } from "../repository/safepay.repository"
import { formatId } from "../utils/id-formatter.utils"

type SafePayLoginResponse = {
  data?: {
    list?: Array<{
      token?: string
    }>
  }
  [key: string]: unknown
}

type SafePayAuthResponse = {
  data?: {
    session?: string
    token?: string
  }
  error?: {
    message?: string
  }
  message?: string
  [key: string]: unknown
}

type SafePayCustomerPayload = {
  first_name: string
  email: string
  is_guest: boolean
  last_name?: string
  phone_number?: string
  country?: string
  use_synthetic?: boolean
}

class SafePayService {
  private secretKey: string // Secret key for server-side API operations
  private publicKey: string // Public key for client-side operations (optional)
  private environment: "sandbox" | "production"
  private webhookSecret: string
  private baseUrl: string
  private authToken: string | null = null // Cached JWT token if using JWT auth
  private tokenExpiry: number | null = null // Token expiry timestamp
  private cachedClientId: string | null = null // Cached Client ID from previous auth response
  private merchantEmail: string // Merchant email for authentication
  private merchantPassword: string // Merchant password for authentication
  // Official Safepay SDK instance
  // Note: Safepay can be called as a function (not just with 'new')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private safepaySDK: any

  constructor() {
    // Secret key is required for server-side API calls (checkout, status, refunds)
    this.secretKey = process.env.SAFEPAY_SECRET_KEY || ""
    // Public key is optional, used for client-side operations if needed
    this.publicKey = process.env.SAFEPAY_PUBLIC_KEY || ""
    this.environment =
      (process.env.SAFEPAY_ENVIRONMENT as "sandbox" | "production") || "sandbox"
    this.webhookSecret = process.env.SAFEPAY_WEBHOOK_SECRET || ""
    this.baseUrl =
      this.environment === "production"
        ? "https://api.getsafepay.com"
        : "https://sandbox.api.getsafepay.com"

    // Initialize official Safepay SDK for webhook verification
    // According to Safepay docs: call as function, not with 'new'
    // const safepay = require('@sfpy/node-core')('SAFEPAY_SECRET_KEY', {...})
    try {
      // Handle both CommonJS and ES module imports
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SafepayConstructor = (Safepay as any).default || Safepay

      if (typeof SafepayConstructor === "function") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.safepaySDK = SafepayConstructor(this.secretKey, {
          authType: "secret",
          host: this.baseUrl,
        })
      } else {
        // If it's already an object, use it directly
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.safepaySDK = SafepayConstructor
      }
    } catch (error) {
      console.error(
        "❌ [SafePay] Failed to initialize SDK in constructor:",
        error
      )
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      this.safepaySDK = null
    }

    // Auth endpoints might use a different base URL
    // Try both the main API URL and potentially auth-specific URLs

    // Merchant authentication credentials for JWT token generation
    // Client ID will be fetched from merchant login API, not stored in env
    this.merchantEmail = process.env.SAFEPAY_MERCHANT_EMAIL || ""
    this.merchantPassword = process.env.SAFEPAY_MERCHANT_PASSWORD || ""

    if (!this.secretKey) {
      console.warn(
        "SafePay Secret Key not configured - server-side operations will fail"
      )
    }
  }

  /**
   * Validate if a string is a valid JWT token format
   * JWT tokens have 3 parts separated by dots: header.payload.signature
   */
  private isValidJWT(token: string): boolean {
    if (!token || typeof token !== "string") {
      return false
    }

    // JWT tokens start with 'eyJ' (base64 encoded '{"') and have 3 parts
    const parts = token.split(".")
    return parts.length === 3 && token.startsWith("eyJ")
  }

  /**
   * Get authentication token for API requests
   * SafePay Quick Links API requires JWT token authentication
   * The secret key might already be a JWT, or we need to exchange it for one
   */
  private async getAuthToken(): Promise<string | null> {
    // Check if we have a valid cached token
    if (this.authToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      if (this.isValidJWT(this.authToken)) {
        return this.authToken
      } else {
        // Cached token is invalid, clear it
        this.authToken = null
        this.tokenExpiry = null
      }
    }

    if (!this.secretKey) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "SafePay API key not configured",
      })
    }

    // First, check if the secret key itself is already a JWT token
    if (this.isValidJWT(this.secretKey)) {
      console.log(
        "SafePay secret key is already a JWT token, using it directly"
      )
      this.authToken = this.secretKey
      // Set a long expiry since we don't know the actual expiry
      this.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000
      return this.secretKey
    }

    // Use the correct SafePay authentication endpoint: /auth/v1/company/authenticate
    // This endpoint requires email and password, and returns both JWT token and Client ID
    if (!this.merchantEmail || !this.merchantPassword) {
      console.warn(
        "SafePay merchant credentials not configured. Need SAFEPAY_MERCHANT_EMAIL and SAFEPAY_MERCHANT_PASSWORD for JWT authentication."
      )
      return null
    }

    try {
      // Get Client ID - use cached if available, otherwise try to get from auth response
      let clientId = this.cachedClientId

      // If we don't have a cached Client ID, we need to get it
      // The /auth/v1/company/authenticate endpoint returns both JWT and Client ID
      // But it requires the Client ID in the request. So we need to get it first from merchant login
      // OR we can try calling authenticate without client first (might work in some cases)

      if (!clientId) {
        // Try to get Client ID from merchant login endpoint
        // Try multiple possible endpoints since the exact one is unclear
        const possibleLoginEndpoints = [
          // "/v1/company/login", // Commented out for testing
          // "/api/v1/company/login", // Commented out for testing
          "/auth/v1/company/login", // Testing this one
        ]

        for (const loginEndpoint of possibleLoginEndpoints) {
          const loginUrl = `${this.baseUrl}${loginEndpoint}`

          try {
            console.log(
              `🔐 [SafePay] Trying to get Client ID from: ${loginEndpoint}`
            )

            const loginResponse = await fetch(loginUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                email: this.merchantEmail,
                password: this.merchantPassword,
              }),
            })

            const loginResponseText = await loginResponse.text()
            const contentType = loginResponse.headers.get("content-type") || ""

            // Skip if HTML
            if (
              contentType.includes("text/html") ||
              loginResponseText.trim().startsWith("<!DOCTYPE")
            ) {
              console.log(
                `⏭️  [SafePay] ${loginEndpoint} returned HTML, trying next...`
              )
              continue
            }

            if (!loginResponse.ok) {
              console.log(
                `⏭️  [SafePay] ${loginEndpoint} returned ${loginResponse.status}, trying next...`
              )
              continue
            }

            try {
              const loginData = JSON.parse(
                loginResponseText
              ) as SafePayLoginResponse
              // Extract Client ID: data.list[0].token
              clientId = loginData.data?.list?.[0]?.token ?? null
              if (clientId) {
                console.log(
                  `✅ [SafePay] Got Client ID from ${loginEndpoint}:`,
                  {
                    clientId: clientId.substring(0, 30) + "...",
                  }
                )
                break
              }
            } catch (parseError) {
              console.log(
                `⏭️  [SafePay] ${loginEndpoint} response is not valid JSON, trying next...`
              )
              continue
            }
          } catch (fetchError) {
            console.log(
              `⏭️  [SafePay] ${loginEndpoint} fetch failed, trying next...`
            )
            continue
          }
        }

        // If we still don't have Client ID, we can't proceed
        if (!clientId) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message:
              "Could not obtain Client ID from SafePay. Please verify your SAFEPAY_MERCHANT_EMAIL and SAFEPAY_MERCHANT_PASSWORD, or contact SafePay support.",
          })
        }

        // Cache the Client ID
        this.cachedClientId = clientId
      }

      // Now call the authenticate endpoint with Client ID (required)
      const endpoint = "/auth/v1/company/authenticate"
      const authUrl = `${this.baseUrl}${endpoint}`
      const authPayload = {
        client: clientId,
        email: this.merchantEmail,
        password: this.merchantPassword,
      }

      console.log("🔐 [SafePay] Requesting JWT token from auth endpoint:", {
        url: authUrl,
        payload: { ...authPayload, password: "***" },
      })

      const authResponse = await fetch(authUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(authPayload),
      })

      const responseText = await authResponse.text()
      console.log("📥 [SafePay] Auth API response:", {
        status: authResponse.status,
        statusText: authResponse.statusText,
        responseLength: responseText.length,
        responsePreview: responseText.substring(0, 200),
      })

      let authData: SafePayAuthResponse

      try {
        authData = JSON.parse(responseText) as SafePayAuthResponse
        console.log("✅ [SafePay] Auth response parsed successfully:", {
          hasData: !!authData?.data,
          hasSession: !!authData?.data?.session,
          hasToken: !!authData?.data?.token,
        })
      } catch (parseError) {
        console.error("❌ [SafePay] Failed to parse auth response as JSON:", {
          error: parseError,
          status: authResponse.status,
          statusText: authResponse.statusText,
          responseText: responseText,
          responseType: authResponse.headers.get("content-type"),
        })
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Invalid response from SafePay auth endpoint: ${authResponse.statusText}. Response is not valid JSON.`,
          cause: parseError,
        })
      }

      if (!authResponse.ok) {
        console.error("SafePay auth endpoint error:", {
          status: authResponse.status,
          statusText: authResponse.statusText,
          response: authData,
        })
        throw new TRPCError({
          code: authResponse.status === 401 ? "UNAUTHORIZED" : "BAD_REQUEST",
          message:
            authData?.error?.message ||
            authData?.message ||
            `SafePay auth failed: ${authResponse.statusText}`,
          cause: authData,
        })
      }

      // SafePay returns JWT in data.session and Client ID in data.token
      const token = authData?.data?.session
      const returnedClientId = authData?.data?.token

      // Update cached Client ID if we got a new one from the response
      if (returnedClientId && returnedClientId !== this.cachedClientId) {
        this.cachedClientId = returnedClientId
        console.log("✅ [SafePay] Updated cached Client ID from auth response")
      }

      if (!token) {
        console.error("SafePay auth response missing session token:", {
          response: authData,
        })
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "SafePay auth response missing session token",
          cause: authData,
        })
      }

      // Validate that it's a proper JWT token
      if (!this.isValidJWT(token)) {
        console.error("SafePay returned invalid JWT token format:", {
          tokenPrefix: token.substring(0, 20),
          tokenLength: token.length,
        })
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "SafePay returned invalid JWT token format",
        })
      }

      // Cache the valid token
      this.authToken = token
      // Set expiry to 23 hours (tokens usually last 24 hours)
      this.tokenExpiry = Date.now() + 23 * 60 * 60 * 1000

      console.log("✅ [SafePay] Successfully obtained JWT token:", {
        endpoint,
        tokenPrefix: token.substring(0, 20) + "...",
        expiresIn: "23 hours",
      })

      return token
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      console.error("Failed to get JWT token from SafePay:", {
        error: error instanceof Error ? error.message : String(error),
        baseUrl: this.baseUrl,
      })

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to authenticate with SafePay",
        cause: error,
      })
    }
  }

  /**
   * Make an authenticated API request to SafePay
   */
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const token = await this.getAuthToken()

      if (!token) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "No valid authentication token available for SafePay API",
        })
      }

      // Make authenticated request with JWT token
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      })

      const data = (await response.json()) as unknown

      // Log error details for debugging
      if (!response.ok) {
        // Extract detailed error information
        const container = data as {
          status?: { errors?: unknown[]; message?: string }
          errors?: unknown[]
          error?: unknown
          message?: string
        }

        const rawErrorDetails =
          container.status?.errors ?? container.errors ?? container.error ?? []

        const errorDetailsArray: unknown[] = Array.isArray(rawErrorDetails)
          ? rawErrorDetails
          : rawErrorDetails
            ? [rawErrorDetails]
            : []

        const errorMessages = errorDetailsArray
          .map((detail) => {
            if (typeof detail === "object" && detail !== null) {
              const d = detail as { message?: string; field?: string }
              return d.message || d.field || JSON.stringify(detail)
            }
            return String(detail)
          })
          .join(", ")

        console.error("SafePay API Error:", {
          endpoint,
          status: response.status,
          statusText: response.statusText,
          error: container.error,
          fullResponse: data,
          errorDetails: errorDetailsArray,
          errorMessages,
        })

        // Log the request details for debugging
        if (options.body) {
          try {
            const requestBody = JSON.parse(options.body as string)
            console.error("SafePay Request Payload:", requestBody)
          } catch (e) {
            console.error("SafePay Request Body (raw):", options.body)
          }
        }

        throw new TRPCError({
          code: response.status === 401 ? "UNAUTHORIZED" : "BAD_REQUEST",
          message:
            errorMessages ||
            container.status?.message ||
            (typeof container.error === "object" && container.error !== null
              ? (container.error as { message?: string }).message
              : undefined) ||
            container.message ||
            `SafePay API error: ${response.statusText}`,
          cause: data,
        })
      }

      return data as T
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      console.error("SafePay API Request Failed:", {
        endpoint,
        error: error instanceof Error ? error.message : String(error),
      })

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to communicate with SafePay API",
        cause: error,
      })
    }
  }

  /**
   * Get the public key (for client-side use if needed)
   */
  public getPublicKey(): string {
    return this.publicKey
  }

  /**
   * Create a SafePay customer
   *
   * Creates a customer in SafePay system. The customer ID (token) should be stored
   * in the database to reuse the same customer for the same user.
   *
   * @param args - Customer creation arguments
   * @returns Customer response with token (customer ID)
   */
  public async createCustomer(
    args: CreateCustomerArgs
  ): Promise<SafePayCustomerResponse> {
    try {
      // Validate required fields
      if (!args.first_name) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "First name is required",
        })
      }

      if (!args.email) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Email is required",
        })
      }

      if (!this.secretKey) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "SafePay API key not configured",
        })
      }

      // Prepare customer payload
      // Note: last_name, phone_number and country are optional and will be auto-filled by SafePay if missing
      const customerPayload: SafePayCustomerPayload = {
        first_name: args.first_name,
        email: args.email,
        is_guest: args.is_guest ?? false, // Default to false
      }

      // Only include last_name if provided
      if (args.last_name) {
        customerPayload.last_name = args.last_name
      }

      // Only include phone_number if provided
      if (args.phone_number) {
        customerPayload.phone_number = args.phone_number
      }

      // Only include country if provided
      if (args.country) {
        customerPayload.country = args.country
      }

      // Use synthetic data if last_name, phone_number or country is missing
      // SafePay will auto-generate values for missing fields
      // Note: According to SafePay docs, if you have partial data, you can pass it and
      // the API will only generate values for the missing fields (not email/first_name which we provide)
      const useSynthetic =
        args.use_synthetic ??
        (!args.last_name || !args.phone_number || !args.country)
      if (useSynthetic) {
        customerPayload.use_synthetic = true
      }

      console.log("👤 [SafePay] Creating customer:", {
        email: args.email,
        firstName: args.first_name,
        lastName: args.last_name || "will use synthetic",
        country: args.country || "will use synthetic",
        hasPhone: !!args.phone_number,
        isGuest: customerPayload.is_guest,
        useSynthetic: useSynthetic,
      })

      // Customer creation endpoint uses X-SFPY-MERCHANT-SECRET header
      // Endpoint: POST /user/customers/v1/
      const response = await fetch(`${this.baseUrl}/user/customers/v1/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-SFPY-MERCHANT-SECRET": this.secretKey,
        },
        body: JSON.stringify(customerPayload),
      })

      const responseText = await response.text()
      let data: unknown

      try {
        data = JSON.parse(responseText) as unknown
      } catch (parseError) {
        console.error(
          "❌ [SafePay] Failed to parse customer creation response:",
          {
            status: response.status,
            statusText: response.statusText,
            responseText: responseText.substring(0, 500),
          }
        )
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Invalid response from SafePay customer creation: ${response.statusText}`,
          cause: parseError,
        })
      }

      if (!response.ok) {
        const container = data as {
          status?: { errors?: unknown[]; message?: string }
          errors?: unknown[]
          error?: unknown
          message?: string
        }

        const rawErrorDetails =
          container.status?.errors ?? container.errors ?? container.error ?? []

        const errorDetailsArray: unknown[] = Array.isArray(rawErrorDetails)
          ? rawErrorDetails
          : rawErrorDetails
            ? [rawErrorDetails]
            : []

        const errorMessages = errorDetailsArray
          .map((detail) => {
            if (typeof detail === "object" && detail !== null) {
              const d = detail as { message?: string; field?: string }
              return d.message || d.field || JSON.stringify(detail)
            }
            return String(detail)
          })
          .join(", ")

        console.error("❌ [SafePay] Customer creation failed:", {
          status: response.status,
          statusText: response.statusText,
          error: container.error || data,
          errorMessages,
        })

        throw new TRPCError({
          code: response.status === 401 ? "UNAUTHORIZED" : "BAD_REQUEST",
          message:
            errorMessages ||
            container.status?.message ||
            (typeof container.error === "object" && container.error !== null
              ? (container.error as { message?: string }).message
              : undefined) ||
            container.message ||
            `SafePay customer creation failed: ${response.statusText}`,
          cause: data,
        })
      }

      const body = data as {
        data?: SafePayCustomerResponse["data"]
        status?: SafePayCustomerResponse["status"]
      }

      if (!body.data || !body.data.token) {
        console.error("❌ [SafePay] Invalid customer creation response:", {
          response: body,
        })
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Invalid response from SafePay: missing customer token",
          cause: body,
        })
      }

      console.log("✅ [SafePay] Customer created successfully:", {
        customerId: body.data.token,
        email: args.email,
      })

      return {
        success: true,
        data: body.data,
        status: body.status,
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      console.error("❌ [SafePay] Failed to create customer:", {
        error: error instanceof Error ? error.message : String(error),
        email: args.email,
      })

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create SafePay customer",
        cause: error,
      })
    }
  }

  /**
   * Create a checkout session with SafePay
   *
   * This creates a payment checkout session and returns a checkout URL
   * where the customer can complete their payment.
   *
   * @param args - Checkout creation arguments
   * @returns Checkout response with tracker, token, and checkout URL
   */
  public async createCheckout(
    args: CreateCheckoutArgs
  ): Promise<SafePayCheckoutResponse> {
    try {
      // Validate required fields
      if (!args.amount || args.amount <= 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Invalid amount: must be greater than 0",
        })
      }

      if (!args.currency) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Currency is required",
        })
      }

      if (!args.orderId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Order ID is required",
        })
      }

      // Step 1: Create payment link using SafePay's Quick Links API
      // This is the simplest way to get a redirect-based checkout URL
      // SafePay Quick Links API expects amount in main currency unit (rupees), not smallest unit (paisa)
      // The amount should be sent as-is (e.g., 618 for Rs. 618, not 61800 paisa)

      // Get the secret key for API authentication
      const apiKey = this.secretKey

      if (!apiKey) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "SafePay API key not configured",
        })
      }

      // SafePay Quick Links API payload
      // Note: Payment methods (EasyPaisa, JazzCash, Cards, etc.) are typically enabled
      // in the SafePay merchant dashboard. The checkout page will show all enabled methods.
      // You can optionally specify preferred payment methods if SafePay API supports it.
      const sessionPayload: {
        amount: number
        currency: string
        note: string
        workflow: "MANUAL"
        payment_methods?: string[]
        metadata?: {
          order_id?: string
          [key: string]: unknown
        }
      } = {
        amount: Math.round(args.amount), // Amount in main currency unit (rupees)
        currency: args.currency.toUpperCase(),
        note: `Payment for Cycle Id: ${formatId(args.orderId)}`,
        workflow: "MANUAL", // MANUAL workflow for immediate payment
      }

      // Add metadata with order_id so we can retrieve it from webhook
      // SafePay will return this in webhook metadata.order_id
      // Always set order_id from args.orderId (cycleId) to ensure it's present in webhook
      sessionPayload.metadata = {
        ...args.metadata, // Merge any additional metadata first
        order_id: args.orderId, // Always set order_id from orderId (cycleId) - this ensures it's in webhook
      }

      // Add payment methods if specified (check SafePay API docs for exact parameter name)
      if (args.paymentMethods && args.paymentMethods.length > 0) {
        // Try different possible parameter names that SafePay might use
        sessionPayload.payment_methods = args.paymentMethods
        // Alternative: sessionPayload.paymentMethods = args.paymentMethods
        // Alternative: sessionPayload.methods = args.paymentMethods
      }

      // Get JWT token for authentication
      const authToken = await this.getAuthToken()

      if (!authToken || !this.isValidJWT(authToken)) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Unable to authenticate with SafePay. Please verify your SAFEPAY_MERCHANT_EMAIL and SAFEPAY_MERCHANT_PASSWORD are correct.",
        })
      }

      console.log("🔗 [SafePay] Creating Quick Link:", {
        orderId: args.orderId,
        amount: args.amount,
        currency: args.currency,
      })

      // Create payment link using SafePay Quick Links API
      // Endpoint: POST /invoice/quick-links/v1/
      const sessionResponse = await this.makeRequest<{
        data?: {
          id?: string
          number?: string
          status?: string
          metadata?: Array<{
            recipient_view_url?: string
            [key: string]: unknown
          }>
          [key: string]: unknown
        }
        status?: {
          errors: unknown[]
          message: string
        }
        error?: {
          message: string
          code: string
        }
      }>("/invoice/quick-links/v1/", {
        method: "POST",
        body: JSON.stringify(sessionPayload),
      })

      if (!sessionResponse.data) {
        console.error(
          "SafePay response structure:",
          JSON.stringify(sessionResponse, null, 2)
        )
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Invalid response from SafePay: missing data",
        })
      }

      // SafePay Quick Links returns id and metadata with recipient_view_url
      const sessionToken =
        sessionResponse.data.id || sessionResponse.data.number
      const checkoutUrl = sessionResponse.data.metadata?.[0]?.recipient_view_url

      if (!sessionToken || typeof sessionToken !== "string") {
        console.error(
          "SafePay response structure:",
          JSON.stringify(sessionResponse, null, 2)
        )
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Invalid response from SafePay: missing or invalid link ID",
        })
      }

      if (!checkoutUrl || typeof checkoutUrl !== "string") {
        console.error(
          "SafePay response structure:",
          JSON.stringify(sessionResponse, null, 2)
        )
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message:
            "Invalid response from SafePay: missing checkout URL in metadata",
        })
      }

      console.log("✅ [SafePay] Quick Link created successfully:", {
        linkId: sessionToken,
        orderId: args.orderId,
        checkoutUrl,
      })

      return {
        success: true,
        data: {
          tracker: sessionToken, // Use token as tracker
          token: sessionToken,
          checkout_url: checkoutUrl,
        },
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      console.error("Failed to create SafePay checkout:", error)

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create SafePay checkout session",
        cause: error,
      })
    }
  }

  /**
   * Get payment status from SafePay
   *
   * Retrieves the current status of a payment using its tracker ID.
   *
   * @param tracker - The payment tracker ID
   * @returns Payment status information
   */
  public async getPaymentStatus(
    tracker: string
  ): Promise<SafePayPaymentStatus> {
    try {
      if (!tracker) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Tracker ID is required",
        })
      }

      console.log("Fetching SafePay payment status:", { tracker })

      // According to SafePay API docs: https://apidocs.getsafepay.com/
      // Payment status can be retrieved using the tracker/token
      const data = await this.makeRequest<{
        data?: SafePayPaymentStatus["data"]
        error?: {
          message: string
          code: string
        }
      }>(`/order/v1/${tracker}`, {
        method: "GET",
      })

      if (!data.data) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Invalid response from SafePay: missing data",
        })
      }

      console.log("SafePay payment status retrieved:", {
        tracker,
        state: data.data.state,
      })

      return {
        success: true,
        data: data.data,
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      console.error("Failed to get SafePay payment status:", error)

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to get payment status from SafePay",
        cause: error,
      })
    }
  }

  /**
   * Create a refund
   *
   * Initiates a refund for a payment. Can be a full or partial refund.
   *
   * @param args - Refund creation arguments
   * @returns Refund response with refund details
   */
  public async createRefund(
    args: CreateRefundArgs
  ): Promise<SafePayRefundResponse> {
    try {
      if (!args.tracker) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Tracker ID is required for refund",
        })
      }

      if (args.amount !== undefined && args.amount <= 0) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Refund amount must be greater than 0",
        })
      }

      const payload = {
        tracker: args.tracker,
        amount: args.amount, // Optional: if not provided, full refund
        reason: args.reason || "Refund requested",
      }

      console.log("Creating SafePay refund:", {
        tracker: args.tracker,
        amount: args.amount || "full refund",
        reason: args.reason,
      })

      // According to SafePay API docs: https://apidocs.getsafepay.com/
      // Refunds are created using the order/v1 endpoint
      const data = await this.makeRequest<{
        data?: SafePayRefundResponse["data"]
        error?: {
          message: string
          code: string
        }
      }>("/order/v1/refund", {
        method: "POST",
        body: JSON.stringify(payload),
      })

      if (!data.data) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Invalid response from SafePay: missing data",
        })
      }

      console.log("SafePay refund created successfully:", {
        tracker: args.tracker,
        refundId: data.data.refund_id,
      })

      return {
        success: true,
        data: data.data,
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      console.error("Failed to create SafePay refund:", error)

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create refund",
        cause: error,
      })
    }
  }

  /**
   * Verify webhook signature using HMAC SHA512
   * Following SafePay documentation: https://safepay-docs.netlify.app/
   *
   * Steps:
   * 1. Convert payload into a JSON Buffer
   * 2. Calculate the HMAC signature using SHA512
   *
   * @param rawBody - The raw request body as a string (JSON string)
   * @param signature - The signature from the X-SFPY-SIGNATURE header
   * @param webhookSecret - The webhook secret configured in SafePay dashboard
   * @returns true if signature is valid, false otherwise
   */
  private verifyWebhookSignature(
    rawBody: string,
    signature: string,
    webhookSecret: string
  ): boolean {
    if (!webhookSecret) {
      console.error("❌ [SafePay] Webhook secret not configured")
      return false
    }

    try {
      // Step 1: Convert payload into a JSON Buffer (as per SafePay docs)
      // rawBody is already a JSON string, so we convert it to a Buffer
      const data = Buffer.from(rawBody, "utf8")

      // Step 2: Calculate the HMAC signature using SHA512 (as per SafePay docs)
      const computedSignature = crypto
        .createHmac("sha512", webhookSecret)
        .update(data)
        .digest("hex")

      // Use timing-safe comparison to prevent timing attacks
      // SafePay sends signature in hex format
      const signatureToCompare = signature.trim().toLowerCase()
      const computedSignatureLower = computedSignature.toLowerCase()

      // Compare signatures using constant-time comparison
      if (signatureToCompare.length !== computedSignatureLower.length) {
        console.error("❌ [SafePay] Signature length mismatch", {
          receivedLength: signatureToCompare.length,
          computedLength: computedSignatureLower.length,
        })
        return false
      }

      // Timing-safe comparison
      let isValid = true
      for (let i = 0; i < signatureToCompare.length; i++) {
        if (signatureToCompare[i] !== computedSignatureLower[i]) {
          isValid = false
        }
      }

      if (!isValid) {
        console.error("❌ [SafePay] Signature verification failed", {
          receivedPreview: signature.substring(0, 20) + "...",
          computedPreview: computedSignature.substring(0, 20) + "...",
        })
      } else {
        console.log("✅ [SafePay] Signature verification successful")
      }

      return isValid
    } catch (error) {
      console.error("❌ [SafePay] Error during signature verification:", error)
      return false
    }
  }

  /**
   * Process webhook from SafePay
   *
   * Verifies webhook signature using HMAC SHA512 and processes the event
   * Following SafePay webhook documentation for signature verification
   * https://safepay-docs.netlify.app/
   */
  public async processWebhook(args: ProcessWebhookArgs) {
    const { payload, signature, rawBody } = args

    // Validate required parameters
    if (!rawBody) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Raw body is required for webhook signature verification",
      })
    }

    if (!this.webhookSecret) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Webhook secret not configured",
      })
    }

    // Verify webhook signature using HMAC SHA512
    const isValidSignature = this.verifyWebhookSignature(
      rawBody,
      signature,
      this.webhookSecret
    )

    if (!isValidSignature) {
      console.error("❌ [SafePay] Invalid webhook signature", {
        signaturePreview: signature.substring(0, 30) + "...",
        bodyLength: rawBody.length,
      })
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Invalid webhook signature",
      })
    }

    // Use the parsed payload as the verified event
    // Since we've verified the signature, we can trust the payload
    const event = payload

    // Log full payload structure for debugging
    console.log("🔍 [SafePay] Full webhook payload structure:", {
      eventKeys: Object.keys(event),
      hasData: !!event.data,
      dataType: typeof event.data,
      dataKeys: event.data ? Object.keys(event.data) : [],
      fullPayload: JSON.stringify(event, null, 2),
    })

    // Extract tracker from verified event data
    // SafePay may send tracker at top level or inside data object
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const eventAny = event as any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const tracker =
      event.data?.tracker || eventAny.tracker || (event.data as any)?.tracker

    console.log("🔍 [SafePay] Tracker extraction:", {
      fromDataTracker: event.data?.tracker,
      fromTopLevel: eventAny.tracker,
      extractedTracker: tracker,
    })

    if (!tracker) {
      console.error("⚠️ [SafePay] Webhook missing tracker:", {
        eventKeys: Object.keys(event),
        hasData: !!event.data,
        dataKeys: event.data ? Object.keys(event.data) : [],
        event,
      })
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Webhook missing tracker",
      })
    }

    // Get payment record
    // IMPORTANT: Quick Links API returns link_xxx, but webhooks send track_xxx
    // Solution: Use metadata.order_id (cycleId) from webhook to find payment directly
    console.log("🔍 [SafePay] Searching for payment with tracker:", tracker)
    let payment = await safePayRepository.getPaymentByTracker(tracker)

    // If not found by tracker (expected since link_xxx != track_xxx),
    // use metadata.order_id (which is cycleId) to find payment directly
    if (!payment) {
      console.log(
        "🔍 [SafePay] Payment not found by tracker (link_xxx != track_xxx), trying metadata.order_id (cycleId)..."
      )

      // Extract order_id from webhook metadata (this is the cycleId we set when creating the link)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const orderId = (event.data?.metadata as any)?.order_id

      if (orderId) {
        console.log("🔍 [SafePay] Found order_id in webhook metadata:", orderId)
        // Find payment by cycle ID (order_id is the cycleId)
        payment = await safePayRepository.getPaymentByCycleId(orderId)

        if (payment) {
          console.log("✅ [SafePay] Found payment using metadata.order_id:", {
            paymentId: payment.id,
            cycleId: orderId,
            storedLinkId: payment.safepayTracker,
            webhookTracker: tracker,
          })
        } else {
          console.error(
            "❌ [SafePay] Payment not found by cycleId from metadata.order_id:",
            orderId
          )
        }
      } else {
        console.error(
          "❌ [SafePay] Missing metadata.order_id in webhook - cannot find payment",
          {
            hasMetadata: !!event.data?.metadata,
            metadataKeys: event.data?.metadata
              ? Object.keys(event.data.metadata)
              : [],
          }
        )
      }
    }

    console.log("🔍 [SafePay] Payment lookup result:", {
      found: !!payment,
      paymentId: payment?.id,
      paymentStatus: payment?.status,
      paymentTracker: payment?.safepayTracker,
    })

    if (!payment) {
      // Payment might have been deleted if user created a new checkout
      // OR we couldn't match it using amount + email + status check
      console.log(
        "⚠️ [SafePay] Webhook received for deleted/unknown payment:",
        {
          tracker,
          type: event.type,
          state: event.data?.state,
          note: "Payment may have been deleted when user created a new checkout, or couldn't be matched",
        }
      )
      // Return success to prevent SafePay from retrying
      return { success: true, ignored: true }
    }

    // Process based on webhook event type
    // Following Safepay docs pattern exactly
    switch (event.type) {
      case SafePayWebhookType.PAYMENT_SUCCEEDED:
        // const payment = event.data (as per Safepay docs)
        await this.handlePaymentSucceeded(event.data)
        break

      case SafePayWebhookType.PAYMENT_FAILED:
        // const error = event.data (as per Safepay docs)
        await this.handlePaymentFailed(event.data)
        break

      default: {
        // Check if the state indicates cancellation
        const state = event.data?.state?.toUpperCase() || ""
        if (state.includes("CANCELLED") || state.includes("CANCEL")) {
          await this.handlePaymentCancelled(event.data)
        } else {
          console.log(
            `⚠️ [SafePay] Received unknown event type: ${event.type}`,
            {
              type: event.type,
              tracker,
              state: event.data?.state,
              version: event.version,
            }
          )
        }
        break
      }
    }

    return { success: true }
  }

  /**
   * Handle payment.succeeded event
   *
   * This event is fired when a payment is captured.
   * According to Safepay docs, the data contains:
   * - tracker: Payment tracker ID
   * - state: Payment state (e.g., "TRACKER_ENDED")
   * - amount: Payment amount
   * - net: Net amount after fees
   * - fee: Fee amount
   * - currency: Currency code
   * - customer_email: Customer email
   * - charged_at: Timestamp when payment was charged
   */
  private async handlePaymentSucceeded(data: SafePayWebhookData) {
    try {
      // For payment.succeeded, we use the tracker as the transaction ID
      // Safepay may not provide a separate transaction ID in the webhook
      const transactionId = data.tracker || ""

      await safePayRepository.markPaymentCompleted(
        data.tracker,
        transactionId,
        data
      )

      // Payment completion automatically:
      // - Updates CommissionPaymentTransactions status to COMPLETED
      // - Updates all Payment records in the cycle to PAID
      // - Updates CommissionPaymentCycle status to COMPLETED
      console.log(
        `✅ [SafePay] Payment succeeded for tracker: ${data.tracker}`,
        {
          tracker: data.tracker,
          amount: data.amount,
          net: data.net,
          fee: data.fee,
          currency: data.currency,
        }
      )
    } catch (error) {
      console.error("Error handling payment success:", error)
      throw error
    }
  }

  /**
   * Handle payment.failed event
   *
   * This event is fired when an error occurs during the payment process.
   * According to Safepay docs, the data contains:
   * - tracker: Payment tracker ID
   * - state: Payment state (e.g., "TRACKER_ENROLLED")
   * - category: Error category (e.g., "PAYMENT_METHOD_ERROR")
   * - code: Error code (e.g., 403)
   * - message: Error message
   * - failed_at: Timestamp when payment failed
   */
  private async handlePaymentFailed(data: SafePayWebhookData) {
    try {
      await safePayRepository.markPaymentFailed(data.tracker, data)

      console.log(`❌ [SafePay] Payment failed for tracker: ${data.tracker}`, {
        tracker: data.tracker,
        state: data.state,
        category: data.category,
        code: data.code,
        message: data.message,
        // Note: User can retry by creating a new checkout session
        // The failed payment record will remain for audit purposes
      })
    } catch (error) {
      console.error("Error handling payment failure:", error)
      throw error
    }
  }

  /**
   * Handle payment cancelled
   *
   * This handles cancelled payments, which may come from:
   * - payment.failed with a cancelled state
   * - Other events with cancelled state
   *
   * According to Safepay docs, the data contains:
   * - tracker: Payment tracker ID
   * - state: Payment state (may indicate cancellation)
   * - message: Optional cancellation message
   */
  private async handlePaymentCancelled(data: SafePayWebhookData) {
    try {
      await safePayRepository.updatePaymentStatus({
        tracker: data.tracker,
        status: "CANCELLED",
        webhookData: data,
      })

      console.log(
        `🚫 [SafePay] Payment cancelled for tracker: ${data.tracker}`,
        {
          tracker: data.tracker,
          state: data.state,
          message: data.message,
          // Note: User can retry by creating a new checkout session
          // The cancelled payment record will remain for audit purposes
        }
      )
    } catch (error) {
      console.error("Error handling payment cancellation:", error)
      throw error
    }
  }

  /**
   * Verify payment status (for manual verification)
   */
  public async verifyPaymentStatus(tracker: string) {
    try {
      // Get status from SafePay
      const safePayStatus = await this.getPaymentStatus(tracker)

      if (!safePayStatus.success || !safePayStatus.data) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Failed to verify payment status",
        })
      }

      // Get our payment record
      const payment = await safePayRepository.getPaymentByTracker(tracker)

      if (!payment) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Payment not found",
        })
      }

      // Update our record if status has changed
      if (safePayStatus.data.state === SafePayState.PAID) {
        await safePayRepository.markPaymentCompleted(
          tracker,
          safePayStatus.data.transaction.id,
          safePayStatus.data
        )
      }

      return {
        success: true,
        status: safePayStatus.data.state,
        payment,
      }
    } catch (error) {
      if (error instanceof TRPCError) {
        throw error
      }

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to verify payment status",
        cause: error,
      })
    }
  }
}

export const safePayService = new SafePayService()
