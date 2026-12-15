import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

// Cache di semua environment agar warm invocation (serverless/dev) tidak
// membuat instance PrismaClient baru dan membuka koneksi ekstra ke pooler.
globalForPrisma.prisma = prisma;
