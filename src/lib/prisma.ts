// src/lib/prisma.ts — Singleton de PrismaClient para evitar múltiples instancias en dev
import { PrismaClient } from '../generated/prisma/client'; // Ruta relativa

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
