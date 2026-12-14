import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis;

function createResilientPrismaClient() {
  const baseClient = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

  return baseClient.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          const maxRetries = 3;
          for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
              return await query(args);
            } catch (error) {
              const msg = String(error?.message || "");
              const isRetryable =
                error?.code === "P1017" ||
                error?.code === "P1001" ||
                error?.code === "P2024" ||
                msg.includes("Closed") ||
                msg.includes("connection pool") ||
                msg.includes("Server has closed the connection") ||
                msg.includes("Can't reach database server");

              if (!isRetryable || attempt === maxRetries) {
                throw error;
              }

              // Wait for Neon compute / pool to recover, then retry
              await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
            }
          }
        },
      },
    },
  });
}

const prisma = globalForPrisma.prisma ?? createResilientPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;