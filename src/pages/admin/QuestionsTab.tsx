import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import { usePaged } from "@/hooks/use-paged";
import AdminReplyBox from "@/components/AdminReplyBox";
import { Card, FilterPills, LoadMore, ReplyEditor } from "./shared";
import { dangerBtn, fmtDate } from "./ui";

type Filter = "all" | "pending" | "noReply" | "replied";

/** تبويب الأسئلة الواردة — رد/تعديل على أي سؤال سواء معلّق أو مُجاب آلياً */
export default function QuestionsTab({
  onAuthError,
}: {
  onAuthError: (e: unknown) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const utils = trpc.useUtils();
  const qc = useQueryClient();
  const reply = trpc.admin.questions.reply.useMutation();
  const del = trpc.admin.questions.delete.useMutation();

  const list = usePaged(["admin", "questions", filter], offset =>
    utils.client.admin.questions.list
      .query({ filter, limit: 20, offset })
      .catch(e => {
        onAuthError(e);
        throw e;
      })
  );
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "questions"] });
    qc.invalidateQueries({ queryKey: ["qa", "recent"] });
  };

  return (
    <div className="space-y-5">
      <FilterPills<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { id: "all", label: "الكل" },
          { id: "pending", label: "معلّقة (بدون رد)" },
          { id: "noReply", label: "بدون ردي" },
          { id: "replied", label: "رددتُ عليها" },
        ]}
      />

      {list.isLoading && (
        <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
      )}
      {list.isSuccess && list.items.length === 0 && (
        <p className="text-center text-white/50 py-8">
          لا توجد أسئلة في هذه القائمة.
        </p>
      )}

      {list.items.map(q => (
        <Card key={q.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[#e8c97a] text-sm font-display">{q.name}</p>
            <div className="flex items-center gap-2 text-[11px] text-white/45">
              <span
                className={`px-2 py-0.5 rounded-full border ${
                  q.adminReply
                    ? "border-[#e8c97a]/40 text-[#e8c97a]"
                    : q.aiAnswer
                      ? "border-white/20"
                      : "border-red-300/40 text-red-300"
                }`}
              >
                {q.adminReply
                  ? "ردّت هبة"
                  : q.aiAnswer
                    ? "مُجاب آلياً"
                    : "معلّق"}
              </span>
              <span>{fmtDate(q.createdAt)}</span>
            </div>
          </div>
          <p className="mt-2 text-white/90 leading-loose whitespace-pre-line">
            {q.question}
          </p>

          {q.aiAnswer && (
            <details className="mt-3">
              <summary className="cursor-pointer text-white/45 text-xs min-h-[32px] flex items-center">
                الرد الآلي (ذكاء اصطناعي)
              </summary>
              <p className="mt-2 text-white/65 text-sm leading-loose whitespace-pre-line">
                {q.aiAnswer}
              </p>
            </details>
          )}
          {q.adminReply && (
            <div className="mt-3">
              <AdminReplyBox
                reply={q.adminReply}
                repliedAt={q.adminRepliedAt}
              />
            </div>
          )}

          <ReplyEditor
            current={q.adminReply}
            onSave={async text => {
              try {
                await reply.mutateAsync({ id: q.id, reply: text });
              } catch (e) {
                onAuthError(e);
                throw e;
              }
              refresh();
            }}
            extra={
              <button
                className={dangerBtn}
                onClick={async () => {
                  if (!window.confirm("حذف هذا السؤال نهائياً؟")) return;
                  try {
                    await del.mutateAsync({ id: q.id });
                    refresh();
                  } catch (e) {
                    onAuthError(e);
                  }
                }}
              >
                حذف
              </button>
            }
          />
        </Card>
      ))}

      {list.items.length > 0 && (
        <LoadMore
          shown={list.items.length}
          total={list.total}
          hasNext={!!list.hasNextPage}
          loading={list.isFetchingNextPage}
          onMore={() => list.fetchNextPage()}
        />
      )}
    </div>
  );
}
