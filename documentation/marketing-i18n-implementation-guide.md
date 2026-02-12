# Marketing App Internationalization (i18n) - Implementation Plan & Guide

## Overview
This document describes the i18n implementation for the Marketing site, aligned 1:1 with the Dashboard setup for consistency, maintainability, and shared behavior.

- Locale-prefixed URLs: `/{locale}/...` (e.g., `/en/`, `/ur/blog`)
- Locale detection and persistence using `i18next` + browser language detector **backed by `localStorage` and a cookie (`LOCALE_STORAGE_KEY`)**
- Centralized config via `@package/utils` (shared with Dashboard)
- Middleware-enforced locale routing with root redirect to the **preferred locale from cookie** (falling back to `/{defaultLocale}/`)
- Language switcher with URL update and persisted preference (localStorage + cookie, and DB for signed-in users)
- `<html lang>` kept in sync with current locale on the client

Refer also to: `documentation/i18n-implementation-guide.md` (Dashboard).

## Dependencies
Install in `apps/marketing`:

- `i18next`
- `react-i18next`
- `i18next-browser-languagedetector`

## File Structure (Marketing)

```
apps/marketing/
├── public/locales/
│   ├── en/common.json
│   └── ur/common.json
├── src/
│   ├── app/
│   │   ├── [locale]/                # Locale segment
│   │   │   ├── layout.tsx           # Locale wrapper
│   │   │   └── (landing)/...        # Landing routes
│   │   ├── providers.tsx            # Includes I18nextProvider
│   │   └── middleware.ts            # Locale routing
│   ├── components/
│   │   ├── LanguageSwitcher/
│   │   │   ├── LanguageSwitcher.tsx
│   │   │   └── index.ts
│   │   └── Language/HtmlLangSetter.tsx
│   ├── hooks/
│   │   └── useLocale.ts
│   └── lib/
│       ├── i18n.ts                  # i18next init + resources
│       └── locale.ts                # helpers: getLocaleFromPath, etc.
```

## Centralized Config (shared)
From `@package/utils`:
- `SUPPORTED_LOCALES`, `locales`, `defaultLocale`, `LOCALE_STORAGE_KEY`

These are imported in Marketing `i18n.ts` and `locale.ts` to ensure exact alignment with Dashboard.

## Implementation Steps

1) Translations
- Create `public/locales/en/common.json` and `public/locales/ur/common.json`.
- Keep keys aligned with Dashboard (`welcome`, `signin`, `signup`, etc.).

2) i18n initialization (`src/lib/i18n.ts`)
- Initialize `i18next` with `LanguageDetector` and `initReactI18next`.
- Configure `supportedLngs`, `fallbackLng`, and `detection` using `LOCALE_STORAGE_KEY`.

3) Locale utilities (`src/lib/locale.ts`)
- Export `isValidLocale`, `getValidLocale`, `getLocaleFromPath`, `getCurrentLocale`.
- Re-export `SUPPORTED_LOCALES`, `locales`, `defaultLocale`, `LOCALE_STORAGE_KEY`, and `Locale` type from `@package/utils`.

4) Providers (`src/app/providers.tsx`)
- Wrap app with `<I18nextProvider i18n={i18n}>`.
- Add `<HtmlLangSetter />` to sync `<html lang>` with the current locale.

5) Routing structure
- Move Marketing routes under `src/app/[locale]/...`.
- Keep API routes outside the locale segment.

6) Middleware (`src/middleware.ts`)
- Read the `LOCALE_STORAGE_KEY` cookie (e.g. `preferred-locale`) and prefer it when choosing the locale.
- Redirect `/` → `/{preferred-locale}/` when the cookie is present and valid, otherwise `/{defaultLocale}/`.
- If first path segment is not a valid locale, redirect to `/{resolved-locale}{pathname}` where `resolved-locale` comes from the URL if valid, otherwise from the cookie, otherwise `defaultLocale`.
- All marketing routes are public; no auth checks here (unlike Dashboard).

7) Locale switcher (`src/components/LanguageSwitcher/...`)
- Use `useLocale()` hook to get current locale and `changeLocale`.
- Update URL’s first segment and persist locale to **`localStorage[LOCALE_STORAGE_KEY]` and the `preferred-locale` cookie**.
- Call `api.user.setPreferredLocale` so that when a **logged-in user** changes language on the marketing site, their `preferredLocale` in the **database** is also updated (Dashboard and Marketing stay in sync).

8) Navbar and links
- Build links using `getLocaleFromPath(usePathname())` to ensure locale-aware links.
- Example: `/en/blog`, `/ur/docs`.

## Best Practices & Parity With Dashboard
- Use shared constants from `@package/utils` to avoid drift.
- Derive locale from the URL path first, then fall back to `localStorage`/defaults.
- Keep routing strictly locale-prefixed and enforce via middleware.
- Ensure `I18nextProvider` wraps the UI so `useTranslation()` works everywhere.
- Keep translations minimal and consistent across apps.

## How To Add A New Language
1) Update `SUPPORTED_LOCALES` in `@package/utils`.
2) Add translation files under `apps/marketing/public/locales/<lng>/common.json`.
3) Import resources in `apps/marketing/src/lib/i18n.ts` and extend `resources`.
4) The new language will appear automatically in the LanguageSwitcher (if you extend the switcher logic or render a list from `SUPPORTED_LOCALES`).

## Testing Checklist
- Visiting `/` redirects to `/{preferred-locale}/` when the cookie is set and valid, otherwise to `/{defaultLocale}/`.
- Visiting `/xx/...` (invalid prefix) redirects to `/{resolved-locale}/xx/...` where `resolved-locale` is derived from URL, then cookie, then `defaultLocale`.
- Switching languages updates URL first segment and persists preference to **localStorage, cookie, and (for authenticated users) the database via `setPreferredLocale`**.
- `useTranslation()` renders correct strings for both locales.
- Navbar/Desktop/Mobile links include the correct locale prefix.
- `<html lang>` reflects the current locale (inspect DOM after navigation).

## Troubleshooting
- "changeLanguage is not a function": ensure `I18nextProvider` wraps providers and `i18n` is initialized.
- Unexpected redirects: verify `middleware.ts` matcher excludes assets and API routes.
- Missing translations: check `public/locales/<lng>/common.json` paths and imports in `i18n.ts`.

## Notes
- Marketing middleware is intentionally simpler than Dashboard’s (no auth gates).
- Keep both guides (Dashboard + Marketing) in sync when evolving i18n to avoid drift.
