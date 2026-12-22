import { trpc } from "@/providers/trpc";
import { usePaged } from "@/hooks/use-paged";
import Reveal from "@/components/Reveal";

/** رؤى دليل الطريق — رؤى تنشرها إدارة الموقع مباشرة */
export default function GuideVisions() {
  const utils = trpc.useUtils();
  const list = usePaged(["guide", "list"], offset =>
    utils.client.guide.list.query({ limit: 6, offset })
  );

  return (
    <section id="guide" className="relative py-24 sm:py-28 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">
            من إدارة الموقع
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3]">
            رؤى دليل الطريق
          </h2>
          <p className="mt-4 text-center text-white/60 text-sm sm:text-base leading-loose max-w-xl mx-auto">
            رؤى ينشرها «دليل الطريق» ليستضيء بها كل سالك — تُضاف تباعاً.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {list.isLoading &&
            [0, 1].map(i => (
              <div
                key={i}
                className="h-48 rounded-3xl bg-white/5 border border-white/10 animate-pulse"
              />
            ))}

          {list.items.map((v, i) => (
            <Reveal key={v.id} delay={(i % 2) * 80}>
              <article
                className="h-full rounded-3xl p-6 sm:p-7"
                style={{
                  border: "1px solid rgba(232,201,122,0.28)",
                  background:
                    "linear-gradient(160deg, rgba(232,201,122,0.08), rgba(255,255,255,0.02))",
                }}
              >
                <h3 className="font-display text-xl sm:text-2xl text-[#f4e3b8] leading-relaxed">
                  {v.title}
                </h3>
                <p className="mt-3 text-white/75 text-sm sm:text-[15px] leading-loose whitespace-pre-line">
                  {v.vision}
                </p>
                <p className="mt-4 text-[11px] text-white/35">
                  {new Date(v.createdAt).toLocaleDateString("ar-EG", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {list.isSuccess && list.items.length === 0 && (
          <p className="mt-10 text-center text-white/40 text-sm">
            ستُنشر رؤى دليل الطريق هنا قريباً بإذن الله.
          </p>
        )}
        {list.isError && (
          <p className="mt-10 text-center text-white/40 text-sm">
            تعذّر تحميل الرؤى الآن.
          </p>
        )}

        {list.hasNextPage && (
          <div className="mt-10 text-center">
            <button
              onClick={() => list.fetchNextPage()}
              disabled={list.isFetchingNextPage}
              className="min-h-[48px] px-8 rounded-full border border-[#e8c97a]/40 text-[#f4e3b8] text-sm hover:bg-[#e8c97a]/10 transition-colors disabled:opacity-50"
            >
              {list.isFetchingNextPage
                ? "جارٍ التحميل…"
                : `عرض المزيد (${list.items.length} من ${list.total})`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
