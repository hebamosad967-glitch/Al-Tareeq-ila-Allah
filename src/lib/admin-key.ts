/** مفتاح لوحة الأدمن يُحفظ في sessionStorage فقط (يختفي بإغلاق التبويب) */
export const ADMIN_KEY_STORAGE = "admin-key";

export function getAdminKey(): string {
  try {
    return sessionStorage.getItem(ADMIN_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}
export function setAdminKey(key: string) {
  try {
    if (key) sessionStorage.setItem(ADMIN_KEY_STORAGE, key);
    else sessionStorage.removeItem(ADMIN_KEY_STORAGE);
  } catch {
    /* التخزين غير متاح — المفتاح يبقى في الذاكرة فقط */
  }
}
