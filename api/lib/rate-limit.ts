/**
 * Rate limiter بسيط داخل الذاكرة (نافذة ثابتة لكل مفتاح).
 * مناسب لنسخة سيرفر واحدة؛ لو اتعمل scale لأكتر من نسخة لازم Redis.
 */
export interface RateLimiter {
  /** يسجّل محاولة؛ ok=false معناها تجاوز الحد */
  hit(key: string): { ok: boolean; retryAfterSec: number };
  /** هل المفتاح وصل للحد (من غير ما يزوّد العدّاد)؟ */
  isBlocked(key: string): { blocked: boolean; retryAfterSec: number };
  /** يمسح العدّاد لمفتاح معيّن (مثلاً بعد دخول ناجح) */
  reset(key: string): void;
}

export function createRateLimiter(opts: {
  windowMs: number;
  max: number;
  now?: () => number;
}): RateLimiter {
  const now = opts.now ?? Date.now;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  // تنظيف دوري حتى لا تكبر الذاكرة
  const timer = setInterval(
    () => {
      const t = now();
      for (const [k, b] of buckets) if (b.resetAt <= t) buckets.delete(k);
    },
    Math.max(opts.windowMs, 60_000)
  );
  timer.unref?.();

  return {
    hit(key) {
      const t = now();
      let b = buckets.get(key);
      if (!b || b.resetAt <= t) {
        b = { count: 0, resetAt: t + opts.windowMs };
        buckets.set(key, b);
      }
      b.count += 1;
      const ok = b.count <= opts.max;
      return { ok, retryAfterSec: ok ? 0 : Math.ceil((b.resetAt - t) / 1000) };
    },
    isBlocked(key) {
      const t = now();
      const b = buckets.get(key);
      if (!b || b.resetAt <= t || b.count < opts.max)
        return { blocked: false, retryAfterSec: 0 };
      return {
        blocked: true,
        retryAfterSec: Math.ceil((b.resetAt - t) / 1000),
      };
    },
    reset(key) {
      buckets.delete(key);
    },
  };
}
