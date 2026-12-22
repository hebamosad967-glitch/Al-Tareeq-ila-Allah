import { beforeEach, describe, expect, it, vi } from "vitest";

// لازم يتحدد قبل استيراد env
vi.hoisted(() => {
  process.env.ADMIN_KEY = "test-admin-key";
});

// قاعدة بيانات وهمية تكفي لمسارات الإرسال
vi.mock("./queries/connection", () => ({
  getDb: () => ({
    insert: () => ({ values: () => ({ $returningId: async () => [{ id: 1 }] }) }),
  }),
}));
vi.mock("./ai/service", () => ({
  answerVisitorQuestion: async () => "جواب تجريبي",
  analyzeVision: async () => "تحليل تجريبي",
}));

import { appRouter } from "./router";
import { createContext } from "./context";

function caller(ip: string, adminKey = "") {
  return appRouter.createCaller({
    req: new Request("http://localhost/api/trpc"),
    resHeaders: new Headers(),
    ip,
    adminKey,
  });
}

describe("صلاحيات الأدمن", () => {
  beforeEach(() => vi.useRealTimers());

  it("يفك مفتاح الأدمن العربي من الهيدر المشفر", async () => {
    const key = "مفتاح تجريبي";
    const encodedKey = Buffer.from(key, "utf8").toString("base64url");
    const context = await createContext(
      {
        req: new Request("http://localhost/api/trpc", {
          headers: { "x-admin-key": `utf8-base64url:${encodedKey}` },
        }),
        resHeaders: new Headers(),
        info: undefined,
      },
      "1.2.3.4",
    );

    expect(context.adminKey).toBe(key);
  });

  it("يرفض بدون مفتاح أو بمفتاح غلط", async () => {
    await expect(caller("1.1.1.1").admin.verify()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller("1.1.1.1", "wrong").admin.verify()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("يقبل المفتاح الصحيح من متغير البيئة", async () => {
    await expect(caller("2.2.2.2", "test-admin-key").admin.verify()).resolves.toEqual({ ok: true });
  });

  it("يحظر الـ IP بعد 8 محاولات فاشلة حتى لو المفتاح صحيح", async () => {
    const ip = "3.3.3.3";
    for (let i = 0; i < 8; i++) {
      await expect(caller(ip, "bad").admin.verify()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
    await expect(caller(ip, "test-admin-key").admin.verify()).rejects.toMatchObject({
      code: "TOO_MANY_REQUESTS",
    });
    // IP تاني غير متأثر
    await expect(caller("4.4.4.4", "test-admin-key").admin.verify()).resolves.toEqual({ ok: true });
  });

  it("مسارات الأدمن الأخرى محمية كذلك", async () => {
    await expect(
      caller("5.5.5.5", "x").admin.questions.reply({ id: 1, reply: "مرحبا" }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(
      caller("5.5.5.5", "x").admin.media.createMany({ items: [{ url: "https://a.com/a.jpg" }] }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});

describe("Rate limiting للإرسال العام", () => {
  it("يسمح بـ 6 أسئلة كل 10 دقائق ثم يمنع", async () => {
    const c = caller("9.9.9.9");
    for (let i = 0; i < 6; i++) {
      const r = await c.qa.ask({ question: "سؤال تجريبي رقم " + i });
      expect(r.source).toBe("ai");
    }
    await expect(c.qa.ask({ question: "سؤال زيادة عن الحد" })).rejects.toMatchObject({
      code: "TOO_MANY_REQUESTS",
    });
    // IP آخر غير متأثر
    await expect(caller("9.9.9.8").qa.ask({ question: "سؤال من زائر آخر" })).resolves.toBeTruthy();
  });
});
