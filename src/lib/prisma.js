import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = global;

let prisma;

if (!globalForPrisma.prisma) {
  const url = process.env.DATABASE_URL?.trim() || "file:./dev.db";
  const authToken = process.env.DATABASE_AUTH_TOKEN?.trim()
    || process.env.TURSO_AUTH_TOKEN?.trim();
  const adapter = new PrismaLibSql(
    { url, ...(authToken ? { authToken } : {}) },
  );
  
  prisma = new PrismaClient({ adapter });
  
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
  }
} else {
  prisma = globalForPrisma.prisma;
}

export default prisma;
