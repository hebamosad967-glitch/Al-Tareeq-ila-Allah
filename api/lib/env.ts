import { config } from "dotenv";
import { resolve } from "node:path";

config({
  path: [resolve(process.cwd(), ".env"), resolve(process.cwd(), "..", ".env")],
});

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  appId: required("APP_ID"),
  appSecret: required("APP_SECRET"),
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),
  /** مفتاح دخول لوحة هبة — يُقرأ من البيئة ولا يُكتب في الكود */
  adminKey: required("ADMIN_KEY"),
  /** لو السيرفر خلف proxy/CDN نثق في آخر قيمة في X-Forwarded-For لتحديد IP الزائر */
  trustProxy: process.env.TRUST_PROXY !== "false",
};
