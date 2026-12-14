import { NextRequest, NextResponse } from "next/server";

interface BucketState {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, BucketState>();
let lastCleanupAt = Date.now();

function cleanupExpired(now: number) {
  if (now - lastCleanupAt < 60_000 && buckets.size < 2000) return;
  lastCleanupAt = now;
  buckets.forEach((entry, key) => {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  });
}

export function getClientRateLimitKey(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function enforceRateLimit(
  request: NextRequest,
  options: {
    namespace: string;
    limit: number;
    windowMs: number;
    message?: string;
  }
): NextResponse | null {
  const now = Date.now();
  cleanupExpired(now);

  const ip = getClientRateLimitKey(request);
  const key = `${options.namespace}:${ip}`;
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + options.windowMs });
    return null;
  }

  if (current.count >= options.limit) {
    const retryAfter = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    return NextResponse.json(
      {
        error:
          options.message ||
          "تم تجاوز الحد المسموح من الطلبات مؤقتاً. يرجى المحاولة بعد قليل.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
        },
      }
    );
  }

  current.count += 1;
  return null;
}
