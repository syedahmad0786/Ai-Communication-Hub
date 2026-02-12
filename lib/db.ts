import { PrismaClient } from '@prisma/client'

/**
 * Singleton pattern for Prisma Client
 * Ensures only one instance of PrismaClient is created across the application
 * This prevents connection pool exhaustion in development with hot reloads
 */
const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma
