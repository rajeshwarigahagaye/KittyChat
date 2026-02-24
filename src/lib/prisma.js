import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const globalForPrisma = global;

let prisma;

if (!globalForPrisma.prisma) {
  const adapter = new PrismaLibSql({
    url: "file:./dev.db",
  });
  
  prisma = new PrismaClient({ adapter });
  
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
  }
} else {
  prisma = globalForPrisma.prisma;
}

export default prisma;
