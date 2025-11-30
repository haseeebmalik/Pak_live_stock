## ESLint Error Prevention Guide

This guide codifies patterns and constraints to ensure generated code passes the project's ESLint and accessibility rules on first commit. Follow these rules when writing React/TypeScript code in this repository.

### Quick-reference: common ESLint issues and fixes

- [@typescript-eslint/no-unused-vars](#1-typescript-eslintno-unused-vars) — remove unused symbols or prefix with `_`.
- [no-nested-ternary](#2-no-nested-ternary) — replace with if/else or helper.
- [react/no-unescaped-entities](#3-reactno-unescaped-entities) — escape `'`/`"` in text.
- [jsx-a11y/label-has-associated-control](#4-jsx-a11ylabel-has-associated-control) — pair `label` with control.
- [jsx-a11y click handlers](#5-jsx-a11yclick-events-have-key-events-and-jsx-a11yno-static-element-interactions) — use `button` or add role/keyboard.
- [react/jsx-max-depth](#6-reactjsx-max-depth) — extract into subcomponents.
- [max-lines](#7-max-lines) — split files before 500 lines.
- [@typescript-eslint/no-unnecessary-condition](#8-typescript-eslintno-unnecessary-condition) — avoid always-truthy checks.
- [no-case-declarations](#9-no-case-declarations) — wrap `case` bodies in `{}` when declaring.
- [no-console](#10-no-console) — remove or gate; temporary local disable with reason.

Use these anchors in PR descriptions or review comments to quickly reference the fix guidance.

---

## How to use this guide with AI code generation

When asking an AI to generate or edit code in this repository, include the following instructions in your prompt so the AI self-enforces our rules before returning code.

Copy-paste this block at the top of your prompt (adjust scope as needed):

```
Context: This repo enforces strict ESLint and accessibility rules. Do NOT change any configs. Your code must pass lint on first try.

Hard requirements (reject your own output if violated):
- No console.* in committed code. Use toasts/loggers or remove.
- JSX depth ≤ 6. Extract nested UI into child components.
- File length ≤ 500 lines for pages/components. Split into children/hooks.
- No nested ternaries. Use variables or if/else.
- Labels must be associated to controls. Use label htmlFor with input id.
- No unused imports/vars. Prefix intentionally-unused parameters with _.
- Follow import ordering rules and sort props consistently.

Generation rules:
- Prefer composition: move large sections into local components under the same directory.
- Keep accessibility: interactive elements must be keyboard-accessible by default.
- For modals: include aria-modal, role=dialog, labelledby, and close button.
- For dates: avoid hydration mismatches; format deterministically.
- Add clear, explicit types on exported functions and props.

Before returning code, run a mental lint pass against: no-console, jsx-max-depth, max-lines, label-has-associated-control, no-nested-ternary, no-unused-vars, import/order, sort-imports.
```

### Prompt templates

- New component/page request:
```
Build <feature>. Apply the ESLint guide at documentation/helper/errorPreventionEslint.md.
- Keep JSX depth ≤ 6 (extract subcomponents if deeper)
- Keep file ≤ 500 lines (split if needed)
- No console.*
- No nested ternary
- Labels associated with controls
- Explicit exported types
- Deterministic date formatting
Return only changed files. Do not modify configs.
```

- Refactor an existing deep component:
```
Refactor <path/to/file> to satisfy the ESLint guide:
1) Extract deeply nested JSX into <LocalSubComponentX> files in the same folder
2) Remove console.*
3) Fix labels with htmlFor/id
4) Replace nested ternaries
5) Ensure imports are ordered and props sorted
6) Keep file ≤ 500 lines
Return edits only.
```

### Generation checklist (copy for PR descriptions)

- [ ] No console.*
- [ ] JSX depth ≤ 6 (split into children)
- [ ] File ≤ 500 lines (split into children/hooks)
- [ ] No nested ternaries
- [ ] Labels paired with controls
- [ ] No unused imports/vars
- [ ] Import ordering and prop sorting respected
- [ ] Deterministic date formatting in pages/components
- [ ] Accessible interactive elements (buttons, links; role/keyboard if necessary)

### Quick recipes for common patterns

- Extracting a deep card section into a child component:
```tsx
// Parent
<OrderStatusCard status={order.status} offersCount={order.offersCount} />

// Child props should be explicit and minimal
export function OrderStatusCard({ status, offersCount }: { status: OrderStatus; offersCount?: number }) {
  // ...
}
```

- Accessible modal with labelled controls:
```tsx
<Card role="dialog" aria-modal="true" aria-labelledby="dialog-title">
  <CardHeader>
    <CardTitle id="dialog-title">Title</CardTitle>
    <Button aria-label="Close" />
  </CardHeader>
  <label htmlFor={id}>Comments</label>
  <Textarea id={id} />
```

- Deterministic date formatting (avoid hydration mismatches):
```ts
function formatDate(iso?: string): string {
  if (!iso) return 'Not specified'
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: '2-digit' }).format(new Date(iso))
}
```

### Decision rules and thresholds

- If a JSX block would exceed depth 6, extract it into a new component/file colocated with the parent.
- If a page/component approaches 450 lines, proactively extract: UI sections → child components; complex logic → hooks/utilities.
- Prefer readable early returns over deep conditional trees.

### Monorepo lint commands (reference only)

- Root lint: `pnpm lint` (delegates to Turbo tasks per package)
- App-only lint (e.g., dashboard): from `apps/dashboard`, run `pnpm run lint`

Note: Do not change configs to “make lint pass”. Fix code to comply instead.

---

## Concrete before/after examples to avoid common errors

### 1) react/jsx-max-depth (extract subcomponents)

Bad (depth > 6):
```tsx
export function OrderCard() {
  return (
    <div>
      <div>
        <div>
          <div>
            <div>
              <div>
                <span>Too deep</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

Good (extract depth into children):
```tsx
function OrderCardBody() {
  return (
    <div>
      <div>
        <span>Shallow enough</span>
      </div>
    </div>
  )
}

export function OrderCard() {
  return (
    <section>
      <OrderCardBody />
    </section>
  )
}
```

### 2) max-lines (split large files)

Bad (single 800-line page component):
```tsx
// pages/orders/index.tsx // 800+ lines of UI + logic
```

Good (split into local children and hooks):
```tsx
// pages/orders/index.tsx (≤ 500 lines)
import { OrdersHeader } from './components/OrdersHeader'
import { OrdersTable } from './components/OrdersTable'
import { useOrdersQuery } from './hooks/useOrdersQuery'
```

### 3) no-console (remove or gate)

Bad:
```ts
console.log('debug info', data)
```

Good:
```ts
// Use a toast or remove before commit
// toast.success('Saved')
```

If absolutely necessary temporarily:
```ts
// eslint-disable-next-line no-console -- temporary during QA, remove before merge
console.log('debug')
```

### 4) jsx-a11y/label-has-associated-control

Bad:
```tsx
<label>Comments</label>
<Textarea />
```

Good:
```tsx
const commentId = useId()
<label htmlFor={commentId}>Comments</label>
<Textarea id={commentId} />
```

### 5) no-nested-ternary (prefer variables or if/else)

Bad:
```tsx
const label = a ? (b ? 'X' : 'Y') : (c ? 'Z' : 'W')
```

Good:
```tsx
let label = 'W'
if (a) label = b ? 'X' : 'Y'
else if (c) label = 'Z'
```

### 6) Deterministic date formatting (avoid hydration mismatches)

Bad:
```tsx
<time>{new Date(date).toLocaleDateString()}</time>
```

Good:
```ts
function formatDate(iso?: string): string {
  if (!iso) return 'Not specified'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC', year: 'numeric', month: 'long', day: '2-digit',
  }).format(new Date(iso))
}
```

### 7) import/order and react/jsx-sort-props

Bad imports:
```ts
import { z } from 'zod'
import { Card } from '@package/ui/card'
import React from 'react'
```

Good imports:
```ts
import React from 'react'
import { z } from 'zod'

import { Card } from '@package/ui/card'
```

Bad props order:
```tsx
<Button className="w-full" onClick={onSave} variant="outline" disabled={busy}>
  Save
</Button>
```

Good props order (callbacks last, shorthand first):
```tsx
<Button
  className="w-full"
  disabled={busy}
  variant="outline"
  onClick={onSave}
>
  Save
</Button>
```


### 8) no-floating-promises (always handle async)

Bad:
```ts
doSomethingAsync() // Promise ignored
```

Good:
```ts
await doSomethingAsync()
// or explicitly fire-and-forget with intent
void doSomethingAsync()
```

### 9) max-params (prefer options objects)

Bad:
```ts
function createOrder(a: string, b: number, c: boolean, d: Date) {}
```

Good:
```ts
type CreateOrderOptions = { id: string; qty: number; urgent: boolean; when: Date }
function createOrder(opts: CreateOrderOptions) {}
```

### 10) react/function-component-definition (consistent component style)

Prefer named function components with explicit props types for exported components.

Bad:
```tsx
export const Widget = (props) => { return <div /> }
```

Good:
```tsx
type WidgetProps = { title: string }
export function Widget({ title }: WidgetProps) { return <div>{title}</div> }
```

### 11) import/no-default-export (use named exports in libraries)

Bad (library file):
```ts
export default function util() {}
```

Good:
```ts
export function util() {}
```

Exception: Next.js special files like `page.tsx`, `layout.tsx`, etc. may default-export by convention (already allowed via overrides).


### Global hard rules
- **No `any` type**: Always prefer precise types. If unsure, define an interface or a discriminated union. As a last resort, use `unknown` and narrow.
- **Max file size: 500 lines**: Split large components/pages into smaller components, hooks, and utility modules before exceeding 500 lines.
- **No nested ternary expressions**: Replace with if/else blocks or extract logic into helper variables/functions.
- **Limit JSX depth to ≤ 6**: Refactor deep trees into child components; prefer composition over nesting.
- **No unused variables/params/imports**: Delete them or prefix intentionally unused ones with `_`.
- **No unnecessary condition checks**: Do not check always-truthy values; prefer explicit null/undefined guards.
- **No `console` in committed code**: Use a logger, toast, or comments during development; remove before commit.
- **Accessibility first**: Labels must be associated to controls; interactive behavior must be keyboard accessible; avoid non-interactive elements with click handlers.
- **No `case`-block lexical declarations without block braces**: Wrap `case` bodies in braces `{}` when declaring `const`/`let`.
- **Escape quotes in JSX text**: Use HTML entities for `'` and `"` in plain text nodes.

---

### Errors seen and how to avoid them

#### 1) @typescript-eslint/no-unused-vars
Examples:
- `'Clock' is defined but never used`
- `'offers' is assigned a value but never used`
- `'orderId'/_reason/action` defined but never used

Avoidance:
- Remove unused symbols or use them.
- For intentionally unused params, prefix with `_`:
```ts
function handleSubmit(_event: React.FormEvent) {
  // intentionally unused
}
```
- Inline imports only when needed.

#### 2) no-nested-ternary
Avoid deeply nested conditionals in JSX. Prefer extracted variables or early returns:
```tsx
// Bad
const label = a ? (b ? 'X' : 'Y') : (c ? 'Z' : 'W');

// Good
let label = 'W';
if (a) label = b ? 'X' : 'Y';
else if (c) label = 'Z';
```

#### 3) react/no-unescaped-entities
Escape quotes in plain text nodes:
```tsx
// Bad
<p>Don't do this</p>

// Good
<p>Don&apos;t do this</p>
```
Also for double quotes in text nodes: `&quot;`.

#### 4) jsx-a11y/label-has-associated-control
Every `<label>` needs a control via `htmlFor` that matches an input `id`, or contain the input:
```tsx
// Good
<label htmlFor="email">Email</label>
<input id="email" type="email" />
```

#### 5) jsx-a11y/click-events-have-key-events and jsx-a11y/no-static-element-interactions
Avoid putting `onClick` on non-interactive elements without roles/keyboard support:
```tsx
// Bad
<div onClick={onPress}>Open</div>

// Good: use a button
<button type="button" onClick={onPress}>Open</button>

// Or: add role, tabIndex, and keyboard handlers
<div role="button" tabIndex={0} onClick={onPress} onKeyDown={(e) => e.key === 'Enter' && onPress()}>
  Open
</div>
```

#### 6) react/jsx-max-depth
Limit JSX nesting to 6 levels. Extract children into components:
```tsx
// Bad: deeply nested markup in one component

// Good: split into composables
function CardHeader() { /* ... */ }
function CardBody() { /* ... */ }
function CardFooter() { /* ... */ }
```

#### 7) max-lines
Split large files (pages/components > 500 lines) into:
- Smaller presentational components in `components/`
- Custom hooks for logic in `hooks/`
- Utility functions in `utils/`

#### 8) @typescript-eslint/no-unnecessary-condition
Do not check values that are always truthy or always defined. Narrow types instead:
```ts
// Bad
if (Boolean(list)) { /* list is an array type and always truthy */ }

// Good
if (list.length > 0) { /* ... */ }

// Good: null checks when type allows
if (maybeUser != null) { /* ... */ }
```

#### 9) no-case-declarations
Wrap `case` bodies with a block when declaring variables:
```ts
switch (status) {
  case 'ready': {
    const result = compute();
    return result;
  }
}
```

#### 10) no-console
Remove `console.*` in app code. For debugging, use feature-flagged logs or a logger util that is stripped in production. If a console is absolutely needed temporarily, disable the rule locally with a precise comment and remove before commit:
```ts
// eslint-disable-next-line no-console -- temporary during QA, remove before merge
console.log('debug');
```

---

### Additional generation-time constraints
- **TypeScript**
  - Prefer explicit function signatures and return types for exported members.
  - Use discriminated unions and enums for finite state; avoid `string | number` without tags.
  - Narrow `unknown` with type guards; never cast to `any`.

- **React/JSX**
  - Keep components focused: one file per component with clear props; colocate smaller components if total ≤ 500 lines.
  - Avoid inline anonymous functions inside hot paths when possible; extract callbacks with `useCallback` if needed for referential stability.
  - Prefer semantic HTML (`button`, `a`, `ul/li`, `nav`, `header`, `main`, `footer`).
  - Control elements must be keyboard accessible by default.

- **Control flow and readability**
  - Use guard clauses and early returns to avoid deep nesting.
  - Extract complex expressions into well-named variables.
  - Avoid deep conditional rendering; split into subcomponents.

- **Structure and composition**
  - Break pages with many sections into child components housed under a local `components/` folder.
  - Encapsulate repeated UI into reusable components from `packages/ui` where suitable.

---

### Quick checklist before committing
- No `any`; no unused imports/vars/params.
- JSX depth ≤ 6; file lines ≤ 500.
- No nested ternaries; prefer readable if/else or extracted logic.
- No `console.*` calls.
- All labels associated with controls; interactive elements are keyboard accessible.
- No unescaped quotes in JSX text; use `&apos;` and `&quot;`.
- Switch `case` blocks with `const`/`let` are wrapped in `{}`.
- No unnecessary truthiness checks; use precise conditions.

---

### Mapping the reported errors to fixes
- BuyerDashboard.tsx: remove unused imports/vars; replace nested ternaries with if/else or extracted functions.
- OfferCard.tsx / OfferDetails.tsx / CounterOfferPanel.tsx: remove nested ternaries; escape quotes in text nodes.
- NegotiationPanel.tsx: remove or use `action` param; prefix with `_` if intentionally unused.
- OrderActionButtons.tsx: escape quotes; ensure `<label>` pairs with controls; replace clickable `div` with `button` or add role/keyboard.
- OrderPlacement.tsx: remove unused `Textarea`; reduce JSX depth; escape quotes; split file to ≤ 500 lines.
- OrderTrackingHistory.tsx / PriceAnalytics.tsx: remove unnecessary conditions; fix accessibility labels; reduce JSX depth.
- orders/[orderId]/page.tsx: remove unused imports; eliminate `console`; reduce JSX depth; split file to ≤ 500 lines; fix labels.
- orders/[orderId]/tracking/page.tsx and orders/all/page.tsx: remove unnecessary conditions; fix `no-case-declarations`; avoid nested ternaries.
- src/middleware.ts: remove `console` or gate behind env and disable locally if truly necessary.

Adhering to these patterns during code generation will prevent the reported 78 errors and 8 warnings from recurring.

---

### How to tag this guide in PRs

Include targeted links to the exact rule guidance to speed up reviews and fixes:

```md
Ref: ESLint guide
- Unused var fix → documentation/helper/errorPreventionEslint.md#1-typescript-eslintno-unused-vars
- Avoid nested ternary → documentation/helper/errorPreventionEslint.md#2-no-nested-ternary
- Case declarations in switch → documentation/helper/errorPreventionEslint.md#9-no-case-declarations
- Unnecessary condition → documentation/helper/errorPreventionEslint.md#8-typescript-eslintno-unnecessary-condition
```

Optional short tags you can use in commit messages or PR titles:
- [ESLint: no-unused-vars]
- [ESLint: no-nested-ternary]
- [ESLint: no-case-declarations]
- [ESLint: no-unnecessary-condition]

These tags should correspond to the sections above for easy searching and linking.

---

### Import organization: import/order and sort-imports
To pass import-related lint rules, follow these conventions:

- Group order:
  1. Side-effect imports
  2. Node/third-party packages
  3. Aliased packages (`@package/*`)
  4. Absolute app imports (`@/`)
  5. Relative imports (`./`, `../`)

- Within each group:
  - Alphabetize module specifiers
  - Sort named members alphabetically
  - No blank lines inside a group; exactly one blank line between groups

Example:
```ts
import 'reflect-metadata'

import { format } from 'date-fns'
import { Minus, Plus } from 'lucide-react'

import { cn } from '@package/utils'
import { Button } from '@package/ui/button'
import { Card } from '@package/ui/card'

import { something } from '@/lib/something'

import { LocalThing } from './LocalThing'
```

Also: In files like `OrderPlacement.tsx`, ensure named imports such as `{ Minus, Plus }` are alphabetized and `@package/*` imports appear before `date-fns` only if your `import/order` config is set that way; otherwise keep third-party first, then workspace aliases.


