import "server-only";

type Entry = { count: number; resetAt: number };
const requests = new Map<string, Entry>();
const maxEntries = 10000;

export function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = requests.get(key);
  if (!entry || entry.resetAt <= now) {
    if (entry) requests.delete(key);
    if (requests.size >= maxEntries) {
      for (const [storedKey, storedEntry] of requests) {
        if (storedEntry.resetAt <= now) requests.delete(storedKey);
      }
      if (requests.size >= maxEntries) return false;
    }
    requests.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}
