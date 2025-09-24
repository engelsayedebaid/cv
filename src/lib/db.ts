import { PrismaClient } from '@prisma/client'

// Ensure DATABASE_URL is available
if (!process.env.DATABASE_URL) {
  // Fallback to direct MongoDB connection string
  process.env.DATABASE_URL = "mongodb+srv://engelsayedebaid_db_user:lmhTxMTD4rebSHZw@cluster0.rolmxz8.mongodb.net/cv-management?retryWrites=true&w=majority"
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
