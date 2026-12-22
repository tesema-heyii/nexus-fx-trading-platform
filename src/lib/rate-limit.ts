import { AppError } from "@/lib/errors";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

/** Per-process fallback. Production deployments should inject a shared atomic store. */
export function enforceRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
) {
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    if (buckets.size >= 10_000) {
      for (const [bucketKey, bucket] of buckets)
        if (bucket.resetAt <= now) buckets.delete(bucketKey);
    }
    if (buckets.size >= 10_000)
      throw new AppError("RATE_LIMITED", "Too many request sources.", 429);
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  if (current.count >= limit)
    throw new AppError(
      "RATE_LIMITED",
      "Too many requests. Try again shortly.",
      429,
    );
  current.count += 1;
}

export function requestAddress(request: Request) {
  return (
    request.headers
      .get("x-forwarded-for")
      ?.split(",")[0]
      ?.trim()
      .slice(0, 80) || "unknown"
  );
}
