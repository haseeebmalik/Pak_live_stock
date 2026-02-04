## VitoFarms – PayFast (Zindigi) Integration Overview

This document explains **our own implementation** of the PayFast redirection flow, based on the sample PHP files in this folder, but adapted to our stack (Next.js + tRPC + Prisma).

### 1. Environment variables

- **`PAYFAST_MERCHANT_ID`** – Merchant ID provided by PayFast/Zindigi.
- **`PAYFAST_SECURED_KEY`** – Secured key provided by PayFast/Zindigi.
- **`NEXT_PUBLIC_APP_URL`** – Public dashboard base URL, used to build callback URLs:
  - `https://<dashboard-domain>/api/payfast/service-fee/callback`

These are used server-side in the seller service and callback route.

### 2. Where the main logic lives

- **Backend (tRPC + services)**
  - `packages/api/src/routers/seller/seller.router.ts`
    - `initiateServiceFeePayment` mutation (protected).
  - `packages/api/src/routers/seller/service/seller.service.ts`
    - `getPayfastAccessToken` – calls `GetAccessToken` API.
    - `initiateServiceFeePayment` – prepares a commission cycle payment and returns PayFast `PostTransaction` payload.

- **Frontend (dashboard app)**
  - `apps/dashboard/src/app/[locale]/(dashboard)/_components/Seller/SellerDashboard.tsx`
    - Uses `api.seller.initiateServiceFeePayment.useMutation()`.
    - On “Pay Now”, it calls the mutation, builds a `<form>` with returned fields, and submits it to PayFast.

- **Callback endpoint**
  - `apps/dashboard/src/app/api/payfast/service-fee/callback/route.ts`
    - Public HTTP GET endpoint used as `SUCCESS_URL` / `FAILURE_URL` / `CHECKOUT_URL` in the PayFast form.

### 3. Flow compared to the PHP example

#### PHP sample (`payment.php`, `success.php`, `failure.php`)

- `payment.php`:
  - Calls `GetAccessToken` with:
    - `MERCHANT_ID`, `SECURED_KEY`, `BASKET_ID`, `TXNAMT`, `CURRENCY_CODE`.
  - Renders a static HTML form posting to:
    - `https://ipguat.apps.net.pk/Ecommerce/api/Transaction/PostTransaction`
  - Includes fields: `TOKEN`, `BASKET_ID`, `TXNAMT`, `SUCCESS_URL`, `FAILURE_URL`, etc.

- `success.php`:
  - Reads `err_code`, `err_msg`, `transaction_id`, `basket_id`, `order_date`, `validation_hash` from query params.
  - Validates:
    - `validation_string = basket_id|secured_key|merchant_id|err_code`
    - `hash('sha256', validation_string) === validation_hash`
  - Shows success/failure message.

- `failure.php`:
  - Shows a “Payment Failed” page and a button back to `payment.php`.

#### Our implementation (service-fee commission payment)

1. **Seller initiates payment (dashboard UI)**
   - Component: `SellerDashboard` → `CommissionCard` → `onPayNow`.
   - Calls tRPC mutation:
     - `api.seller.initiateServiceFeePayment.mutateAsync({ locale })`.

2. **Backend prepares payment (tRPC service)**
   - `seller.router.ts` forwards to `sellerService.initiateServiceFeePayment({ userId, locale })`.
   - `sellerService.initiateServiceFeePayment`:
     - Loads env: `PAYFAST_MERCHANT_ID`, `PAYFAST_SECURED_KEY`, `NEXT_PUBLIC_APP_URL`.
     - Calls `getServiceFeeData(userId)` to get the **active commission cycle**.
     - Uses **cycleId as `BASKET_ID`** (this ties the PayFast transaction to our commission cycle).
     - Calculates:
       - `baseAmount` – total seller service fees for the cycle.
       - `lateFee` – late fee based on overdue days.
       - `totalAmount` – `baseAmount + lateFee` (this becomes `TXNAMT`).
     - Creates a `CommissionPaymentTransactions` record:
       - `sellerId`, `cycleId`, `baseAmount`, `lateFee`, `totalAmount`,
       - `status = PROCESSING`, `paymentMethod = QR_CODE`.
     - Calls `getPayfastAccessToken` with:
       - `MERCHANT_ID`, `SECURED_KEY`, `BASKET_ID` (cycleId), `TXNAMT` (totalAmount), `CURRENCY_CODE = PKR`.
     - Builds callback URL:
       - `CALLBACK_URL = NEXT_PUBLIC_APP_URL + "/api/payfast/service-fee/callback?locale=<locale>"`.
     - Returns to frontend:
       - `action = "https://ipguat.apps.net.pk/Ecommerce/api/Transaction/PostTransaction"`.
       - `method = "POST"`.
       - `fields = { CURRENCY_CODE, MERCHANT_ID, MERCHANT_NAME, TOKEN, BASKET_ID, TXNAMT, ORDER_DATE, SUCCESS_URL, FAILURE_URL, CHECKOUT_URL, ... }`.

3. **Frontend redirects user to PayFast**

   - `SellerDashboard.tsx` receives `{ action, method, fields }`.
   - It dynamically creates a `<form>` and `submit()`s it:
     - Browser POSTs to `PostTransaction` endpoint with all fields.
   - User is now on PayFast’s UAT site for payment.

4. **PayFast calls our callback URL**

   - After user completes or cancels payment, PayFast redirects to:
     - `GET /api/payfast/service-fee/callback?locale=...&err_code=...&err_msg=...&transaction_id=...&basket_id=...&order_date=...&validation_hash=...`

   - `callback/route.ts`:
     - Reads:
       - `err_code`, `err_msg`, `transaction_id`, `basket_id` (our `cycleId`),
       - `order_date`, `validation_hash`, `locale`.
     - Computes validation string:
       - `validationString = basketId + "|" + securedKey + "|" + merchantId + "|" + errCode`.
     - Verifies:
       - `sha256(validationString) === validation_hash` (case-insensitive).

5. **Updating our commission/payment records**

   - If **hash mismatch**:
     - Marks any `CommissionPaymentTransactions` for that `cycleId` with `status = PROCESSING` as:
       - `status = FAILED`, `failureReason = "Hash mismatch from PayFast callback"`.
     - Redirects seller to:
       - `/<locale>/service-fee/transactions?status=hash_error`.

   - If **hash OK but `err_code` not 000/00**:
     - Marks those transactions as:
       - `status = FAILED`, `failureReason = err_msg / Error code`.
     - Redirects to:
       - `/<locale>/service-fee/transactions?status=failed`.

   - If **hash OK and `err_code` is 000/00** (success):
     - In a transaction:
       - Finds the latest `CommissionPaymentTransactions` with:
         - `cycleId = basketId`, `status = PROCESSING`.
       - Updates it to:
         - `status = COMPLETED`,
         - `transactionId = transaction_id`,
         - `completedAt = order_date (or now)`.
       - Updates the associated `CommissionPaymentCycle`:
         - `status = COMPLETED`.
       - Updates all `Payment` rows for that cycle with `status = PAYABLE`:
         - `status = PAID`,
         - `paidAt = completedAt`,
         - `commissionPaymentId = id of the commission payment record`.
     - Redirects to:
       - `/<locale>/service-fee/transactions?status=success`.

6. **How this links back to service-fee UI**

- `getServiceFeeData` + `CommissionCard`:
  - Shows the active commission cycle, total service fee due, late fee, etc.
  - After a successful payment, cycle status becomes `COMPLETED`, so the card reflects that there is no active due payment.

- `getServiceFeeTransactions` + `/service-fee/transactions` page:
  - Lists `CommissionPaymentTransactions` (status, amount, date).
  - Newly completed PayFast payments appear here as `COMPLETED` transactions.

### 4. Quick mapping between PHP sample and our code

- **`payment.php` →** `sellerService.initiateServiceFeePayment` + `SellerDashboard` form submit.
- **`GetAccessToken` cURL in PHP →** `getPayfastAccessToken` (fetch in `seller.service.ts`).
- **HTML form to `PostTransaction` in PHP →** dynamically created form in `SellerDashboard.tsx`.
- **`success.php` hash validation →** `callback/route.ts` hash validation and DB updates.
- **`failure.php` simple error page →** redirect to `/service-fee/transactions?status=failed` with UI messaging handled in React.

This file should be kept up to date if we change the integration in the future.

