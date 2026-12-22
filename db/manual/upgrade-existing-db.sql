-- ترقية قاعدة بيانات موجودة مسبقاً (فيها جدولا questions و visions بالشكل القديم).
-- لو قاعدتك جديدة وفاضية استخدمي: npm run db:migrate  (الملف في db/migrations)

ALTER TABLE `questions`
  CHANGE COLUMN `hiba_answer` `admin_reply` text NULL,
  ADD COLUMN `admin_replied_at` timestamp NULL AFTER `admin_reply`;
-- الردود اليدوية القديمة تأخذ تاريخ إنشاء السؤال كتاريخ تقريبي
UPDATE `questions` SET `admin_replied_at` = `created_at` WHERE `admin_reply` IS NOT NULL;

ALTER TABLE `visions`
  ADD COLUMN `title` varchar(200) NULL AFTER `name`,
  ADD COLUMN `admin_reply` text NULL AFTER `analysis`,
  ADD COLUMN `admin_replied_at` timestamp NULL AFTER `admin_reply`,
  ADD COLUMN `is_guide_vision` boolean NOT NULL DEFAULT false AFTER `admin_replied_at`;

CREATE INDEX `questions_status_created_idx` ON `questions` (`status`, `created_at`);
CREATE INDEX `visions_guide_created_idx` ON `visions` (`is_guide_vision`, `created_at`);

CREATE TABLE `media_items` (
  `id` serial AUTO_INCREMENT NOT NULL,
  `type` enum('image','video') NOT NULL,
  `url` varchar(1000) NOT NULL,
  `title` varchar(200),
  `description` text,
  `sort_order` int NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `media_items_id` PRIMARY KEY(`id`)
);
CREATE INDEX `media_type_sort_idx` ON `media_items` (`type`, `sort_order`, `created_at`);
CREATE INDEX `media_sort_idx` ON `media_items` (`sort_order`, `created_at`);
