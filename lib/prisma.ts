import { PrismaClient } from "@prisma/client";

/**
 * `next build` prerenders pages in one worker per CPU core, and each worker's
 * client would open its own full connection pool — enough to exceed the
 * database's connection limit. During the build, keep each pool small.
 */
function buildTimeUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url || process.env.NEXT_PHASE !== "phase-production-build") return undefined;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}connection_limit=2&pool_timeout=60`;
}

const prismaClientSingleton = () => {
  const datasourceUrl = buildTimeUrl();
  return new PrismaClient(datasourceUrl ? { datasourceUrl } : undefined);
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

const prisma = globalThis.prisma ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prisma = prisma;
