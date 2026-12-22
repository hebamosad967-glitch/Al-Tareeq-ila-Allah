import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import { usePaged } from "@/hooks/use-paged";
import { Card, LoadMore } from "./shared";
import { dangerBtn, fmtDate, ghostBtn, goldBtn, inputCls } from "./ui";

/** تبويب إضافة ونشر «رؤى دليل الطريق» — تظهر فوراً في الصفحة الرئيسية */
export default function GuideTab({
  onAuthError,
}: {
  onAuthError: (e: unknown) => void;
}) {
  const utils = trpc.useUtils();
  const qc = useQueryClient();
  const create = trpc.admin.guide.create.useMutation();
  const update = trpc.admin.guide.update.useMutation();
  const del = trpc.admin.guide.delete.useMutation();

  const [editId, setEditId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [vision, setVision] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const list = usePaged(["admin", "guide"], offset =>
    utils.client.admin.guide.list.query({ limit: 20, offset }).catch(e => {
      onAuthError(e);
      throw e;
    })
  );
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "guide"] });
    qc.invalidateQueries({ queryKey: ["guide", "list"] });
  };
  const reset = () => {
    setEditId(null);
    setTitle("");
    setVision("");
  };

  const busy = create.isPending || update.isPending;
  const canSave =
    title.trim().length > 0 && vision.trim().length >= 10 && !busy;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    try {
      if (editId)
        await update.mutateAsync({
          id: editId,
          title: title.trim(),
          vision: vision.trim(),
        });
      else
        await create.mutateAsync({
          title: title.trim(),
          vision: vision.trim(),
        });
      setMsg(
        editId ? "تم حفظ التعديل ✓" : "تم نشر الرؤيا في الصفحة الرئيسية ✓"
      );
      reset();
      refresh();
    } catch (e2) {
      onAuthError(e2);
      setErr(e2 instanceof Error ? e2.message : "تعذّر الحفظ");
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={submit}
        className="rounded-2xl p-5 sm:p-6 border border-[#e8c97a]/25 bg-[#e8c97a]/[0.04] space-y-3"
      >
        <h3 className="font-display text-xl text-[#f4e3b8]">
          {editId ? "تعديل رؤيا دليل الطريق" : "نشر رؤيا جديدة لدليل الطريق"}
        </h3>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          maxLength={200}
          placeholder="عنوان الرؤيا"
          className={inputCls}
        />
        <textarea
          value={vision}
          onChange={e => setVision(e.target.value)}
          maxLength={8000}
          rows={7}
          placeholder="نص الرؤيا (10 أحرف على الأقل)"
          className={`${inputCls} resize-y`}
        />
        {err && <p className="text-red-300 text-sm">{err}</p>}
        {msg && <p className="text-emerald-300 text-sm">{msg}</p>}
        <div className="flex flex-wrap gap-2">
          <button disabled={!canSave} className={goldBtn}>
            {busy ? "جارٍ الحفظ…" : editId ? "حفظ التعديل" : "نشر"}
          </button>
          {editId && (
            <button type="button" onClick={reset} className={ghostBtn}>
              إلغاء التعديل
            </button>
          )}
        </div>
      </form>

      <div className="space-y-4">
        <h3 className="font-display text-xl text-[#f4e3b8]">الرؤى المنشورة</h3>
        {list.isLoading && (
          <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
        )}
        {list.isSuccess && list.items.length === 0 && (
          <p className="text-center text-white/50 py-6">لم تُنشر رؤى بعد.</p>
        )}
        {list.items.map(v => (
          <Card key={v.id}>
            <div className="flex items-start justify-between gap-3">
              <h4 className="font-display text-lg text-[#f4e3b8]">{v.title}</h4>
              <span className="shrink-0 text-[11px] text-white/45">
                {fmtDate(v.createdAt)}
              </span>
            </div>
            <p className="mt-2 text-white/75 text-sm leading-loose whitespace-pre-line line-clamp-4">
              {v.vision}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                className={ghostBtn}
                onClick={() => {
                  setEditId(v.id);
                  setTitle(v.title ?? "");
                  setVision(v.vision);
                  setMsg("");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                تعديل
              </button>
              <button
                className={dangerBtn}
                onClick={async () => {
                  if (!window.confirm("حذف هذه الرؤيا من الموقع؟")) return;
                  try {
                    await del.mutateAsync({ id: v.id });
                    if (editId === v.id) reset();
                    refresh();
                  } catch (e) {
                    onAuthError(e);
                  }
                }}
              >
                حذف
              </button>
            </div>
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
    </div>
  );
}
