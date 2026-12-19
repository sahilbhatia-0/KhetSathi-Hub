import type { NextFunction, Request, Response } from "express";
import { getAuth } from "@clerk/express";

interface Bucket {
  count: number;
  resetAt: number;
}

const MAX_BUCKETS = 10_000;

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  keyPrefix: string;
  message?: string;
}) {
  const buckets = new Map<string, Bucket>();

  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) {
        buckets.delete(key);
      }
    }
  }, Math.min(options.windowMs, 5 * 60_000));
  cleanupInterval.unref?.();

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    let identifier = req.ip || req.socket?.remoteAddress || "unknown";

    try {
      if (process.env.CLERK_SECRET_KEY) {
        const userId = getAuth(req)?.userId;
        if (userId) {
          identifier = `clerk:${userId}`;
        }
      }
    } catch {
      // Fallback to IP when auth context is unavailable
    }

    const key = `${options.keyPrefix}:${identifier}`;
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      if (buckets.size >= MAX_BUCKETS) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey) buckets.delete(oldestKey);
      }
      bucket = { count: 1, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    } else {
      bucket.count += 1;
    }

    const remaining = Math.max(0, options.max - bucket.count);
    res.setHeader("RateLimit-Limit", String(options.max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil(bucket.resetAt / 1000)));

    if (bucket.count > options.max) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({
        error:
          options.message ??
          "Too many requests. Please wait a moment and try again.",
      });
      return;
    }

    next();
  };
}
