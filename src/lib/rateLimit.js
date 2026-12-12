const rateStore = new Map();

/**
 * Simple sliding-window rate limiter for auth and sensitive endpoints.
 * @param {string} key - Unique identifier (e.g. "login:127.0.0.1")
 * @param {number} limit - Max allowed requests in window
 * @param {number} windowMs - Window duration in milliseconds
 */
export function checkRateLimit(key, limit = 10, windowMs = 15 * 60 * 1000) {
  const now = Date.now();
  const record = rateStore.get(key);

  if (!record || now > record.resetAt) {
    rateStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSec: 0 };
  }

  if (record.count >= limit) {
    const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  record.count += 1;
  return { allowed: true, remaining: limit - record.count, retryAfterSec: 0 };
}

export function getClientIp(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}