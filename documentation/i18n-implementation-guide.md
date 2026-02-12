# Internationalization (i18n) Implementation Guide

## 📋 Overview

This document outlines the complete i18n implementation for the VitoFarms dashboard application, supporting English and Urdu languages with dynamic routing and user preferences.

## 🎯 What We Implemented

### ✅ Complete Features:
- **Dynamic Locale Routing**: `/en/dashboard`, `/ur/signin`, etc.
- **Language Switcher**: Dropdown in header for instant language switching
- **Persistent Preferences**: Uses `localStorage` **and a cookie (`LOCALE_STORAGE_KEY`)**, plus a `preferredLocale` column in the **user database** for signed-in users
- **Fallback System**: Defaults to English if language not supported
- **Clean Architecture**: Centralized configuration + app-level i18n provider

## 📁 File Structure

```
pak_live_stock/
├── packages/utils/src/constants/
│   └── locale.ts                          # 🎯 Central locale configuration
├── apps/dashboard/
│   ├── public/locales/
│   │   ├── en/common.json                 # 🇺🇸 English translations
│   │   └── ur/common.json                 # 🇵🇰 Urdu translations
│   ├── src/
│   │   ├── app/
│   │   │   ├── [locale]/                  # 🌐 Dynamic locale routing
│   │   │   │   ├── layout.tsx             # 📄 Locale layout wrapper
│   │   │   │   ├── (auth)/                # 🔐 Auth pages group
│   │   │   │   │   ├── signin/page.tsx    # 🏠 /en/signin, /ur/signin
│   │   │   │   │   ├── signup/page.tsx    # 📝 /en/signup, /ur/signup
│   │   │   │   │   └── onboarding/        # 🚀 Onboarding flow
│   │   │   │   └── (dashboard)/           # 📊 Dashboard pages group
│   │   │   │       ├── page.tsx           # 🏠 /en/, /ur/
│   │   │   │       ├── profile/           # 👤 Profile pages
│   │   │   │       ├── billing/           # 💳 Billing pages
│   │   │   │       └── admin/             # ⚙️ Admin pages
│   │   │   └── providers.tsx              # 🔧 I18nextProvider setup
│   │   ├── components/
│   │   │   └── LanguageSwitcher/          # 🔄 Language dropdown component
│   │   ├── hooks/
│   │   │   └── useLocale.ts               # 🎣 Locale management hook
│   │   ├── lib/
│   │   │   ├── i18n.ts                    # ⚙️ i18next configuration (init + resources)
│   │   │   └── locale.ts                  # 🛠️ Locale utilities (helpers + type re-exports)
│   │   └── middleware.ts                  # 🚦 Route protection + locale handling
```

## 🔧 Core Components

### 1. **Central Configuration** (`packages/utils/src/constants/locale.ts`)
```typescript
// Centralized locale configuration
export const SUPPORTED_LOCALES = {
  en: 'English',
  ur: 'اردو'
} as const

export const locales = Object.keys(SUPPORTED_LOCALES) as Array<keyof typeof SUPPORTED_LOCALES>
export type Locale = keyof typeof SUPPORTED_LOCALES
export const defaultLocale: Locale = 'en'
export const LOCALE_STORAGE_KEY = 'preferred-locale'
```

### 2. **Translation Files** (Dashboard app)
- `apps/dashboard/public/locales/en/common.json` - English translations
- `apps/dashboard/public/locales/ur/common.json` - Urdu translations

### 3. **Language Switcher** (`src/components/LanguageSwitcher/`)
- Dropdown component in dashboard header
- Automatically updates URL and saves preference
- Dynamically loads supported languages

### 4. **Locale Hook** (`src/hooks/useLocale.ts`)
```typescript
const { locale, changeLocale } = useLocale()
```

### 5. **Middleware** (`apps/dashboard/src/middleware.ts`)
- Reads the `LOCALE_STORAGE_KEY` cookie (e.g. `preferred-locale`) and prefers it when choosing a locale for root and non-prefixed routes
- Redirects `/` → `/{preferred-locale}/` when the cookie is present and valid, otherwise `/{defaultLocale}/`
- Ensures first path segment is a valid locale from `locales` (falling back to the preferred-locale cookie, then `defaultLocale`)
- Public/protected route patterns with auth checks via NextAuth
- Preserves query and hash in redirects

### 6. **Persistence & DB Sync**
- `I18nLocaleSync` sets `i18n.language` from the URL locale and writes that locale into both `localStorage[LOCALE_STORAGE_KEY]` and a `preferred-locale` cookie so **Dashboard and Marketing** share the same last-used locale.
- `useLocale().changeLocale` updates the URL, `localStorage`, and the `preferred-locale` cookie.
- `LanguageSwitcher` in the dashboard also calls `api.user.setPreferredLocale` so the **user’s `preferredLocale` in the database stays in sync** with what is stored in the browser. 

## 🎨 Updated Routing Structure

### Before:
```
/dashboard
/auth/signin
/auth/signup
```

### After:
```
/en/dashboard     # English dashboard
/ur/dashboard     # Urdu dashboard
/en/signin        # English sign in
/ur/signin        # Urdu sign in
/en/signup        # English sign up
/ur/signup        # Urdu sign up
```

## 📝 How to Use Translations

### In Components (with provider):
```tsx
import { useTranslation } from 'react-i18next'

function MyComponent() {
  const { t } = useTranslation()
  
  return (
    <div>
      <h1>{t('welcome')}</h1>      {/* "Welcome" or "خوش آمدید" */}
      <button>{t('signin')}</button> {/* "Sign In" or "سائن ان" */}
    </div>
  )
}
```

### With the Language Switcher:
### App Providers (Dashboard)
`apps/dashboard/src/app/providers.tsx` wraps the app with `I18nextProvider`:
```tsx
<I18nextProvider i18n={i18n}>{children}</I18nextProvider>
```
```tsx
import { LanguageSwitcher } from '@/components/LanguageSwitcher'

function Header() {
  return (
    <header>
      <LanguageSwitcher />  {/* Dropdown with English/Urdu */}
    </header>
  )
}
```

## 🚀 How to Add New Languages

### Step 1: Update Central Configuration
```typescript
// packages/utils/src/constants/locale.ts
export const SUPPORTED_LOCALES = {
  en: 'English',
  ur: 'اردو',
  ar: 'العربية',  // ← Add new language
  hi: 'हिन्दी'     // ← Add another language
} as const
```

### Step 2: Create Translation Files (Dashboard app)
```bash
# Create new translation files
apps/dashboard/public/locales/ar/common.json
apps/dashboard/public/locales/hi/common.json
```

### Step 3: Add Translations
```json
// apps/dashboard/public/locales/ar/common.json
{
  "welcome": "مرحبا",
  "signin": "تسجيل الدخول",
  "signup": "إنشاء حساب",
  // ... more translations
}
```

### Step 4: Update i18n Configuration (resources)
```typescript
// apps/dashboard/src/lib/i18n.ts
import commonAr from "../../public/locales/ar/common.json"
import commonHi from "../../public/locales/hi/common.json"

const resources = {
  en: { common: commonEn },
  ur: { common: commonUr },
  ar: { common: commonAr },  // ← Add new resources
  hi: { common: commonHi }   // ← Add new resources
}
```

**That's it!** The language will automatically appear in the LanguageSwitcher dropdown.

## 📝 How to Add New Translations

### Step 1: Add to English File
```json
// apps/dashboard/public/locales/en/common.json
{
  "welcome": "Welcome",
  "newFeature": "New Feature",     // ← Add new key
  "saveChanges": "Save Changes"    // ← Add another key
}
```

### Step 2: Add to All Other Languages
```json
// apps/dashboard/public/locales/ur/common.json
{
  "welcome": "خوش آمدید",
  "newFeature": "نئی خصوصیت",       // ← Translate new key
  "saveChanges": "تبدیلیاں محفوظ کریں"  // ← Translate another key
}
```

### Step 3: Use in Components
```tsx
function MyComponent() {
  const { t } = useTranslation()
  
  return (
    <div>
      <h2>{t('newFeature')}</h2>
      <button>{t('saveChanges')}</button>
    </div>
  )
}
```

## 🔧 Technical Implementation Details

### Dependencies Used:
```json
{
  "i18next": "^25.4.0",
  "i18next-browser-languagedetector": "^8.2.0",
  "react-i18next": "^15.7.0"
}
```

### Key Files
1. `apps/dashboard/src/lib/i18n.ts` - i18next init and resources
2. `apps/dashboard/src/middleware.ts` - Locale detection and routing
3. `apps/dashboard/src/app/providers.tsx` - App providers with `I18nextProvider`
4. `apps/dashboard/src/lib/locale.ts` - Locale helpers and type re-exports

### Route Groups Used:
- `(auth)` - Groups authentication pages without affecting URL
- `(dashboard)` - Groups dashboard pages without affecting URL

## 🎯 Future Enhancements

### Recommended Additions:
1. **Namespace Support**: Separate translations by feature
   ```
   /locales/en/
   ├── common.json      # Common UI elements
   ├── dashboard.json   # Dashboard specific
   ├── auth.json        # Authentication pages
   └── admin.json       # Admin panel
   ```

2. **Pluralization Support**: Handle singular/plural forms
3. **Number/Date Formatting**: Locale-specific formatting
4. **RTL Support**: Right-to-left layout for Arabic/Urdu
5. **Translation Management**: Integration with translation services

### Performance Optimizations:
1. **Lazy Loading**: Load translations on demand
2. **Translation Caching**: Cache translations in service worker
3. **Bundle Splitting**: Separate translation bundles per language

## 🐛 Troubleshooting

### Common Issues:

**1. "i18n.changeLanguage is not a function"**
- ✅ Fixed: Ensure `I18nextProvider` wraps the app (`apps/dashboard/src/app/providers.tsx`)

**2. "Cannot find module 'common.json'"**
- ✅ Fixed: Ensure files exist under `apps/dashboard/public/locales/<lng>/common.json`

**3. "Next.js dynamic route error"**
- ✅ Fixed: Use app router `[locale]` segment with route groups

**4. "Middleware not working"**
- ✅ Fixed: `config.matcher` excludes static assets and allows localized auth/root routes

## 📊 Current Translation Keys

### Available Translations:
- `welcome` - Welcome message
- `signin` - Sign in button
- `signup` - Sign up button  
- `dashboard` - Dashboard title
- `profile` - Profile link
- `settings` - Settings link
- `logout` - Logout button
- `language` - Language label
- `english` - English language name
- `urdu` - Urdu language name

## ✨ Summary

This i18n implementation provides:
- ✅ **Scalable**: Easy to add new languages
- ✅ **Maintainable**: Centralized configuration
- ✅ **User-Friendly**: Persistent language preferences
- ✅ **SEO-Friendly**: Locale-specific URLs
- ✅ **Performance**: Client-side language switching
- ✅ **Flexible**: Support for complex translation scenarios

The implementation follows Next.js 14 App Router best practices and provides a solid foundation for multilingual support in the VitoFarms application.


