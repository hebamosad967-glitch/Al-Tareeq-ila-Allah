import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

const encodedAdminKeyPrefix = "utf8-base64url:";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  /** عنوان الزائر لأغراض الـ rate limiting */
  ip: string;
  /** المفتاح المُرسل من لوحة الأدمن في الهيدر x-admin-key */
  adminKey: string;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
  ip: string
): Promise<TrpcContext> {
  const headerAdminKey = opts.req.headers.get("x-admin-key") ?? "";
  const adminKey = headerAdminKey.startsWith(encodedAdminKeyPrefix)
    ? Buffer.from(
        headerAdminKey.slice(encodedAdminKeyPrefix.length),
        "base64url",
      ).toString("utf8")
    : headerAdminKey;

  return {
    req: opts.req,
    resHeaders: opts.resHeaders,
    ip,
    adminKey,
  };
}
