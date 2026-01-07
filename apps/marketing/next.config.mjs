/* eslint-disable import/no-default-export */
import createMDX from "fumadocs-mdx/config"

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Configure `pageExtensions` to include markdown and MDX files
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  /** Enables hot reloading for local packages without a build step */
  transpilePackages: [
    "@package/auth",
    "@package/db",
    "@package/api",
    "@package/validations",
    "@package/ui",
    "@package/email",
    "@package/utils",
    "@package/tailwind-config",
    "@package/eslint-config",
    "@package/typescript-config",
    "@package/prettier-config",
  ],
  // Ensure Prisma binaries are properly handled in serverless environments
  experimental: {
    serverComponentsExternalPackages: ["@prisma/client"],
  },
}

const withMDX = createMDX()

// Merge MDX config with Next.js config
export default withMDX(nextConfig)
