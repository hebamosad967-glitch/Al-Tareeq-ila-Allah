import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  boolean,
  int,
  index,
} from "drizzle-orm/mysql-core";

/**
 * أسئلة الزوار العامة.
 * - aiAnswer: الرد الآلي (قد يكون فارغاً لو تعطل الـ AI)
 * - adminReply: رد هبة اليدوي (يُعرض بجانب الرد الآلي أو بمفرده)
 */
export const questions = mysqlTable(
  "questions",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 80 }).notNull().default("زائر"),
    question: text("question").notNull(),
    aiAnswer: text("ai_answer"),
    adminReply: text("admin_reply"),
    adminRepliedAt: timestamp("admin_replied_at"),
    status: mysqlEnum("status", ["answered", "pending"])
      .notNull()
      .default("answered"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  t => [index("questions_status_created_idx").on(t.status, t.createdAt)]
);

/**
 * الرؤى: إما رؤيا أرسلها زائر (isGuideVision = false) مع تحليل الـ AI،
 * أو «رؤيا دليل الطريق» ينشرها الأدمن مباشرة (isGuideVision = true).
 */
export const visions = mysqlTable(
  "visions",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 80 }).notNull().default("زائر"),
    /** عنوان اختياري — يُستخدم في رؤى دليل الطريق */
    title: varchar("title", { length: 200 }),
    vision: text("vision").notNull(),
    analysis: text("analysis"),
    adminReply: text("admin_reply"),
    adminRepliedAt: timestamp("admin_replied_at"),
    isGuideVision: boolean("is_guide_vision").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  t => [index("visions_guide_created_idx").on(t.isGuideVision, t.createdAt)]
);

/** معرض الصور والفيديوهات — روابط فقط، مع ترتيب يدوي وترقيم للصفحات */
export const mediaItems = mysqlTable(
  "media_items",
  {
    id: serial("id").primaryKey(),
    type: mysqlEnum("type", ["image", "video"]).notNull(),
    url: varchar("url", { length: 1000 }).notNull(),
    title: varchar("title", { length: 200 }),
    description: text("description"),
    sortOrder: int("sort_order").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  t => [
    index("media_type_sort_idx").on(t.type, t.sortOrder, t.createdAt),
    index("media_sort_idx").on(t.sortOrder, t.createdAt),
  ]
);

export type Question = typeof questions.$inferSelect;
export type Vision = typeof visions.$inferSelect;
export type MediaItem = typeof mediaItems.$inferSelect;
