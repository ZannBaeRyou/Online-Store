type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export async function rateLimit(
  key: string,
  max: number,
  windowSec: number,
  now: () => number = Date.now,
): Promise<boolean> {
  const ts = now();
  const current = buckets.get(key);
  if (!current || ts >= current.resetAt) {
    buckets.set(key, { count: 1, resetAt: ts + windowSec * 1000 });
    return true;
  }
  if (current.count >= max) {
    return false;
  }
  current.count += 1;
  return true;
}
