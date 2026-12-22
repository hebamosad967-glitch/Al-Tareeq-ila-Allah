import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import { usePaged } from "@/hooks/use-paged";
import AdminReplyBox from "@/components/AdminReplyBox";
import { Card, FilterPills, LoadMore, ReplyEditor } from "./shared";
import { dangerBtn, fmtDate } from "./ui";

type Filter = "all" | "noReply" | "replied";

/** تبويب رؤى الزوار — رد/تعديل على أي رؤيا سواء حُلّلت آلياً أو لا */
export default function VisionsTab({
  onAuthError,
}: {
  onAuthError: (e: unknown) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const utils = trpc.useUtils();
  const qc = useQueryClient();
  const reply = trpc.admin.visions.reply.useMutation();
  const del = trpc.admin.visions.delete.useMutation();

  const list = usePaged(["admin", "visions", filter], offset =>
    utils.client.admin.visions.list
      .query({ filter, limit: 20, offset })
      .catch(e => {
        onAuthError(e);
        throw e;
      })
  );
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "visions"] });
    qc.invalidateQueries({ queryKey: ["visions", "recent"] });
  };

  return (
    <div className="space-y-5">
      <FilterPills<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { id: "all", label: "الكل" },
          { id: "noReply", label: "بدون ردي" },
          { id: "replied", label: "رددتُ عليها" },
        ]}
      />

      {list.isLoading && (
        <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
      )}
      {list.isSuccess && list.items.length === 0 && (
        <p className="text-center text-white/50 py-8">
          لا توجد رؤى في هذه القائمة.
        </p>
      )}

      {list.items.map(v => (
        <Card key={v.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[#e8c97a] text-sm font-display">{v.name}</p>
            <div className="flex items-center gap-2 text-[11px] text-white/45">
              <span
                className={`px-2 py-0.5 rounded-full border ${
                  v.adminReply
                    ? "border-[#e8c97a]/40 text-[#e8c97a]"
                    : v.analysis
                      ? "border-white/20"
                      : "border-red-300/40 text-red-300"
                }`}
              >
                {v.adminReply
                  ? "ردّت هبة"
                  : v.analysis
                    ? "حُلّلت آلياً"
                    : "بدون تحليل"}
              </span>
              <span>{fmtDate(v.createdAt)}</span>
            </div>
          </div>
          <p className="mt-2 text-white/90 leading-loose whitespace-pre-line">
            {v.vision}
          </p>

          {v.analysis && (
            <details className="mt-3">
              <summary className="cursor-pointer text-white/45 text-xs min-h-[32px] flex items-center">
                التحليل الآلي (ذكاء اصطناعي)
              </summary>
              <p className="mt-2 text-white/65 text-sm leading-loose whitespace-pre-line">
                {v.analysis}
              </p>
            </details>
          )}
          {v.adminReply && (
            <div className="mt-3">
              <AdminReplyBox
                reply={v.adminReply}
                repliedAt={v.adminRepliedAt}
              />
            </div>
          )}

          <ReplyEditor
            current={v.adminReply}
            onSave={async text => {
              try {
                await reply.mutateAsync({ id: v.id, reply: text });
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
                  if (!window.confirm("حذف هذه الرؤيا نهائياً؟")) return;
                  try {
                    await del.mutateAsync({ id: v.id });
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
