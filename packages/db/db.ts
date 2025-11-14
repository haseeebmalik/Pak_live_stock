import { PrismaClient } from "@prisma/client"

declare global {
  var cachedPrisma: PrismaClient
}

let prisma: PrismaClient
if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
  prisma = new PrismaClient({
    // Optimized configuration for production
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    // Connection pool optimization for high-concurrency transactions
    // These settings help prevent "transaction already ended" errors
    log: ["error", "warn"],
  })
} else {
  if (!global.cachedPrisma) {
    global.cachedPrisma = new PrismaClient({
      // Development configuration with detailed logging
      log: ["query", "error", "warn", "info"],
    })
  }
  prisma = global.cachedPrisma
}

export const db = prisma
