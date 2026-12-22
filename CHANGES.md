# ملخص التحديثات

## قبل التشغيل
1. انسخي `.env.example` إلى `.env` واملئي القيم، وأهمها **`ADMIN_KEY`** (مفتاح لوحة `/admin`، لم يعد مكتوباً في الكود).
   القديم `hiba-nour-2026` كان ظاهراً في الكود فاعتبريه مكشوفاً وغيّريه.
2. قاعدة جديدة: `npm run db:migrate` (أو `db:push`).
   قاعدة موجودة بالشكل القديم: شغّلي `db/manual/upgrade-existing-db.sql`.
3. `npm install` ثم `npm run dev` للتجربة، أو `npm run build && npm start` للإنتاج.

## قاعدة البيانات (`db/schema.ts`)
- `questions`: `hibaAnswer` أصبح `adminReply` + `adminRepliedAt` (الرد الآلي `aiAnswer` كما هو).
- `visions`: `adminReply`, `adminRepliedAt`, `isGuideVision`, `title`.
- جدول جديد `media_items` (type, url, title, description, sortOrder, createdAt) مع indexes للترقيم.

## الـ API (`api/`)
- `api/admin.ts` (جديد): كل مسارات الأدمن تحت `admin.*`، وتتحقق من الهيدر `x-admin-key`.
  - `questions` / `visions`: `list` (بفلاتر وترقيم) و`reply` (رد/تعديل/حذف الرد على أي عنصر) و`delete`.
  - `guide`: `list/create/update/delete` لرؤى دليل الطريق.
  - `media`: `list/createMany (حتى 200 رابط)/update/delete/deleteMany`.
- العام: `guide.list` و`media.list` (`limit` + `offset`)، و`qa.recent` و`visions.recent` أصبحت ترقيماً أيضاً
  وتُرجع `{ items, total, hasMore }`. `visions.recent` لا تعرض رؤى الدليل.
- الأمان: `ADMIN_KEY` من البيئة (مقارنة constant-time)، حظر IP بعد 8 محاولات دخول فاشلة/15 دقيقة،
  Rate limiting: 120 طلب/دقيقة عام، وإرسال الأسئلة/الرؤى 6 كل 10 دقائق و20 كل ساعة لكل IP،
  وروابط الوسائط تقبل http/https فقط. الـ limiter داخل الذاكرة (نسخة سيرفر واحدة).
  لو الموقع خلف proxy اتركي `TRUST_PROXY=true`.

## الواجهة
- الرئيسية: قسم «رؤى دليل الطريق» (`#guide`) وقسم «معرض النور» (`#gallery`) بشبكة متجاوبة وزر «عرض المزيد»
  ومشغّل مدمج (يوتيوب/فيميو iframe، وملفات mp4/webm بـ `<video>`)، وعرض رد هبة مميّزاً في «سؤال وجواب» و«مرآة الرؤى».
- `/admin`: 4 تبويبات (الأسئلة، رؤى الزوار، رؤى دليل الطريق، المعرض) وزر «رد / تعديل الرد» لكل عنصر.

## ملاحظات
- المعرض يعمل بـ **روابط** (لا رفع ملفات) كما في المتطلبات؛ ارفعي الملفات على استضافة/CDN وضعي الروابط.
- الاختبارات: `npm test` (الأمان والـ rate limit وأدوات الوسائط).
