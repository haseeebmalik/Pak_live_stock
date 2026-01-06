## SafePay Integration – Seller Commission Payments (Quick Links)

This document describes the **current, working SafePay integration** used to collect **seller commission payments** in the marketplace.  
It replaces both the old buyer-payments documentation and the separate `SAFEPAY_V3_INTEGRATION_NOTES.md`.

---

## Overview

- **What it does (current state):**
  - Collects **seller commission payments** for `commissionPaymentCycle` records
  - Uses **SafePay Quick Links API** (`/invoice/quick-links/v1/`) to get a **hosted checkout URL**
  - Tracks commission payments in `commissionPaymentTransactions`
  - Updates payment/cycle status via **webhooks** and **manual verification**

- **Important:**  
  - Earlier experiments with SafePay **v3 `/order/payments/v3/` “flex” embedded checkout** are **not used anymore**.  
  - The only production-ready flow right now is **Quick Links (hosted redirect checkout)**.

---

## Files & Components

- **Adapter (SafePay core)**
  - `packages/api/src/routers/payments/adapters/safepay/service/safepay.service.ts`
    - Auth, Quick Links checkout creation, payment status, webhook processing
  - `packages/api/src/routers/payments/adapters/safepay/repository/safepay.repository.ts`
    - DB access for `commissionPaymentTransactions`
  - `packages/api/src/routers/payments/adapters/safepay/utils/currency.utils.ts`
    - Maps user/seller `countryCode` → currency (currently PKR)

- **Seller commission payments**
  - `packages/api/src/routers/seller-commission-payments/seller-commission-payments.router.ts`
  - `packages/api/src/routers/seller-commission-payments/service/seller-commission-payments.service.ts`

- **Webhook**
  - `apps/dashboard/src/app/api/safepay/webhook/route.ts`

No `buyerPayments` router or `CustomerOrderPayment` model is used in the current SafePay integration.

---

## Environment Variables

Add the following to `.env` (values are examples):

```bash
# ============================================
# Application URLs
# ============================================
NEXT_PUBLIC_APP_URL="https://yourdomain.com"        # Must be public for webhooks/redirects

# ============================================
# SafePay Payment Gateway
# ============================================
# Get your creds from: https://dashboard.getsafepay.com

# Secret key – required for:
# - Quick Links API
# - Customer API (X-SFPY-MERCHANT-SECRET)
SAFEPAY_SECRET_KEY="your_safepay_secret_key_here"

# Optional public key (for future client-side usage)
SAFEPAY_PUBLIC_KEY="your_safepay_public_key_here"

# Merchant email/password – used to obtain JWT via SafePay auth endpoints
SAFEPAY_MERCHANT_EMAIL="your_merchant_email@example.com"
SAFEPAY_MERCHANT_PASSWORD="your_merchant_password"

# Environment: "sandbox" or "production"
SAFEPAY_ENVIRONMENT="sandbox"

# Webhook secret configured in SafePay Dashboard → Webhooks
SAFEPAY_WEBHOOK_SECRET="your_webhook_secret_here"
```

**Notes**

- **JWT handling**
  - `safepay.service` will:
    - Log in via `/auth/v1/company/login` (using `SAFEPAY_MERCHANT_EMAIL` & `SAFEPAY_MERCHANT_PASSWORD`)
    - Authenticate via `/auth/v1/company/authenticate`
    - Cache the returned **JWT** and **Client ID**
- **Currency**
  - `getUserCurrency` reads `countryCode` (e.g. `+92`) and returns a SafePay-compatible currency code.
  - Currently only Pakistan is supported → `PKR`.

---

## High-Level Payment Flow (Seller Commission)

```text
Seller (dashboard)
   │ clicks "Pay commission"
   ▼
tRPC: sellerCommissionPayments.createCheckout
   │ - Validates seller & cycle ownership
   │ - Computes late fee & total amount
   │ - Calls SafePay Quick Links API
   ▼
SafePay Quick Link created
   │ - We store tracker/token + checkoutUrl in commissionPaymentTransactions
   ▼
Seller is redirected to checkoutUrl
   │
   ▼
Seller pays on SafePay
   │
   ▼
SafePay → Webhook → /api/safepay/webhook
   │ - Signature is verified
   │ - safePayService.processWebhook updates DB
   │ - commissionPaymentTransactions + related payments/cycle updated
   ▼
Seller sees updated status in UI via:
   - sellerCommissionPayments.getPaymentStatus
   - sellerCommissionPayments.getMyPayments
```

---

## Backend Details

### SafePay Service – Quick Links Checkout

**Location:** `packages/api/src/routers/payments/adapters/safepay/service/safepay.service.ts`

- **`createCheckout`**
  - Validates `amount`, `currency`, `orderId`
  - Builds Quick Link payload:
    - `amount` – **in rupees**, already main unit (`Math.round(args.amount)`)
    - `currency` – uppercased (e.g. `PKR`)
    - `note` – e.g. `Payment for Cycle XXX`
    - `workflow` – `"MANUAL"`
    - Optional `payment_methods`
  - Auth:
    - Uses internal `getAuthToken()` to obtain JWT
    - Sends request via `makeRequest` to `POST /invoice/quick-links/v1/`
  - Response mapping:
    - Uses `data.id` or `data.number` as a **tracker/token**
    - Extracts `metadata[0].recipient_view_url` as **checkout URL**
  - Returns:

    ```ts
{
  success: true,
      data: {
        tracker: string;      // link ID
        token: string;        // same as tracker
        checkout_url: string; // hosted checkout URL
      }
    }
    ```

- **`getPaymentStatus` / `verifyPaymentStatus`**
  - Reach out to SafePay with tracker to confirm final status if needed.

- **`processWebhook`**
  - Verifies HMAC using `SAFEPAY_WEBHOOK_SECRET`
  - Parses event type (`SafePayWebhookType`) and state (`SafePayState`)
  - Calls `safePayRepository.markPaymentCompleted`, `markPaymentFailed`, or `createRefund`

### Repository – Commission Payment Records

**Location:** `packages/api/src/routers/payments/adapters/safepay/repository/safepay.repository.ts`

- Works with `db.commissionPaymentTransactions` and `CommissionPaymentStatus`
- **Key operations:**
  - `createSellerCommissionPayment`
    - Ensures no existing **COMPLETED** payment for that cycle
    - Deletes old **PROCESSING/ACTIVE** payments for the same cycle/seller
    - Creates a new record with:
      - `sellerId`, `cycleId`, `baseAmount`, `lateFee`, `totalAmount`, `daysOverdue`
      - `status: PROCESSING`
      - `paymentMethod: "SAFEPAY"`
      - `safepayTracker`, `safepayToken`, `checkoutUrl`
  - `markPaymentCompleted`
    - Transactionally:
      - Updates the commission payment to `COMPLETED`
      - Marks related `payment` rows (`status: PAYABLE → PAID)`
      - Updates `commissionPaymentCycle` status to `COMPLETED`
  - `markPaymentFailed`
  - `createRefund` (marks status `CANCELLED`, sets refund fields)
  - `getPaymentByTracker`, `getPaymentByCycleId`, `getPaymentsBySellerId`

### Seller Commission Payments Service & Router

**Router:** `packages/api/src/routers/seller-commission-payments/seller-commission-payments.router.ts`  
**Service:** `packages/api/src/routers/seller-commission-payments/service/seller-commission-payments.service.ts`

- **`createCheckout`**
  - Validates:
    - `commissionPaymentCycle` exists
    - `cycle.sellerId === userId`
    - `cycle.status === CommissionPaymentStatus.ACTIVE`
  - Computes:
    - Late fee: `LATE_FEE_PER_DAY * daysOverdue` (currently Rs 20/day)
    - `totalAmount = payableAmount + lateFee`
  - Determines `currency` via `getUserCurrency(cycle.seller.countryCode)` → `PKR`
  - Calls `safePayService.createCheckout(...)`
  - Persists record via `safePayRepository.createSellerCommissionPayment`
  - Returns to client:

    ```ts
{
  success: true,
      checkoutUrl,
      tracker,
      paymentId,
    }
    ```

- **`getPaymentStatus`**
  - Verifies seller owns the cycle
  - Reads latest `commissionPaymentTransactions` for that cycle
  - Returns:

    ```ts
    {
      success: true,
      hasPayment: boolean,
      status: CommissionPaymentStatus | null,
      amount: number,
      baseAmount: number,
      lateFee: number,
      currency: "PKR",
      transactionId?: string,
      transactionDate?: Date,
      createdAt?: Date,
    }
    ```

- **`verifyPayment`**
  - Fetches payment by cycle
  - Calls `safePayService.verifyPaymentStatus(tracker)` to cross-check with SafePay

- **`getMyPayments`**
  - Uses `safePayRepository.getPaymentsBySellerId(userId)`
  - Maps results to include amounts, status, currency, cycle info

### Webhook Handler

**Location:** `apps/dashboard/src/app/api/safepay/webhook/route.ts`

- Expects header:
  - `X-SFPY-SIGNATURE` **or** `x-safepay-signature`
- Reads **raw body** (`req.text()`) for exact signature verification
- Parses JSON, validates basic structure, logs event, then calls:

```ts
await safePayService.processWebhook({
  payload,
  signature,
  rawBody,
})
```

---

## Quick Start – Commission Payment Flow

1. **Configure environment**
   - Fill all `SAFEPAY_*` and `NEXT_PUBLIC_APP_URL` variables.
2. **Set up webhook in SafePay Dashboard**
   - URL: `https://yourdomain.com/api/safepay/webhook`
   - Events: all relevant payment/ refund events
   - Secret: matches `SAFEPAY_WEBHOOK_SECRET`
3. **Ensure DB schema exists**
   - Must have:
     - `commissionPaymentCycle`
     - `commissionPaymentTransactions` (with fields used in repository)
     - `payment` table linking to `commissionPaymentCycle` (for marking as PAID)
4. **Frontend**
   - Call `sellerCommissionPayments.createCheckout` from UI to get a `checkoutUrl`
   - Redirect seller to that `checkoutUrl`
   - Poll or refetch `sellerCommissionPayments.getPaymentStatus` after redirect

---

## Testing & Troubleshooting

- **Local testing**
  - SafePay requires a **public URL** for redirects/webhooks.
  - Use ngrok or similar:

```bash
    ngrok http 3000
    # Set NEXT_PUBLIC_APP_URL to the ngrok URL
    ```

- **Common issues**
  - **No checkout URL in response**
    - Check SafePay Quick Links response; ensure `metadata[0].recipient_view_url` is present.
    - Ensure merchant account is correctly configured in SafePay dashboard.
  - **Webhook not firing**
    - Verify SafePay dashboard webhook config and logs.
    - Confirm your `/api/safepay/webhook` is reachable from the internet.
  - **Signature verification fails**
    - Confirm `SAFEPAY_WEBHOOK_SECRET` matches the dashboard value exactly.
    - Ensure you are using the **raw** request body when computing HMAC.

---

## Background – Old V3 “Flex” Tracker Flow (Not Used)

Originally we experimented with SafePay **v3 `/order/payments/v3/`** which returned:

```json
{
  "data": {
    "tracker": {
      "token": "track_xxx",
      "entry_mode": "flex",
      "next_actions": {
        "CYBERSOURCE": {
          "kind": "GENERATE_CAPTURE_CONTEXT"
        }
      }
    }
  }
}
```

- Problems with this approach:
  - No `checkout_url` in the response.
  - `/checkout` endpoint reported "session does not validate" for these trackers.
  - This mode is designed for **embedded checkout** using SafePay’s JS SDK (not for simple redirects).

**Resolution**

- For a fast, stable, hosted checkout flow, we **switched to Quick Links**:
  - `POST /invoice/quick-links/v1/`
  - Provides a ready-to-use **redirect URL** via `recipient_view_url`.
- If you ever want to revisit v3 embedded checkout:
  - You will need:
    - Capture context endpoint details
    - SafePay JS SDK & integration guide
  - That work is currently **out of scope** of this integration.

---

## Status

- **Current integration:** SafePay **Quick Links**, seller commission payments only.
- **Docs:** This file is now the **single source of truth** for SafePay integration;  
  the old `SAFEPAY_V3_INTEGRATION_NOTES.md` content has been merged here.
