import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import Reveal from "@/components/Reveal";
import AdminReplyBox from "@/components/AdminReplyBox";
import { usePaged } from "@/hooks/use-paged";

export default function VisionsSection() {
  const [name, setName] = useState("");
  const [vision, setVision] = useState("");
  const [result, setResult] = useState<{
    analysis: string;
    pending: boolean;
  } | null>(null);

  const utils = trpc.useUtils();
  const queryClient = useQueryClient();
  const recent = usePaged(["visions", "recent"], offset =>
    utils.client.visions.recent.query({ limit: 6, offset })
  );
  const submit = trpc.visions.submit.useMutation({
    onSuccess: res => {
      setResult({ analysis: res.analysis, pending: res.source === "pending" });
      setVision("");
      utils.visions.recent.invalidate();
      queryClient.invalidateQueries({ queryKey: ["visions", "recent"] });
    },
  });

  const canSend = vision.trim().length >= 10 && !submit.isPending;

  return (
    <section id="visions" className="relative py-24 sm:py-28 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">
            شارك رؤياك
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3]">
            مِرآة الرؤى
          </h2>
          <p className="mt-4 text-center text-white/60 text-sm sm:text-base leading-loose max-w-xl mx-auto">
            رأيتَ رؤيا أو حلماً يؤرقك أو يُبشرك؟ اكتبه هنا وسيحلّله «دليل
            الطريق» بالذكاء الاصطناعي تأويلاً رمزياً متأملاً يُلهمك الطريق.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <div
            className="mt-10 rounded-3xl p-6 sm:p-8"
            style={{
              border: "1px solid rgba(232,201,122,0.2)",
              background: "rgba(255,255,255,0.03)",
              backdropFilter: "blur(10px)",
            }}
          >
            <form
              onSubmit={e => {
                e.preventDefault();
                if (canSend)
                  submit.mutate({
                    name: name.trim() || undefined,
                    vision: vision.trim(),
                  });
              }}
              className="space-y-3"
            >
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="اسمك (اختياري — يظهر مع الرؤيا)"
                maxLength={80}
                className="w-full min-h-[48px] rounded-full bg-white/5 border border-white/10 px-5 text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none focus:border-[#e8c97a]/50"
              />
              <textarea
                value={vision}
                onChange={e => setVision(e.target.value)}
                placeholder="اكتب رؤياك بتفاصيلها: ماذا رأيت؟ ما الألوان والأصوات والمشاعر؟ (10 أحرف على الأقل)"
                maxLength={4000}
                rows={5}
                className="w-full rounded-3xl bg-white/5 border border-white/10 px-5 py-4 text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none focus:border-[#e8c97a]/50 resize-y leading-loose"
              />
              <button
                type="submit"
                disabled={!canSend}
                className="w-full min-h-[52px] rounded-full bg-[#e8c97a] text-[#101a3f] font-semibold text-sm sm:text-base hover:bg-[#f4e3b8] transition-colors disabled:opacity-40 shadow-[0_0_34px_rgba(232,201,122,0.25)]"
              >
                {submit.isPending
                  ? "يُتأمَّل في رؤياك…"
                  : "أرسل الرؤيا للتحليل"}
              </button>
            </form>

            {submit.isError && !submit.isPending && (
              <p className="mt-4 text-center text-sm text-red-300">
                {submit.error.data?.code === "TOO_MANY_REQUESTS"
                  ? submit.error.message
                  : "تعذّر إرسال الرؤيا الآن — حاول بعد لحظات."}
              </p>
            )}

            {submit.isPending && (
              <div className="mt-6 flex items-center justify-center gap-2 text-white/60 text-sm">
                {[0, 1, 2].map(d => (
                  <span
                    key={d}
                    className="w-2 h-2 rounded-full bg-[#e8c97a] animate-bounce"
                    style={{ animationDelay: `${d * 150}ms` }}
                  />
                ))}
              </div>
            )}

            {result && !submit.isPending && (
              <div className="mt-6 rounded-2xl p-6 bg-[#e8c97a]/5 border border-[#e8c97a]/25">
                <p className="text-[#e8c97a] text-xs tracking-[0.25em] mb-3">
                  تحليل الرؤيا
                </p>
                <p className="text-white/85 leading-loose text-sm sm:text-[15px] whitespace-pre-line">
                  {result.analysis}
                </p>
                {result.pending && (
                  <p className="mt-3 text-[11px] text-[#e8c97a]/80">
                    — رؤياك محفوظة وقد تتأملها هبة شخصياً لاحقاً
                  </p>
                )}
              </div>
            )}
          </div>
        </Reveal>

        {/* recent visions */}
        <Reveal delay={200}>
          <h3 className="mt-14 font-display text-2xl sm:text-3xl text-center text-[#fdf6e3]">
            من رؤى الزوار
          </h3>
        </Reveal>
        <div className="mt-8 space-y-4">
          {recent.items
            .filter(v => v.analysis || v.adminReply)
            .map((v, i) => (
              <Reveal key={v.id} delay={i * 60}>
                <details
                  className="rounded-2xl px-6 py-5 group"
                  style={{
                    border: "1px solid rgba(255,255,255,0.09)",
                    background: "rgba(255,255,255,0.02)",
                  }}
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-4 min-h-[44px]">
                    <span className="text-white/85 text-sm sm:text-base leading-relaxed line-clamp-2">
                      <span className="text-[#e8c97a] font-display">
                        {v.name}
                      </span>
                      {" — "}
                      {v.vision}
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
                    {v.analysis && (
                      <div>
                        <p className="text-[11px] tracking-[0.2em] text-white/40 mb-1.5">
                          تحليل دليل الطريق · ذكاء اصطناعي
                        </p>
                        <p className="text-white/70 leading-loose text-sm whitespace-pre-line">
                          {v.analysis}
                        </p>
                      </div>
                    )}
                    {v.adminReply && (
                      <AdminReplyBox
                        reply={v.adminReply}
                        repliedAt={v.adminRepliedAt}
                      />
                    )}
                  </div>
                </details>
              </Reveal>
            ))}
          {recent.isSuccess &&
            recent.items.filter(v => v.analysis || v.adminReply).length ===
              0 && (
              <p className="text-center text-white/40 text-sm">
                كن أول من يشارك رؤياه…
              </p>
            )}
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
