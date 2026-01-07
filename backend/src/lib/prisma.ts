import { PrismaClient } from '@prisma/client';

// Prevent multiple instances in development (hot reload)
const globalForPrisma = global as unknown as { prisma: PrismaClient; keepAliveInterval?: ReturnType<typeof setInterval> };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Warm up connection pool on import (runs once at server start)
// This prevents cold start latency on first request
async function warmupConnection() {
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    console.log(`[Prisma] ✅ Connection warmed up in ${Date.now() - start}ms`);
  } catch (error) {
    console.error('[Prisma] ❌ Connection warmup failed:', error);
  }
}

// Keep connection alive with periodic pings (every 30 seconds)
// This prevents Supabase pooler from closing idle connections
function startKeepAlive() {
  if (globalForPrisma.keepAliveInterval) return; // Already running

  globalForPrisma.keepAliveInterval = setInterval(async () => {
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      console.error('[Prisma] Keep-alive ping failed:', error);
    }
  }, 30000); // Every 30 seconds
}

// Run warmup and start keep-alive
warmupConnection().then(() => startKeepAlive());

// Handle graceful shutdown
process.on('beforeExit', async () => {
  if (globalForPrisma.keepAliveInterval) {
    clearInterval(globalForPrisma.keepAliveInterval);
  }
  await prisma.$disconnect();
});
