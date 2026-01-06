/*eslint-disable @typescript-eslint/no-explicit-any*/
/**
 * SafePay API Types
 *
 * Type definitions for SafePay Pakistan payment gateway integration.
 * Based on official SafePay API documentation.
 *
 * @see https://docs.getsafepay.com
 */

/**
 * SafePay Configuration
 */
export interface SafePayConfig {
  /** Secret key for server-side API operations (required) */
  secretKey: string
  /** Public key for client-side operations (optional) */
  publicKey?: string
  /** Environment: sandbox for testing, production for live payments */
  environment: "sandbox" | "production"
  /** Webhook secret for verifying webhook signatures */
  webhookSecret: string
  /** API version (optional, defaults to v1) */
  apiVersion?: string
}

/**
 * Arguments for creating a checkout session
 */
export interface CreateCheckoutArgs {
  /** Unique order identifier */
  orderId: string
  /** Payment amount (in main currency unit, e.g., PKR rupees - will be converted to smallest unit internally) */
  amount: number
  /** Currency code (e.g., "PKR") */
  currency: string
  /** Order reference for tracking */
  orderReference: string
  /** URL to redirect on payment cancellation */
  cancelUrl: string
  /** URL to redirect on successful payment */
  redirectUrl: string
  /** Webhook URL for payment notifications */
  webhookUrl: string
  /** Payment source (default: "custom") */
  source?: string
  /** Customer information */
  customer?: {
    /** Customer email address */
    email?: string
    /** Customer phone number */
    phone?: string
    /** Customer full name */
    name?: string
  }
  /** Additional metadata for the payment */
  metadata?: Record<string, string>
  /** Preferred payment methods (optional - check SafePay API docs for supported values) */
  paymentMethods?: string[] // e.g., ["easypaisa", "jazzcash", "card"]
}

/**
 * Response from checkout creation
 */
export interface SafePayCheckoutResponse {
  /** Indicates if the request was successful */
  success: boolean
  /** Checkout data (present on success) */
  data?: {
    /** Payment tracker ID for status tracking */
    tracker: string
    /** Payment token */
    token: string
    /** Checkout URL to redirect customer for payment */
    checkout_url: string
  }
  /** Error information (present on failure) */
  error?: {
    /** Error message */
    message: string
    /** Error code */
    code: string
  }
}

export interface SafePayPaymentStatus {
  success: boolean
  data?: {
    tracker: string
    token: string
    state: SafePayState
    transaction: {
      id: string
      reference: string
      amount: number
      currency: string
      fee: number
      net_amount: number
    }
    order: {
      id: string
      reference: string
    }
    customer?: {
      email?: string
      phone?: string
    }
    created_at: string
    updated_at: string
  }
  error?: {
    message: string
    code: string
  }
}

/**
 * Payment states in SafePay
 */
export enum SafePayState {
  /** Payment initiated, awaiting completion */
  PENDING = "PENDING",
  /** Payment completed successfully */
  PAID = "PAID",
  /** Payment cancelled by user or system */
  CANCELLED = "CANCELLED",
  /** Payment failed due to error */
  FAILED = "FAILED",
  /** Payment refunded to customer */
  REFUNDED = "REFUNDED",
}

/**
 * SafePay Webhook Event Types
 */
export enum SafePayWebhookType {
  PAYMENT_SUCCEEDED = "payment.succeeded",
  PAYMENT_FAILED = "payment.failed",
  PAYMENT_REFUNDED = "payment.refunded",
  AUTHORIZATION_SUCCEEDED = "authorization.succeeded",
  AUTHORIZATION_REVERSED = "authorization.reversed",
  VOID_SUCCEEDED = "void.succeeded",
}

/**
 * SafePay Webhook Payload Structure
 * Based on official Safepay documentation: https://safepay-docs.netlify.app/developers/webhooks/webhook-types/
 */
export interface SafePayWebhookPayload {
  /** Event token (e.g., "evt_64b3218e-f65c-45a9-96b0-fe4e293bb879") */
  token: string
  /** Webhook version (e.g., "2.0.0") */
  version: string
  /** Merchant API key */
  merchant_api_key: string
  /** Event type (e.g., "payment.succeeded", "payment.failed") */
  type: SafePayWebhookType | string
  /** Webhook endpoint URL */
  endpoint: string
  /** Event data containing payment/transaction information */
  data: SafePayWebhookData
  /** Timestamp when the event was created */
  created_at: {
    seconds: number
    nanos: number
  }
  /** Number of delivery attempts (optional) */
  delivery_attempts?: number
  /** Timestamp for next delivery attempt (optional) */
  next_attempt_at?: {
    seconds: number
    nanos: number
  }
}

/**
 * SafePay Webhook Data
 * Contains the actual payment/transaction information
 */
export interface SafePayWebhookData {
  /** Payment tracker ID */
  tracker: string
  /** Intent type (e.g., "CYBERSOURCE") */
  intent?: string
  /** Payment state (e.g., "TRACKER_ENDED", "TRACKER_ENROLLED") */
  state?: string
  /** Net amount (after fees) in smallest currency unit */
  net?: number
  /** Fee amount in smallest currency unit */
  fee?: number
  /** Customer email */
  customer_email?: string
  /** Payment amount in smallest currency unit */
  amount?: number
  /** Currency code (e.g., "PKR") */
  currency?: string
  /** Additional metadata */
  metadata?: Record<string, any>
  /** Timestamp when payment was charged */
  charged_at?: {
    seconds: number
    nanos: number
  }
  /** Timestamp when payment failed */
  failed_at?: {
    seconds: number
    nanos: number
  }
  /** Error category (for failed payments) */
  category?: string
  /** Error code (for failed payments) */
  code?: number
  /** Error message (for failed payments) */
  message?: string
  /** Balance after refund (for refunded payments) */
  balance?: number
  /** Refund amount in smallest currency unit */
  refund_amount?: number
  /** Timestamp when payment was refunded */
  refunded_at?: {
    seconds: number
    nanos: number
  }
  /** Authorization ID (for authorization events) */
  authorization?: string
  /** Timestamp when payment was authorized */
  authorized_at?: {
    seconds: number
    nanos: number
  }
  /** Reversed authorization ID (for authorization.reversed events) */
  reversed_authorization_id?: string
  /** Timestamp when authorization was reversed */
  reversed_at?: {
    seconds: number
    nanos: number
  }
}

export interface CreateRefundArgs {
  tracker: string
  amount?: number // Optional: partial refund amount
  reason?: string
}

export interface SafePayRefundResponse {
  success: boolean
  data?: {
    refund_id: string
    tracker: string
    amount: number
    currency: string
    state: string
    created_at: string
  }
  error?: {
    message: string
    code: string
  }
}

// Repository types
export interface CreateSellerCommissionPaymentArgs {
  cycleId: string
  sellerId: string
  baseAmount: number // Base commission amount (sum of commissions in cycle)
  lateFee: number // Late fee amount (Rs 20 per day overdue)
  totalAmount: number // Total amount (baseAmount + lateFee)
  daysOverdue: number // Number of days overdue
  safepayTracker: string
  safepayToken: string
  checkoutUrl: string
  ipAddress?: string
  userAgent?: string
}

export interface UpdatePaymentStatusArgs {
  tracker: string
  status: string
  transactionId?: string
  webhookData?: any
}

export interface ProcessWebhookArgs {
  payload: SafePayWebhookPayload
  signature: string
  /** Raw request body as string (required for proper signature verification) */
  rawBody?: string
}

/**
 * Arguments for creating a SafePay customer
 */
export interface CreateCustomerArgs {
  /** Customer first name */
  first_name: string
  /** Customer last name (optional, will be auto-filled by SafePay if not provided) */
  last_name?: string
  /** Customer email address */
  email: string
  /** Customer phone number (optional, may not be available during onboarding) */
  phone_number?: string
  /** ISO 3166-1 Alpha-2 country code (e.g., "PK") - optional, will be collected later with phone number */
  country?: string
  /** Whether the customer is a guest user (default: false) */
  is_guest?: boolean
  /** Use synthetic data for missing fields (default: true if last_name, phone_number or country is missing) */
  use_synthetic?: boolean
}

/**
 * Response from customer creation
 */
export interface SafePayCustomerResponse {
  success: boolean
  data?: {
    /** SafePay customer token (ID) */
    token: string
    /** Merchant API key */
    merchant_api_key: string
    /** Customer email */
    email: string
    /** Customer first name */
    first_name: string
    /** Customer last name */
    last_name: string
    /** Customer phone number */
    phone_number?: string
    /** Country code */
    country: string
    /** Whether customer is a guest */
    is_guest: boolean
    /** Whether customer is deleted */
    is_deleted: boolean
    /** Creation timestamp */
    created_at: {
      seconds: number
      nanos: number
    }
    /** Last update timestamp */
    updated_at: {
      seconds: number
      nanos: number
    }
  }
  status?: {
    errors: any[]
    message: string
  }
  error?: {
    message: string
    code: string
  }
}
