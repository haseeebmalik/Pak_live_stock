/** @type {import('next').NextConfig} */
const nextConfig = {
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
