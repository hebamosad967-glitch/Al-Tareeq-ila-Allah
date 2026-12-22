import type { Context } from "hono";
import type { HttpBindings } from "@hono/node-server";
import { env } from "./env";

/** يحدد IP الزائر: آخر قيمة في X-Forwarded-For (أضافها أقرب proxy) أو عنوان الـ socket */
export function getClientIp(c: Context<{ Bindings: HttpBindings }>): string {
  if (env.trustProxy) {
    const xff = c.req.header("x-forwarded-for");
    if (xff) {
      const last = xff
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
        .pop();
      if (last) return last;
    }
    const real = c.req.header("x-real-ip");
    if (real) return real;
  }
  return c.env?.incoming?.socket?.remoteAddress ?? "local";
}
