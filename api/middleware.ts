import { initTRPC, TRPCError } from "@trpc/server";
import { createHash, timingSafeEqual } from "node:crypto";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { env } from "./lib/env";
import { createRateLimiter, type RateLimiter } from "./lib/rate-limit";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const createRouter = t.router;

function limitBy(name: string, limiter: RateLimiter, message: string) {
  return t.middleware(({ ctx, next }) => {
    const r = limiter.hit(`${name}:${ctx.ip}`);
    if (!r.ok) {
      throw new TRPCError({
        code: "TOO_MANY_REQUESTS",
        message: `${message} (حاولي بعد ${r.retryAfterSec} ثانية)`,
      });
    }
    return next();
  });
}

/** كل الـ endpoints العامة: 120 طلب/دقيقة لكل IP */
const generalLimiter = createRateLimiter({ windowMs: 60_000, max: 120 });
export const publicQuery = t.procedure.use(
  limitBy("general", generalLimiter, "طلبات كثيرة جداً")
);

/** إرسال الأسئلة والرؤى (تستهلك رصيد الـ AI): 6 كل 10 دقائق، و20 كل ساعة */
const submitShort = createRateLimiter({ windowMs: 10 * 60_000, max: 6 });
const submitLong = createRateLimiter({ windowMs: 60 * 60_000, max: 20 });
export const submitProcedure = publicQuery
  .use(
    limitBy(
      "submit10m",
      submitShort,
      "أرسلتَ عدداً كبيراً من الرسائل خلال وقت قصير"
    )
  )
  .use(
    limitBy("submit1h", submitLong, "تجاوزتَ الحد المسموح للإرسال في الساعة")
  );

/** محاولات الدخول الفاشلة للأدمن: 8 كل 15 دقيقة لكل IP */
const adminFailures = createRateLimiter({ windowMs: 15 * 60_000, max: 8 });
/** طلبات الأدمن عموماً (بعد نجاح الدخول) */
const adminGeneral = createRateLimiter({ windowMs: 60_000, max: 300 });

function sha(s: string) {
  return createHash("sha256").update(s).digest();
}

function keyMatches(given: string): boolean {
  if (!env.adminKey) return false;
  return timingSafeEqual(sha(given), sha(env.adminKey));
}

/** كل مسارات الأدمن: تتحقق من x-admin-key وتحدّ المحاولات الفاشلة */
export const adminProcedure = t.procedure.use(({ ctx, next }) => {
  if (!env.adminKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "لوحة الأدمن غير مفعّلة: لم يتم ضبط ADMIN_KEY على الخادم.",
    });
  }
  const failKey = `adminfail:${ctx.ip}`;
  // لو الـ IP محظور مؤقتاً نرفض حتى لو المفتاح صحيح (يمنع التخمين أثناء الحظر)
  const blocked = adminFailures.isBlocked(failKey);
  if (blocked.blocked) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: `محاولات دخول كثيرة — حاولي بعد ${Math.ceil(blocked.retryAfterSec / 60)} دقيقة`,
    });
  }
  if (!keyMatches(ctx.adminKey)) {
    adminFailures.hit(failKey);
    throw new TRPCError({ code: "UNAUTHORIZED", message: "مفتاح غير صحيح" });
  }
  const g = adminGeneral.hit(`admin:${ctx.ip}`);
  if (!g.ok) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "طلبات كثيرة جداً",
    });
  }
  return next();
});
