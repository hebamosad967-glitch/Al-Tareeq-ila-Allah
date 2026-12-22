import { trpc } from "@/providers/trpc";
import Reveal from "@/components/Reveal";
import AdminReplyBox from "@/components/AdminReplyBox";
import { usePaged } from "@/hooks/use-paged";

/** لوحة الأسئلة المجابة علناً — إلهام متجدد من أسئلة الناس */
export default function QABoard() {
  const utils = trpc.useUtils();
  const recent = usePaged(["qa", "recent"], offset =>
    utils.client.qa.recent.query({ limit: 8, offset })
  );

  const items = recent.items;
  if (recent.isSuccess && items.length === 0) return null;

  return (
    <section id="board" className="relative pb-24 sm:pb-28 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <h3 className="font-display text-2xl sm:text-3xl text-center text-[#fdf6e3]">
            من أسئلة الناس وأجوبتها
          </h3>
        </Reveal>
        <div className="mt-8 space-y-4">
          {recent.isLoading &&
            [0, 1, 2].map(i => (
              <div
                key={i}
                className="h-24 rounded-2xl bg-white/5 border border-white/10 animate-pulse"
              />
            ))}
          {items.map((q, i) => (
            <Reveal key={q.id} delay={i * 60}>
              <details
                className="rounded-2xl px-6 py-5 group"
                style={{
                  border: "1px solid rgba(255,255,255,0.09)",
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 min-h-[44px]">
                  <span className="text-white/85 text-sm sm:text-base leading-relaxed">
                    <span className="text-[#e8c97a] font-display">
                      {q.name}
                    </span>
                    {" يسأل: "}
                    {q.question}
                  </span>
                  <span className="shrink-0 text-[#e8c97a] transition-transform duration-300 group-open:rotate-180">
                    <svg
                      viewBox="0 0 24 24"
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        d="m6 9 6 6 6-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </summary>
                <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                  {q.aiAnswer && (
                    <div>
                      <p className="text-[11px] tracking-[0.2em] text-white/40 mb-1.5">
                        جواب دليل الطريق · ذكاء اصطناعي
                      </p>
                      <p className="text-white/70 leading-loose text-sm whitespace-pre-line">
                        {q.aiAnswer}
                      </p>
                    </div>
                  )}
                  {q.adminReply && (
                    <AdminReplyBox
                      reply={q.adminReply}
                      repliedAt={q.adminRepliedAt}
                    />
                  )}
                </div>
              </details>
            </Reveal>
          ))}
        </div>
        {recent.hasNextPage && (
          <div className="mt-8 text-center">
            <button
              onClick={() => recent.fetchNextPage()}
              disabled={recent.isFetchingNextPage}
              className="min-h-[48px] px-8 rounded-full border border-[#e8c97a]/40 text-[#f4e3b8] text-sm hover:bg-[#e8c97a]/10 transition-colors disabled:opacity-50"
            >
              {recent.isFetchingNextPage ? "جارٍ التحميل…" : "عرض المزيد"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
