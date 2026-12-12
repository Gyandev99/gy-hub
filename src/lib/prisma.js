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
          const maxRetries = 2;
          for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
              return await query(args);
            } catch (error) {
              const msg = String(error?.message || "");
              const isClosedConnection =
                error?.code === "P1017" ||
                error?.code === "P1001" ||
                msg.includes("Closed") ||
                msg.includes("Server has closed the connection") ||
                msg.includes("Can't reach database server");

              if (!isClosedConnection || attempt === maxRetries) {
                throw error;
              }

              // Wait 400ms for Neon compute to wake up, then retry
              await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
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