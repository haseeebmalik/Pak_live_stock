/** @type {import('next').NextConfig} */
const nextConfig = {
  // Remove i18n config for App Router - it's handled through dynamic routing
  /** Enables hot reloading for local packages without a build step */
  transpilePackages: [
    "@package/auth",
    "@package/api",
    "@package/db",
    "@package/ui",
    "@package/validations",
    "@package/email",
    "@package/utils",
    "@package/tailwind-config",
    "@package/eslint-config",
    "@package/typescript-config",
    "@package/prettier-config",
  ],
  images: {
    remotePatterns: [
      {
        hostname: "lh3.googleusercontent.com",
      },
      {
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },
}

module.exports = nextConfig
