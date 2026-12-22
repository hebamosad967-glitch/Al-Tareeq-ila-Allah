import { z } from "zod";

/** مدخلات الترقيم المشتركة: limit و offset */
export function pageInput(defaultLimit: number, maxLimit: number) {
  return z.object({
    limit: z.number().int().min(1).max(maxLimit).default(defaultLimit),
    offset: z.number().int().min(0).default(0),
  });
}

export function pageResult<T>(items: T[], total: number, offset: number) {
  return { items, total, hasMore: offset + items.length < total };
}
