import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Prisma 7 requires a driver adapter; PrismaPg pools connections via node-pg.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

// Reuse the client across HMR reloads in dev to avoid connection exhaustion.
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
