// src/lib/prisma.ts — Singleton de PrismaClient
import { PrismaClient } from '@prisma/client';

// Evitar múltiples instancias en hot-reload de desarrollo
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;