import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

// Assign to global in all environments to prevent connection exhaustion in Vercel Serverless
globalForPrisma.prisma = prisma
