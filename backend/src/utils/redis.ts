import Redis from "ioredis";
import { logger } from "./logger.js";

const url = process.env.REDIS_URL;
export const redis = url ? new Redis(url) : null;

redis?.on("error", (e) => logger.warn("Redis error", { e: String(e) }));

export async function cacheGet(key: string): Promise<string | null> {
  if (!redis) return null;
  try { return await redis.get(key); } catch { return null; }
}

export async function cacheSet(key: string, value: string, ttlSeconds: number): Promise<void> {
  if (!redis) return;
  try { await redis.set(key, value, "EX", ttlSeconds); } catch {}
}
