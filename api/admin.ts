import { z } from "zod";
import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  type SQL,
} from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { adminProcedure, createRouter } from "./middleware";
import { getDb } from "./queries/connection";
import { mediaItems, questions, visions } from "../db/schema";
import { detectMediaType, isSafeHttpUrl } from "../contracts/media";
import { pageInput, pageResult } from "./lib/pagination";

const urlField = z
  .string()
  .trim()
  .max(1000)
  .refine(isSafeHttpUrl, "الرابط لازم يبدأ بـ http:// أو https://");

/** رد هبة: نص فارغ = حذف الرد اليدوي */
const replyInput = z.object({
  id: z.number().int(),
  reply: z.string().trim().max(5000),
});

const questionsAdmin = createRouter({
  list: adminProcedure
    .input(
      pageInput(20, 100).extend({
        filter: z.enum(["all", "pending", "noReply", "replied"]).default("all"),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const where: SQL | undefined =
        input.filter === "pending"
          ? eq(questions.status, "pending")
          : input.filter === "noReply"
            ? isNull(questions.adminReply)
            : input.filter === "replied"
              ? isNotNull(questions.adminReply)
              : undefined;
      const [{ n }] = await db
        .select({ n: count() })
        .from(questions)
        .where(where);
      const items = await db
        .select()
        .from(questions)
        .where(where)
        .orderBy(desc(questions.createdAt), desc(questions.id))
        .limit(input.limit)
        .offset(input.offset);
      return pageResult(items, n, input.offset);
    }),

  /** رد أو تعديل رد على أي سؤال (معلّق أو مجاب بالـ AI) */
  reply: adminProcedure.input(replyInput).mutation(async ({ input }) => {
    const db = getDb();
    const [q] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, input.id))
      .limit(1);
    if (!q)
      throw new TRPCError({ code: "NOT_FOUND", message: "السؤال غير موجود" });
    const has = input.reply.length > 0;
    await db
      .update(questions)
      .set({
        adminReply: has ? input.reply : null,
        adminRepliedAt: has ? new Date() : null,
        // السؤال يبقى معلّقاً فقط لو مفيش أي رد (آلي أو يدوي)
        status: has || q.aiAnswer ? "answered" : "pending",
      })
      .where(eq(questions.id, input.id));
    return { ok: true };
  }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      await getDb().delete(questions).where(eq(questions.id, input.id));
      return { ok: true };
    }),
});

const visitorVisions = eq(visions.isGuideVision, false);

const visionsAdmin = createRouter({
  /** رؤى الزوار فقط (رؤى دليل الطريق لها قسم مستقل) */
  list: adminProcedure
    .input(
      pageInput(20, 100).extend({
        filter: z.enum(["all", "noReply", "replied"]).default("all"),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const where =
        input.filter === "noReply"
          ? and(visitorVisions, isNull(visions.adminReply))
          : input.filter === "replied"
            ? and(visitorVisions, isNotNull(visions.adminReply))
            : visitorVisions;
      const [{ n }] = await db
        .select({ n: count() })
        .from(visions)
        .where(where);
      const items = await db
        .select()
        .from(visions)
        .where(where)
        .orderBy(desc(visions.createdAt), desc(visions.id))
        .limit(input.limit)
        .offset(input.offset);
      return pageResult(items, n, input.offset);
    }),

  reply: adminProcedure.input(replyInput).mutation(async ({ input }) => {
    const db = getDb();
    const has = input.reply.length > 0;
    await db
      .update(visions)
      .set({
        adminReply: has ? input.reply : null,
        adminRepliedAt: has ? new Date() : null,
      })
      .where(and(eq(visions.id, input.id), visitorVisions));
    return { ok: true };
  }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      await getDb()
        .delete(visions)
        .where(and(eq(visions.id, input.id), visitorVisions));
      return { ok: true };
    }),
});

const guideFields = {
  title: z.string().trim().min(1).max(200),
  vision: z.string().trim().min(10).max(8000),
};

/** إدارة «رؤى دليل الطريق» — تُنشر مباشرة في الصفحة الرئيسية */
const guideAdmin = createRouter({
  list: adminProcedure.input(pageInput(20, 100)).query(async ({ input }) => {
    const db = getDb();
    const where = eq(visions.isGuideVision, true);
    const [{ n }] = await db.select({ n: count() }).from(visions).where(where);
    const items = await db
      .select()
      .from(visions)
      .where(where)
      .orderBy(desc(visions.createdAt), desc(visions.id))
      .limit(input.limit)
      .offset(input.offset);
    return pageResult(items, n, input.offset);
  }),

  create: adminProcedure
    .input(z.object(guideFields))
    .mutation(async ({ input }) => {
      const [row] = await getDb()
        .insert(visions)
        .values({
          name: "دليل الطريق",
          title: input.title,
          vision: input.vision,
          isGuideVision: true,
        })
        .$returningId();
      return { id: row.id };
    }),

  update: adminProcedure
    .input(z.object({ id: z.number().int(), ...guideFields }))
    .mutation(async ({ input }) => {
      await getDb()
        .update(visions)
        .set({ title: input.title, vision: input.vision })
        .where(and(eq(visions.id, input.id), eq(visions.isGuideVision, true)));
      return { ok: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      await getDb()
        .delete(visions)
        .where(and(eq(visions.id, input.id), eq(visions.isGuideVision, true)));
      return { ok: true };
    }),
});

const mediaItemInput = z.object({
  url: urlField,
  type: z.enum(["image", "video"]).optional(),
  title: z.string().trim().max(200).optional(),
  description: z.string().trim().max(2000).optional(),
});

const mediaAdmin = createRouter({
  list: adminProcedure
    .input(
      pageInput(30, 100).extend({ type: z.enum(["image", "video"]).optional() })
    )
    .query(async ({ input }) => {
      const db = getDb();
      const where = input.type ? eq(mediaItems.type, input.type) : undefined;
      const [{ n }] = await db
        .select({ n: count() })
        .from(mediaItems)
        .where(where);
      const items = await db
        .select()
        .from(mediaItems)
        .where(where)
        .orderBy(
          asc(mediaItems.sortOrder),
          desc(mediaItems.createdAt),
          desc(mediaItems.id)
        )
        .limit(input.limit)
        .offset(input.offset);
      return pageResult(items, n, input.offset);
    }),

  /**
   * إضافة روابط بكميات كبيرة (حتى 200 في المرة).
   * النوع يُستنتج من الرابط؛ لو مش واضح يُستخدم defaultType.
   */
  createMany: adminProcedure
    .input(
      z.object({
        items: z.array(mediaItemInput).min(1).max(200),
        defaultType: z.enum(["image", "video"]).default("image"),
      })
    )
    .mutation(async ({ input }) => {
      const values = input.items.map(it => ({
        url: it.url,
        type: it.type ?? detectMediaType(it.url) ?? input.defaultType,
        title: it.title || null,
        description: it.description || null,
      }));
      await getDb().insert(mediaItems).values(values);
      return { added: values.length };
    }),

  update: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        url: urlField.optional(),
        type: z.enum(["image", "video"]).optional(),
        title: z.string().trim().max(200).nullable().optional(),
        description: z.string().trim().max(2000).nullable().optional(),
        sortOrder: z.number().int().min(-100000).max(100000).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...patch } = input;
      const set = Object.fromEntries(
        Object.entries(patch).filter(([, v]) => v !== undefined)
      );
      if (Object.keys(set).length === 0) return { ok: true };
      await getDb().update(mediaItems).set(set).where(eq(mediaItems.id, id));
      return { ok: true };
    }),

  delete: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      await getDb().delete(mediaItems).where(eq(mediaItems.id, input.id));
      return { ok: true };
    }),

  deleteMany: adminProcedure
    .input(z.object({ ids: z.array(z.number().int()).min(1).max(200) }))
    .mutation(async ({ input }) => {
      await getDb().delete(mediaItems).where(inArray(mediaItems.id, input.ids));
      return { deleted: input.ids.length };
    }),
});

export const adminRouter = createRouter({
  /** للتحقق من المفتاح عند الدخول للوحة */
  verify: adminProcedure.query(() => ({ ok: true })),
  questions: questionsAdmin,
  visions: visionsAdmin,
  guide: guideAdmin,
  media: mediaAdmin,
});
