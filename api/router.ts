import { z } from "zod";
import { and, asc, count, desc, eq } from "drizzle-orm";
import { createRouter, publicQuery, submitProcedure } from "./middleware";
import { getDb } from "./queries/connection";
import { mediaItems, questions, visions } from "../db/schema";
import { answerVisitorQuestion, analyzeVision } from "./ai/service";
import { AiUnavailable, ContentRejected, AiTransient } from "./ai/ai-client";
import { adminRouter } from "./admin";
import { pageInput, pageResult } from "./lib/pagination";

function aiErrorMessage(err: unknown): string {
  if (err instanceof AiUnavailable)
    return "رصيد الذكاء الاصطناعي للموقع نفد حالياً — سيصل سؤالك إلى هبة وتجيب عنه شخصياً بإذن الله.";
  if (err instanceof ContentRejected)
    return "تعذّر قبول الصياغة — فضلاً أعد صياغة سؤالك بكلمات أوضح.";
  if (err instanceof AiTransient)
    return "الخدمة مشغولة لحظياً — سؤالك محفوظ وستجيب عنه هبة شخصياً.";
  return "تعذّر توليد الإجابة الآن — سؤالك محفوظ وستجيب عنه هبة شخصياً.";
}

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),

  qa: createRouter({
    /** إرسال سؤال عام — يجيب الذكاء الاصطناعي فوراً، وعند التعذر يُحفظ لتجيب هبة شخصياً */
    ask: submitProcedure
      .input(
        z.object({
          name: z.string().trim().max(80).optional(),
          question: z.string().trim().min(5).max(2000),
        })
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const name = input.name || "زائر";
        try {
          const aiAnswer = await answerVisitorQuestion(input.question);
          const [row] = await db
            .insert(questions)
            .values({
              name,
              question: input.question,
              aiAnswer,
              status: "answered",
            })
            .$returningId();
          return { id: row.id, answer: aiAnswer, source: "ai" as const };
        } catch (err) {
          const [row] = await db
            .insert(questions)
            .values({ name, question: input.question, status: "pending" })
            .$returningId();
          return {
            id: row.id,
            answer: aiErrorMessage(err),
            source: "pending" as const,
          };
        }
      }),

    /** أحدث الأسئلة المجابة (آلياً أو من هبة) — للعرض العام */
    recent: publicQuery
      .input(pageInput(12, 50).optional())
      .query(async ({ input }) => {
        const db = getDb();
        const limit = input?.limit ?? 12;
        const offset = input?.offset ?? 0;
        const where = eq(questions.status, "answered");
        const [{ n }] = await db
          .select({ n: count() })
          .from(questions)
          .where(where);
        const items = await db
          .select()
          .from(questions)
          .where(where)
          .orderBy(desc(questions.createdAt), desc(questions.id))
          .limit(limit)
          .offset(offset);
        return pageResult(items, n, offset);
      }),
  }),

  visions: createRouter({
    /** استقبال رؤيا من الزوار وتحليلها بالذكاء الاصطناعي */
    submit: submitProcedure
      .input(
        z.object({
          name: z.string().trim().max(80).optional(),
          vision: z.string().trim().min(10).max(4000),
        })
      )
      .mutation(async ({ input }) => {
        const db = getDb();
        const name = input.name || "زائر";
        try {
          const analysis = await analyzeVision(input.vision);
          const [row] = await db
            .insert(visions)
            .values({ name, vision: input.vision, analysis })
            .$returningId();
          return { id: row.id, analysis, source: "ai" as const };
        } catch (err) {
          const [row] = await db
            .insert(visions)
            .values({ name, vision: input.vision })
            .$returningId();
          return {
            id: row.id,
            analysis: aiErrorMessage(err),
            source: "pending" as const,
          };
        }
      }),

    /** أحدث رؤى الزوار (بدون رؤى دليل الطريق) — للعرض العام */
    recent: publicQuery
      .input(pageInput(9, 50).optional())
      .query(async ({ input }) => {
        const db = getDb();
        const limit = input?.limit ?? 9;
        const offset = input?.offset ?? 0;
        const where = eq(visions.isGuideVision, false);
        const [{ n }] = await db
          .select({ n: count() })
          .from(visions)
          .where(where);
        const items = await db
          .select()
          .from(visions)
          .where(where)
          .orderBy(desc(visions.createdAt), desc(visions.id))
          .limit(limit)
          .offset(offset);
        return pageResult(items, n, offset);
      }),
  }),

  /** «رؤى دليل الطريق» المنشورة من إدارة الموقع */
  guide: createRouter({
    list: publicQuery
      .input(pageInput(6, 30).optional())
      .query(async ({ input }) => {
        const db = getDb();
        const limit = input?.limit ?? 6;
        const offset = input?.offset ?? 0;
        const where = eq(visions.isGuideVision, true);
        const [{ n }] = await db
          .select({ n: count() })
          .from(visions)
          .where(where);
        const items = await db
          .select({
            id: visions.id,
            title: visions.title,
            vision: visions.vision,
            createdAt: visions.createdAt,
          })
          .from(visions)
          .where(where)
          .orderBy(desc(visions.createdAt), desc(visions.id))
          .limit(limit)
          .offset(offset);
        return pageResult(items, n, offset);
      }),
  }),

  /** معرض الصور والفيديوهات — ترقيم بـ limit و offset */
  media: createRouter({
    list: publicQuery
      .input(
        pageInput(24, 60)
          .extend({ type: z.enum(["image", "video"]).optional() })
          .optional()
      )
      .query(async ({ input }) => {
        const db = getDb();
        const limit = input?.limit ?? 24;
        const offset = input?.offset ?? 0;
        const where = input?.type
          ? and(eq(mediaItems.type, input.type))
          : undefined;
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
          .limit(limit)
          .offset(offset);
        return pageResult(items, n, offset);
      }),
  }),

  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
