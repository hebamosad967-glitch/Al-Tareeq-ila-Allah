import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("يسمح حتى الحد ثم يمنع", () => {
    const t = 0;
    const rl = createRateLimiter({ windowMs: 1000, max: 2, now: () => t });
    expect(rl.hit("a").ok).toBe(true);
    expect(rl.hit("a").ok).toBe(true);
    const third = rl.hit("a");
    expect(third.ok).toBe(false);
    expect(third.retryAfterSec).toBe(1);
  });

  it("المفاتيح مستقلة وتتجدد بعد انتهاء النافذة", () => {
    let t = 0;
    const rl = createRateLimiter({ windowMs: 1000, max: 1, now: () => t });
    expect(rl.hit("a").ok).toBe(true);
    expect(rl.hit("b").ok).toBe(true);
    expect(rl.hit("a").ok).toBe(false);
    t = 1001;
    expect(rl.hit("a").ok).toBe(true);
  });

  it("reset يمسح العدّاد", () => {
    const rl = createRateLimiter({ windowMs: 1000, max: 1 });
    rl.hit("a");
    rl.reset("a");
    expect(rl.hit("a").ok).toBe(true);
  });
});

describe("isBlocked", () => {
  it("يحظر بعد الوصول للحد ولا يزوّد العدّاد", () => {
    let t = 0;
    const rl = createRateLimiter({ windowMs: 1000, max: 2, now: () => t });
    expect(rl.isBlocked("a").blocked).toBe(false);
    rl.hit("a");
    rl.hit("a");
    expect(rl.isBlocked("a").blocked).toBe(true);
    t = 1001;
    expect(rl.isBlocked("a").blocked).toBe(false);
  });
});
