# Turnstile Implementation Plan

## 1) Overview and Goals

Integrate Cloudflare Turnstile into auth-related forms and endpoints to prevent abuse while keeping the system:
- Reusable and maintainable
- Configurable via a single on/off switch
- Environment-aware (dev/prod behavior)
- Consistent with existing architecture and theme

Target flows:
- Sign in (credentials)
- Sign up (email/password registration)
- Forgot password (reset request)
- Optional: Reset password (token verification + new password)
- Order creation (order placement form)
- Contract creation (contract placement form)
- Farm creation (farm registration form)
- Farm editing (farm update form)
- Order cancellation (cancel order action)

This plan is implementation-ready and references current project structure in `apps/dashboard`, `packages/auth`, and `packages/utils`.


## 2) Environment Variables

Frontend (UI control):
- `NEXT_PUBLIC_TURNSTILE_ENABLED=true|false` — controls whether the widget is rendered on the client.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY=<public_site_key>` — site key required to load the widget.
- `NEXT_PUBLIC_TURNSTILE_THEME=auto|light|dark` — optional, default `auto`.

Backend (verification control):
- `TURNSTILE_ENABLED=true|false` — master switch for server verification. When false, verification is skipped.
- `TURNSTILE_SECRET_KEY=<secret_key>` — required to verify tokens when enabled.
- `TURNSTILE_BYPASS_FOR_DEV=true|false` — when `NEXT_PUBLIC_APP_ENV !== "production"` and true, verification returns success without calling Cloudflare (keeps dev fast).
- `TURNSTILE_VERIFY_URL=https://challenges.cloudflare.com/turnstile/v0/siteverify` — optional override.

Centralized behavior (single source of truth):
- UI appears only if `NEXT_PUBLIC_TURNSTILE_ENABLED=true` and site key is set.
- Server verifies only if `TURNSTILE_ENABLED=true` and not bypassed (or if bypass is disabled in dev).
- In production, bypass is never honored even if set.

Fail-safe rules:
- If `TURNSTILE_ENABLED=true` but `TURNSTILE_SECRET_KEY` is missing in production → treat as failure (block) and log.
- Client widget auto-disables if `NEXT_PUBLIC_TURNSTILE_ENABLED=false` or no site key is provided.

Recommended presets:
- Development (fast local):
  - `NEXT_PUBLIC_TURNSTILE_ENABLED=true`
  - `NEXT_PUBLIC_TURNSTILE_SITE_KEY=<dev_site_key>`
  - `TURNSTILE_ENABLED=true`
  - `TURNSTILE_BYPASS_FOR_DEV=true`
  - `TURNSTILE_SECRET_KEY=<dev_secret_key>` (optional but recommended so you can toggle bypass off and test real verification)
- Staging (realistic):
  - `NEXT_PUBLIC_TURNSTILE_ENABLED=true`
  - `TURNSTILE_ENABLED=true`
  - `TURNSTILE_BYPASS_FOR_DEV=false`
  - Provide staging keys
- Production (strict):
  - `NEXT_PUBLIC_TURNSTILE_ENABLED=true`
  - `TURNSTILE_ENABLED=true`
  - `TURNSTILE_BYPASS_FOR_DEV=false` (ignored in prod anyway)
  - Provide production keys


## 3) High-level Architecture

- Client widget + hook
  - A robust `useTurnstile` hook manages the script loading state (`loading`, `ready`, `error`, `verifying`) using a promise-based approach to prevent race conditions.
  - The reusable `TurnstileWidget` component renders the challenge, exposes its status, and provides a retry mechanism on failure. It is controlled by the parent form via refs.
  - `turnstile.client.ts` exposes typed client configuration (enabled, siteKey, theme).
- Server validator (single source of truth)
  - `verifyTurnstileToken` posts tokens to the Cloudflare verify endpoint.
  - Returns structured result `{ success, errorCodes, challengeTs, hostname }`.
  - Applies bypass in dev when enabled.

- Integration points
  - Credentials sign-in path: validate token in `CredentialsProvider.authorize` before password check. Token is produced on-demand during submit (single click) and sent with the same request — no pre-verify call.
  - API routes (register, password/reset, password/verify): validate token early, then proceed.
  - Order creation: validate token in tRPC mutation before order processing.
- Contract creation: validate token in tRPC mutation before contract processing.
- Farm creation: validate token in tRPC mutation before farm processing.
- Farm editing: validate token in tRPC mutation before farm updates.

- Rate limiting (optional but recommended)
  - Central utility for IP+route throttling to pair with Turnstile on sensitive routes.


## 4) File Additions and Changes

Add (client):
- `apps/dashboard/src/components/Security/Turnstile/TurnstileWidget.tsx` (new)
- `apps/dashboard/src/hooks/useTurnstile.ts` (new)
- `apps/dashboard/src/lib/turnstile.client.ts` (new)

Add (server):
- `packages/auth/src/utils/turnstile.ts` (new) — server-side token verification

Optional (shared):
- `packages/utils/src/constants/security.ts` (new) — constants like field names
- `packages/utils/src/functions/rateLimit.ts` (new) — rate limiter (in-memory for dev, adapter-ready for Redis/Upstash)

Edit (integration):
- `packages/auth/src/auth/authOptions.ts` — extend CredentialsProvider to accept and verify `turnstileToken`.
- `apps/dashboard/src/app/api/auth/register/route.ts` — validate token before user creation.
- `apps/dashboard/src/app/api/auth/password/reset/route.ts` — validate token before issuing reset.
- `apps/dashboard/src/app/api/auth/password/verify/route.ts` — optional validation if you protect the final reset step.
- `packages/api/src/routers/order/order.router.ts` — validate token in order creation mutation.
- `packages/api/src/routers/contract/contract.router.ts` — validate token in contract creation mutation.
- `packages/api/src/routers/farm/farm.router.ts` — validate token in farm creation and update mutations.
- All auth forms (`EmailPasswordForm`, `EmailSignupForm`, `PasswordResetForm`) have been updated to be self-contained components. They manage their own loading, error, and verification states, and use the `TurnstileWidget` for a single-click verification and submission flow.
- Order creation form (`OrderPlacement.tsx`) has been updated with Turnstile integration for order placement protection.
- Contract creation form (`ContractCreateForm.tsx`) has been updated with Turnstile integration for contract placement protection.
- Farm creation form (`CreateFarmForm.tsx`) has been updated with Turnstile integration for farm registration protection.
- Farm editing form (`EditFarmForm.tsx`) has been updated with Turnstile integration for farm update protection.

Implemented components and hooks (client):
- `apps/dashboard/src/app/[locale]/(auth)/_components/Auth/EmailPasswordForm.tsx` — added Turnstile widget and state management for a robust single-click submit flow.
- `apps/dashboard/src/app/[locale]/(auth)/_components/Auth/EmailSignupForm.tsx` — added Turnstile widget and state management.
- `apps/dashboard/src/app/[locale]/(auth)/_components/Auth/PasswordResetForm.tsx` — added Turnstile widget and state management to both request and verify flows.
- `apps/dashboard/src/app/[locale]/(dashboard)/_components/Client/Orders/components/OrderPlacement.tsx` — added Turnstile widget and state management for order creation protection.
- `apps/dashboard/src/app/[locale]/(dashboard)/_components/Client/Orders/components/OrderCancellationSection.tsx` — added Turnstile widget and state management for order cancellation protection.
- `apps/dashboard/src/app/[locale]/(dashboard)/_components/Client/Contracts/components/ContractCreateForm.tsx` — added Turnstile widget and state management for contract creation protection.
- `apps/dashboard/src/app/[locale]/(dashboard)/_components/Seller/Farms/components/CreateFarmForm.tsx` — added Turnstile widget and state management for farm creation protection.
- `apps/dashboard/src/app/[locale]/(dashboard)/_components/Seller/Farms/components/EditFarmForm.tsx` — added Turnstile widget and state management for farm update protection.
- `apps/dashboard/src/app/[locale]/(auth)/_hooks/useSignIn.ts` — updated handlers to accept tokens from the forms and manage the overall auth state.
  - `handleEmailPasswordSignIn(..., turnstileToken)` → attaches `turnstileToken` to `signIn("credentials", ...)`.
  - `handleEmailPasswordSignUp(..., turnstileToken)` → sends `cf-turnstile-response` in POST body.
  - `handlePasswordResetRequest(email, turnstileToken)` → sends `cf-turnstile-response` in POST body
  - `handlePasswordReset(password, token, turnstileToken)` → sends `cf-turnstile-response` in POST body


## 5) Client Implementation Details

Script load:
- Use a promise-based approach within the `useTurnstile` hook to load the external script robustly, preventing race conditions.
- The script is loaded once and shared across all components.

TurnstileWidget props:
- `onToken: (token: string) => void`
- `onExpire?: () => void`
- `onStatusChange?: (status: TurnstileStatus) => void`
- `execute?: React.MutableRefObject<(() => void) | undefined>`
- `reset?: React.MutableRefObject<(() => void) | undefined>`
- `className?: string`

Usage patterns:
- All auth forms are self-contained. They manage their own internal state for `isLoading`, `isVerifying`, and `error`.
- On submit, the form calls an `execute` function exposed by the `TurnstileWidget` via a ref.
- The widget handles the verification. On success, its `onToken` callback fires, triggering the form's API submission logic.
- The submit button's state (`disabled`, `isLoading`) is derived from a combination of the form's internal state and the status provided by the widget.
- If the widget fails to load, it displays its own "Retry" button, which allows the user to recover without a full page reload.

Theme and responsiveness:
- The widget is automatically responsive, switching between `normal` and `compact` sizes based on viewport width.
- The theme is configured globally in `turnstile.client.ts`.


## 6) Server Implementation Details

`packages/auth/src/utils/turnstile.ts`:
- Function: `verifyTurnstileToken({ token, ip }: { token?: string; ip?: string })`
- Behavior:
  - If `TURNSTILE_ENABLED=false` → return `{ success: true, skipped: true }`.
  - If dev mode (`NODE_ENV !== 'production'`) and `TURNSTILE_BYPASS_FOR_DEV=true` → `{ success: true, bypassed: true }`.
  - If missing `token` or `TURNSTILE_SECRET_KEY` (and not in bypass case) → `{ success: false }`.
  - Uses Node.js compatible `URLSearchParams` to POST `secret`, `response`, and optional `remoteip` to `TURNSTILE_VERIFY_URL`.
  - Return parsed result + `error-codes` for logging.

Error handling:
- On verification failure, return specific Turnstile error messages based on Cloudflare error codes:
  - `missing-input-secret`: "Turnstile configuration error"
  - `invalid-input-secret`: "Turnstile configuration error"
  - `missing-input-response`: "Turnstile token is required"
  - `invalid-input-response`: "Invalid Turnstile token"
  - `timeout-or-duplicate`: "Turnstile token expired or already used"
  - `internal-error`: "Turnstile verification failed"
- Return error code `TURNSTILE_VERIFICATION_FAILED` for frontend handling.
- Log: route, error codes, error messages, and verification status (skipped/bypassed).


## 7) Integration Steps by Flow

A) Sign in (credentials)
1. UI: `EmailPasswordForm.tsx` contains the `TurnstileWidget` and manages all submission and loading states internally.
2. UX: The submit button is disabled while the widget loads or when a submission is in progress. Input fields are only disabled during the active submission/verification phase.
3. Submit: A single click on the submit button triggers the widget's `execute` function. On receiving a token, the form automatically makes the API call to `signIn("credentials", { ... })`.
4. Server: In `packages/auth/src/auth/authOptions.ts` CredentialsProvider:
   - Add `turnstileToken` to `credentials` schema.
   - At top of `authorize(credentials)`, call `verifyTurnstileToken({ token: credentials.turnstileToken, ip })`.
   - If not success → return `null`.

Notes:
- IP is optional for Turnstile verify. If needed, you can pass `X-Forwarded-For` via a custom header to your form submission, but it is not strictly required by Cloudflare.

B) Sign up (register)
1. UI: Add `TurnstileWidget` to the sign-up form (`EmailSignupForm.tsx`). The form is self-contained.
2. Submit: Include `cf-turnstile-response` in POST body to `/api/auth/register`.
3. Server: At the start of the route, call `verifyTurnstileToken({ token: body["cf-turnstile-response"], ip })`.

C) Forgot password (reset request)
1. UI: Add `TurnstileWidget` to forgot password form (`PasswordResetForm.tsx`). The form is self-contained.
2. Submit: Include `cf-turnstile-response` in POST body to `/api/auth/password/reset`.
3. Server: Verify before issuing reset token.
Implemented in:
- UI: `PasswordResetRequest` inside `apps/dashboard/src/app/[locale]/(auth)/_components/Auth/PasswordResetForm.tsx`
- Handler: `handlePasswordResetRequest` in `apps/dashboard/src/app/[locale]/(auth)/_hooks/useSignIn.ts`
- API: `apps/dashboard/src/app/api/auth/password/reset/route.ts`

D) Reset password (apply new password) — optional protection
1. UI: Add `TurnstileWidget`.
2. Submit: Include `cf-turnstile-response` to `/api/auth/password/verify`.
3. Server: Verify before applying the password update.
Implemented in:
- UI: `PasswordResetVerify` inside `apps/dashboard/src/app/[locale]/(auth)/_components/Auth/PasswordResetForm.tsx`
- Handler: `handlePasswordReset` in `apps/dashboard/src/app/[locale]/(auth)/_hooks/useSignIn.ts`
- API: `apps/dashboard/src/app/api/auth/password/verify/route.ts`

E) Order creation (order placement) — protection against spam orders
1. UI: Add `TurnstileWidget` to order placement form.
2. Submit: Include `cf-turnstile-response` in tRPC mutation data.
3. Server: Verify token in order creation mutation before processing.
Implemented in:
- UI: `OrderPlacement.tsx` with integrated `TurnstileWidget` and state management
- Handler: Form submission includes Turnstile token in order data
- API: `packages/api/src/routers/order/order.router.ts` verifies token before order creation

F) Contract creation (contract placement) — protection against spam contracts
1. UI: Add `TurnstileWidget` to contract creation form.
2. Submit: Include `cf-turnstile-response` in tRPC mutation data.
3. Server: Verify token in contract creation mutation before processing.
Implemented in:
- UI: `ContractCreateForm.tsx` with integrated `TurnstileWidget` and state management
- Handler: Form submission includes Turnstile token in contract data
- API: `packages/api/src/routers/contract/contract.router.ts` verifies token before contract creation

G) Farm creation (farm registration) — protection against spam farm registrations
1. UI: Add `TurnstileWidget` to farm creation form.
2. Submit: Include `cf-turnstile-response` in tRPC mutation data.
3. Server: Verify token in farm creation mutation before processing.
Implemented in:
- UI: `CreateFarmForm.tsx` with integrated `TurnstileWidget` and comprehensive state management for farm form protection
- Handler: Form submission includes Turnstile token in farm data via tRPC mutation
- API: `packages/api/src/routers/farm/farm.router.ts` verifies token before farm creation with enhanced error handling

H) Farm editing (farm updates) — protection against spam farm modifications
I) Order cancellation (buyer cancels an order) — protection against abuse
1. UI: Add `TurnstileWidget` to the cancel dialog/content in `OrderCancellationSection.tsx`.
2. Submit: Include `cf-turnstile-response` in the tRPC mutation data for `cancelOrder`.
3. Server: Verify token in the order cancellation mutation before applying the cancellation.
Implemented in:
- UI: `OrderCancellationSection.tsx` integrates `TurnstileWidget` and manages `isVerifying`/`isSubmitting` states with a single-click flow.
- API: `packages/api/src/routers/order/order.router.ts` verifies token before cancelling the order.

1. UI: Add `TurnstileWidget` to farm editing form.
2. Submit: Include `cf-turnstile-response` in tRPC mutation data.
3. Server: Verify token in farm update mutation before processing.
Implemented in:
- UI: `EditFarmForm.tsx` with integrated `TurnstileWidget` and comprehensive state management for farm update protection
- Handler: Form submission includes Turnstile token in farm data via tRPC mutation
- API: `packages/api/src/routers/farm/farm.router.ts` verifies token before farm updates with enhanced error handling


## 8) API Contracts (token field names)

- Credentials sign-in (NextAuth CredentialsProvider):
  - Field name: `turnstileToken`

- REST API routes:
  - Field name: `cf-turnstile-response`

Return codes on failure:
- 400 Bad Request with specific Turnstile error messages:
  - `{ message: "Turnstile token is required", code: "TURNSTILE_VERIFICATION_FAILED" }`
  - `{ message: "Invalid Turnstile token", code: "TURNSTILE_VERIFICATION_FAILED" }`
  - `{ message: "Turnstile token expired or already used", code: "TURNSTILE_VERIFICATION_FAILED" }`
  - `{ message: "Turnstile verification failed", code: "TURNSTILE_VERIFICATION_FAILED" }`
- Error messages are user-friendly and specific to help users understand the issue.

Client → Server field mapping currently implemented:
- Credentials sign-in: `turnstileToken`
- REST endpoints: `cf-turnstile-response`
- tRPC mutations: `cf-turnstile-response` (order creation, order cancellation, contract creation, farm creation, farm editing)


## 9) Rate Limiting and Anti-abuse Best Practices

- Add IP+route rate limiting wrapper utility in `packages/utils/src/functions/rateLimit.ts`:
  - Provide an interface to plug different backends later (Redis/Upstash adapter).
  - Use in-memory map for dev to avoid extra infra during development.
- Apply rate limit to:
  - `/api/auth/register`
  - `/api/auth/password/reset`
  - `/api/auth/password/verify` (if enabled)
  - Order creation (tRPC mutation)
  - Credentials sign-in (either wrap with a thin pre-route or add a shared limiter if you already have one)
- Maintain input validation with Zod on all routes (length, format, normalization).
- Implemented Zod schemas for all auth flows (client + server):
  - Sign in: `signinSchema` (email format, password length, optional token)
  - Sign up: `signupSchema` (name length, email format, strong password, token)
  - Forgot: `forgotPasswordSchema` (email format, token)
  - Reset: `resetPasswordSchema` (token, strong password, token)
  - Order: `orderSchema` (product details, delivery info, optional Turnstile token)
  - Client handlers use `safeParse` before submit; server routes validate again
- Continue relying on NextAuth CSRF for auth routes.
- Use consistent error responses; log details server-side only.


## 10) Theming and UX Notes

- Default `theme=auto` to follow current app theme settings.
- Place widget just above the submit button for visibility; keep it visible at all times.
- Disable form controls only during active submission (`isLoading` or `isVerifying`), not during the initial widget load, to allow users to start typing immediately.
- The widget provides its own inline error state with a "Retry" button on failure.
- Accessibility: ensure focus order (tabindex) remains natural.


## 11) Testing Plan

Unit tests:
- `verifyTurnstileToken`: success, invalid token, network error, bypass in dev, disabled flag.
- `useTurnstile` hook: robust script loading, state transitions (`idle`, `loading`, `ready`, `error`, `verifying`), and retry mechanism.

Integration tests:
- Sign in with credentials: valid token → OK, invalid → blocked.
- Sign up: valid token → user created, invalid → blocked.
- Forgot/reset: valid → email issued / password changed; invalid → blocked.
- Order creation: valid token → order created, invalid → blocked.
- Contract creation: valid token → contract created, invalid → blocked.
- Farm editing: valid token → farm updated, invalid → blocked.

E2E tests:
- Use Turnstile test keys in CI.
- Validate flows across light/dark themes and compact/normal sizes.

Load tests:
- Validate rate limiter thresholds; ensure stable error handling without leaking stack traces.


## 12) Observability

- Log Turnstile failures with route, masked IP (if available), Turnstile `error-codes`.
- Optionally emit analytics events (Tinybird) for:
  - Form submission attempts
  - Verification outcome
  - Rate limit hits


## 13) Rollout Strategy

- Phase 1 (Dev-only):
  - `TURNSTILE_ENABLED=true`, `TURNSTILE_BYPASS_FOR_DEV=true` in dev.
  - Validate UI and token plumbing.

- Phase 2 (Prod shadow on Signup):
  - Enable widget and verification on `/register` only.
  - Monitor logs and metrics.

- Phase 3 (Expand to Signin + Forgot):
  - Enable for credentials sign-in and forgot password.

- Phase 4 (Order, Contract & Farm Protection):
  - Enable Turnstile for order creation to prevent spam orders.
  - Enable Turnstile for contract creation to prevent spam contracts.
  - Enable Turnstile for farm creation to prevent spam farm registrations.
  - Enable Turnstile for farm editing to prevent spam farm modifications.
  - Monitor order, contract, and farm creation/update patterns and abuse.

- Phase 5 (Hardening):
  - Enable rate limiter in prod.
  - Tune thresholds; monitor error rates.


## 14) Implementation Checklist

Config:
- [x] Add env vars in `.env` and deployment systems
- [x] Document defaults and fail-safe behavior
- [x] All environment variables properly declared in `turbo.json`

Client:
- [x] Create `TurnstileWidget.tsx`
- [x] Create `useTurnstile.ts`
- [x] Create `turnstile.client.ts`
- [x] Integrate widget into Signin form (`EmailPasswordForm.tsx`)
- [x] Integrate widget into Signup form (`EmailSignupForm.tsx`)
- [x] Integrate widget into Forgot Password request (`PasswordResetForm.tsx` → `PasswordResetRequest`)
- [x] Integrate widget into Reset Password verify (`PasswordResetForm.tsx` → `PasswordResetVerify`)
- [x] Integrate widget into Order creation form (`OrderPlacement.tsx`)
- [x] Integrate widget into Order cancellation dialog (`OrderCancellationSection.tsx`)
- [x] Integrate widget into Contract creation form (`ContractCreateForm.tsx`)
- [x] Integrate widget into Farm creation form (`CreateFarmForm.tsx`)
- [x] Integrate widget into Farm editing form (`EditFarmForm.tsx`)

Server:
- [x] Create `packages/auth/src/utils/turnstile.ts`
- [x] Call `verifyTurnstileToken` in CredentialsProvider.authorize
- [x] Call `verifyTurnstileToken` in register/reset/verify routes
- [x] Call `verifyTurnstileToken` in order creation mutation
- [x] Call `verifyTurnstileToken` in order cancellation mutation
- [x] Call `verifyTurnstileToken` in contract creation mutation
- [x] Call `verifyTurnstileToken` in farm creation mutation
- [x] Call `verifyTurnstileToken` in farm update mutation
- [x] Enhanced error handling with specific error messages
- [x] Comprehensive logging for debugging
- [x] Environment variable consistency verified (uses NEXT_PUBLIC_APP_ENV)
- [ ] Add optional rate limiter and wire to routes

QA:
- [ ] Unit + integration tests
- [ ] E2E with test keys
- [ ] Dev → Prod rollout per phases

Docs:
- [ ] Update `auth_implementation_plan.md` with Turnstile references
- [ ] Update `nextjet_docs.md` env section
- [ ] Link this plan from `projectStructure.md` if needed


## 15) Code Snippets (Reference)

Client-side attach in credentials sign-in submit:
```typescript
await signIn("credentials", {
  redirect: false,
  callbackUrl: "/",
  email,
  password,
  // Turnstile token (when enabled)
  turnstileToken: token,
})
```

API route body shape (register/reset):
```json
{
  "email": "user@example.com",
  "password": "StrongPass#123",
  "cf-turnstile-response": "<token>"
}
```

Server verify utility shape:
```typescript
const result = await verifyTurnstileToken({ token, ip })
if (!result.success) {
  return NextResponse.json(
    { message: "Verification failed. Please try again." },
    { status: 400 }
  )
}
```


## 16) References

- Cloudflare Turnstile docs: client and server-side verify endpoints
- Existing docs in repo:
  - `documentation/general/auth_implementation_plan.md`
  - `documentation/general/nextjet_docs.md`
  - `documentation/general/projectStructure.md`

This plan is designed to fit the current monorepo structure and theming, with minimal, well-scoped edits and a clear path to extend or replace components (e.g., switching rate limit backends) without churn.


## 17) Implementation Status Summary (source of truth)

Covered forms and flows (UI + handlers + server):
- Credentials Sign in
  - UI: `EmailPasswordForm.tsx` is a self-contained component that manages its own state and uses a ref to control the `TurnstileWidget`. Provides a robust single-click submit flow with clear loading/error states.
  - Handler: `useSignIn.handleEmailPasswordSignIn` attaches `turnstileToken`.
  - Server: `CredentialsProvider.authorize` verifies token with enhanced error logging.
- Email/Password Sign up
  - UI: `EmailSignupForm.tsx` (self-contained with internal state management).
  - Handler: `useSignIn.handleEmailPasswordSignUp` sends `cf-turnstile-response`.
  - Server: `/api/auth/register` verifies token with specific error messages.
- Forgot Password (request)
  - UI: `PasswordResetRequest` (self-contained with internal state management).
  - Handler: `useSignIn.handlePasswordResetRequest` sends `cf-turnstile-response`.
  - Server: `/api/auth/password/reset` verifies token with specific error messages.
- Reset Password (verify/apply)
  - UI: `PasswordResetVerify` (self-contained with internal state management).
  - Handler: `useSignIn.handlePasswordReset` sends `cf-turnstile-response`.
  - Server: `/api/auth/password/verify` verifies token with specific error messages.
- Order Creation (order placement)
  - UI: `OrderPlacement.tsx` with integrated `TurnstileWidget` and comprehensive state management for order form protection.
  - Handler: Form submission includes Turnstile token in order data via tRPC mutation.
  - Server: `packages/api/src/routers/order/order.router.ts` verifies token before order creation with enhanced error handling.
- Contract Creation (contract placement)
  - UI: `ContractCreateForm.tsx` with integrated `TurnstileWidget` and comprehensive state management for contract form protection.
  - Handler: Form submission includes Turnstile token in contract data via tRPC mutation.
  - Server: `packages/api/src/routers/contract/contract.router.ts` verifies token before contract creation with enhanced error handling.
- Farm Creation (farm registration)
  - UI: `CreateFarmForm.tsx` with integrated `TurnstileWidget` and comprehensive state management for farm form protection.
  - Handler: Form submission includes Turnstile token in farm data via tRPC mutation.
  - Server: `packages/api/src/routers/farm/farm.router.ts` verifies token before farm creation with enhanced error handling.
- Farm Editing (farm updates)
  - UI: `EditFarmForm.tsx` with integrated `TurnstileWidget` and comprehensive state management for farm update protection.
  - Handler: Form submission includes Turnstile token in farm data via tRPC mutation.
  - Server: `packages/api/src/routers/farm/farm.router.ts` verifies token before farm updates with enhanced error handling.

- Order Cancellation (cancel order action)
  - UI: `OrderCancellationSection.tsx` integrates `TurnstileWidget` within the cancellation dialog and manages verification/submission states.
  - Handler: Cancellation submission includes Turnstile token in tRPC mutation as `"cf-turnstile-response"`.
  - Server: `packages/api/src/routers/order/order.router.ts` verifies token before cancelling the order with enhanced error handling.

### Enhanced Error Handling (Implemented):
- **Specific Error Messages**: All endpoints now return user-friendly Turnstile error messages instead of generic "Invalid credentials".
- **Error Codes**: Added `TURNSTILE_VERIFICATION_FAILED` error code for frontend handling.
- **Comprehensive Logging**: Detailed logging for debugging Turnstile verification failures across all endpoints.
- **Environment Variable Consistency**: Uses `NEXT_PUBLIC_APP_ENV` for production detection as intended.

### Field Name Consistency (Verified):
- **Credentials Sign-in**: `turnstileToken` (NextAuth CredentialsProvider)
- **REST API Routes**: `cf-turnstile-response` (register, password reset, password verify)
- **tRPC Mutations**: `cf-turnstile-response` (order creation, contract creation, farm creation, farm editing)

Remaining (optional/next steps):
- Rate limiter utility and application to protected routes
- QA items from section 11; rollout steps from section 13

### Current Implementation Details (Updated 2024):

#### **Error Handling Enhancements:**
- **Enhanced `VerifyTurnstileResult` interface** with `errorMessage` field for user-friendly error messages
- **Specific error mapping** from Cloudflare error codes to user-friendly messages
- **Comprehensive logging** across all endpoints for debugging Turnstile verification failures
- **Error code standardization** with `TURNSTILE_VERIFICATION_FAILED` for consistent frontend handling

#### **Environment Variable Usage:**
- **Frontend**: `NEXT_PUBLIC_TURNSTILE_ENABLED`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_TURNSTILE_THEME`
- **Backend**: `TURNSTILE_ENABLED`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_BYPASS_FOR_DEV`, `TURNSTILE_VERIFY_URL`
- **Production Detection**: Uses `NEXT_PUBLIC_APP_ENV === "production"` for consistency

#### **API Response Format:**
```json
{
  "message": "Turnstile token is required",
  "code": "TURNSTILE_VERIFICATION_FAILED"
}
```

#### **Logging Format:**
```javascript
console.error("Turnstile verification failed in [endpoint]:", {
  errorCodes: verify["error-codes"],
  errorMessage: verify.errorMessage,
  skipped: verify.skipped,
  bypassed: verify.bypassed
})
```


## 18) Session: How to integrate Turnstile into a new form (end-to-end)

This is a practical, copy-paste friendly guide to add Turnstile to any new form. It references the exact files and conventions already in this repo to ensure scalability and consistency.

### A) Prerequisites (config and utilities)
- Client config: `apps/dashboard/src/lib/turnstile.client.ts`
  - `NEXT_PUBLIC_TURNSTILE_ENABLED`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, optional `NEXT_PUBLIC_TURNSTILE_THEME`
- Client hook: `apps/dashboard/src/hooks/useTurnstile.ts`
- Reusable widget: `apps/dashboard/src/components/Security/Turnstile/TurnstileWidget.tsx`
- Server verify util: `packages/auth/src/utils/turnstile.ts`
- Zod schemas (add the token field): `packages/validations/src/schemas/...`
  - REST routes: add optional `"cf-turnstile-response"`
  - Credentials auth: add optional `turnstileToken`

Backend env:
- `TURNSTILE_ENABLED`, `TURNSTILE_SECRET_KEY`, optional `TURNSTILE_BYPASS_FOR_DEV`, `TURNSTILE_VERIFY_URL`

### B) Client integration patterns
1) Place the widget and wire submit flow in your form component (example):
```tsx
import TurnstileWidget from "@/components/Security/Turnstile/TurnstileWidget"
import { isTurnstileEnabled } from "@/lib/turnstile.client"
import type { TurnstileStatus } from "@/hooks/useTurnstile"

export function NewForm() {
  const enabled = isTurnstileEnabled()
  const executeRef = useRef<() => void>()
  const [status, setStatus] = useState<TurnstileStatus>("idle")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (token?: string) => {
    try {
      setIsLoading(true)
      setError(null)
      // For REST endpoints:
      // await fetch("/api/your-route", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ..., "cf-turnstile-response": token }) })
      // For Credentials sign-in:
      // await signIn("credentials", { ..., turnstileToken: token, redirect: false })
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (enabled) executeRef.current?.()
    else void submit() // fallback if disabled
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* your inputs */}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {enabled && (
        <TurnstileWidget
          execute={executeRef}
          onToken={(t) => void submit(t)}
          onStatusChange={setStatus}
          className="pt-2"
        />
      )}
      <button disabled={isLoading || status === "verifying"}>Submit</button>
    </form>
  )
}
```

2) If the new form uses the shared auth handlers, ensure the handler function accepts a `turnstileToken?: string` parameter and forwards it:
- Example (credentials): `apps/dashboard/src/app/[locale]/(auth)/_hooks/useSignIn.ts` → `handleEmailPasswordSignIn(email, password, turnstileToken)`
- Example (REST): `handlePasswordResetRequest(email, turnstileToken)` and include as `"cf-turnstile-response"` in `fetch` body

### C) Server integration patterns
1) REST API route (verify before performing action):
- Register route: `apps/dashboard/src/app/api/auth/register/route.ts`
- Password reset request: `apps/dashboard/src/app/api/auth/password/reset/route.ts`
- Password reset verify: `apps/dashboard/src/app/api/auth/password/verify/route.ts`

Pattern:
```ts
import { verifyTurnstileToken } from "@package/auth"
// parse with Zod first
const { "cf-turnstile-response": token } = parsed.data as any
const verify = await verifyTurnstileToken({ token })
if (!verify.success) {
  return NextResponse.json({ message: "Verification failed. Please try again." }, { status: 400 })
}
```

2) Credentials provider (NextAuth): `packages/auth/src/auth/authOptions.ts`
- In `CredentialsProvider({ authorize })`, validate using the shared signin schema and call:
```ts
const verifyResult = await verifyTurnstileToken({ token: parsed.data.turnstileToken })
if (!verifyResult.success) return null
```

### D) Validation updates (Zod)
- Add optional token fields:
  - Credentials schema: `packages/validations/src/schemas/auth/signin.schema.ts` → `turnstileToken`
  - REST schemas (e.g., `signup.schema.ts`, `password.schema.ts`) → `"cf-turnstile-response"`

### E) Field names (single source of truth)
- Credentials: `turnstileToken`
- REST: `"cf-turnstile-response"`

These are already used throughout the codebase; mirror them for any new forms/routes.

### F) Optional hardening
- Add rate limiting in front of sensitive routes (utility can live in `packages/utils/src/functions/`)
- For authenticated forms (e.g., update password), Turnstile is optional; enable if you see abuse patterns

### G) tRPC mutation integration (Order, Contract, Farm creation pattern)
For tRPC mutations like order, contract, and farm creation, the pattern is:

1) Frontend form integration:
```tsx
// In OrderPlacement.tsx, ContractCreateForm.tsx, or CreateFarmForm.tsx
const onSubmit = async (data: InputType, turnstileToken?: string) => {
  const submitData = turnstileToken 
    ? { ...data, "cf-turnstile-response": turnstileToken }
    : data
  
  await createMutation.mutateAsync(submitData)
}
```

2) Backend tRPC mutation:
```ts
// In order.router.ts, contract.router.ts, or farm.router.ts
create: protectedProcedure
  .input(inputSchema)
  .mutation(async ({ input, ctx }) => {
    const turnstileToken = input["cf-turnstile-response"]
    if (turnstileToken) {
      const verification = await verifyTurnstileToken({ token: turnstileToken })
      if (!verification.success) {
        throw new Error(verification.errorMessage || "Verification failed. Please try again.")
      }
    }
    
    return service.create({ input, session: ctx.session.user })
  })
```

3) Schema validation:
```ts
// In order.schema.ts, contract.schema.ts, or farm.schema.ts
export const inputSchema = z.object({
  // ... other fields
  "cf-turnstile-response": z.string().optional(),
})
```

### H) Smoke test checklist
- With `NEXT_PUBLIC_TURNSTILE_ENABLED=true` and valid site key:
  - Widget loads and transitions: idle → loading → ready, submit sets verifying
  - Token is included in request: REST as `"cf-turnstile-response"`, credentials as `turnstileToken`, tRPC as `"cf-turnstile-response"`
  - Invalid token returns `{ message: "Verification failed. Please try again." }`
  - Turn `TURNSTILE_BYPASS_FOR_DEV=true` in dev to bypass server verification during local testing
