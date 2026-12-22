import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import { suggestedQuestions } from "@/data/content";
import Reveal from "@/components/Reveal";

interface Msg {
  role: "user" | "guide";
  text: string;
  pending?: boolean;
}

export default function QASection() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "guide",
      text: "أهلاً بك في «سؤال وجواب» — مساحة مفتوحة للجميع. اسأل ما شئت عن الرؤى والرموز، عن أعباء الحياة والتعافي، عن السكينة واليقين؛ يجيبك «دليل الطريق» بالذكاء الاصطناعي فوراً، وقد تضيف هبة جوابها الشخصي لاحقاً.",
    },
  ]);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const queryClient = useQueryClient();
  const askMutation = trpc.qa.ask.useMutation({
    onSuccess: res => {
      setMessages(m => [
        ...m,
        { role: "guide", text: res.answer, pending: res.source === "pending" },
      ]);
      queryClient.invalidateQueries({ queryKey: ["qa", "recent"] });
    },
    onError: e => {
      // رسالة الـ rate limit مكتوبة بالعربي من الخادم فنعرضها كما هي
      const text =
        e.data?.code === "TOO_MANY_REQUESTS"
          ? e.message
          : "تعذّر إرسال سؤالك الآن — حاول مرة أخرى بعد لحظات.";
      setMessages(m => [...m, { role: "guide", text, pending: true }]);
    },
  });

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, askMutation.isPending]);

  const ask = (q: string) => {
    const question = q.trim();
    if (!question || askMutation.isPending) return;
    setMessages(m => [...m, { role: "user", text: question }]);
    setInput("");
    askMutation.mutate({ name: name.trim() || undefined, question });
  };

  return (
    <section id="qa" className="relative py-24 sm:py-28 px-4 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">
            للجميع · اسأل فأجيب
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3]">
            سؤالٌ وجواب
          </h2>
          <p className="mt-4 text-center text-white/60 text-sm sm:text-base leading-loose">
            اطرح سؤالك وسيجيبك «دليل الطريق» بالذكاء الاصطناعي فوراً — والأسئلة
            التي تتعذر إجابتها تصل إلى هبة فتجيب عنها شخصياً.
          </p>
        </Reveal>

        <Reveal delay={120}>
          <div
            className="mt-10 rounded-3xl overflow-hidden flex flex-col"
            style={{
              border: "1px solid rgba(232,201,122,0.2)",
              background: "rgba(7,11,29,0.6)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 24px 80px rgba(0,0,0,0.45)",
            }}
          >
            <div
              ref={listRef}
              className="h-[380px] sm:h-[430px] overflow-y-auto px-4 sm:px-6 py-6 space-y-4"
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  className="flex justify-start"
                  style={{
                    flexDirection: m.role === "user" ? "row-reverse" : "row",
                  }}
                >
                  <div
                    className="max-w-[85%] rounded-2xl px-5 py-3.5 leading-loose text-sm sm:text-[15px] whitespace-pre-line"
                    style={
                      m.role === "user"
                        ? {
                            background: "#e8c97a",
                            color: "#101a3f",
                            fontWeight: 500,
                          }
                        : {
                            background: "rgba(255,255,255,0.06)",
                            color: "rgba(255,255,255,0.85)",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }
                    }
                  >
                    {m.text}
                    {m.pending && (
                      <span className="block mt-2 text-[11px] text-[#e8c97a]/80">
                        — محفوظ لدى هبة للإجابة الشخصية
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {askMutation.isPending && (
                <div className="flex">
                  <div className="rounded-2xl px-5 py-3.5 bg-white/5 border border-white/10 flex gap-1.5 items-center">
                    {[0, 1, 2].map(d => (
                      <span
                        key={d}
                        className="w-1.5 h-1.5 rounded-full bg-[#e8c97a] animate-bounce"
                        style={{ animationDelay: `${d * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 sm:px-6 pb-3 flex gap-2 overflow-x-auto no-scrollbar">
              {suggestedQuestions.map(q => (
                <button
                  key={q}
                  onClick={() => ask(q)}
                  className="shrink-0 min-h-[40px] px-4 rounded-full text-xs sm:text-[13px] text-[#f4e3b8] border border-[#e8c97a]/25 bg-[#e8c97a]/5 hover:bg-[#e8c97a]/15 transition-colors whitespace-nowrap"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={ev => {
                ev.preventDefault();
                ask(input);
              }}
              className="p-3 sm:p-4 border-t border-white/10 space-y-2"
            >
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="اسمك (اختياري)"
                maxLength={80}
                className="w-full min-h-[44px] rounded-full bg-white/5 border border-white/10 px-5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#e8c97a]/50"
              />
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="اكتب سؤالك هنا…"
                  maxLength={2000}
                  className="flex-1 min-h-[48px] rounded-full bg-white/5 border border-white/10 px-5 text-sm sm:text-base text-white placeholder:text-white/35 focus:outline-none focus:border-[#e8c97a]/50"
                />
                <button
                  type="submit"
                  aria-label="إرسال السؤال"
                  disabled={askMutation.isPending}
                  className="shrink-0 w-12 h-12 rounded-full bg-[#e8c97a] text-[#101a3f] flex items-center justify-center hover:bg-[#f4e3b8] transition-colors shadow-[0_0_24px_rgba(232,201,122,0.35)] disabled:opacity-50"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-5 h-5 -scale-x-100"
                    fill="currentColor"
                    aria-hidden
                  >
                    <path d="M3.4 20.4 21.5 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
