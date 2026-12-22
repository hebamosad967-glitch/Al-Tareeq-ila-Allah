import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/providers/trpc";
import { usePaged } from "@/hooks/use-paged";
import MediaThumb from "@/components/MediaThumb";
import { detectMediaType, isSafeHttpUrl } from "@contracts/media";
import { Card, FilterPills, LoadMore } from "./shared";
import { dangerBtn, ghostBtn, goldBtn, inputCls } from "./ui";

type Filter = "all" | "image" | "video";

interface Row {
  id: number;
  type: "image" | "video";
  url: string;
  title: string | null;
  description: string | null;
  sortOrder: number;
}

/** سطر = رابط، وبعده اختيارياً «| عنوان | وصف» */
function parseLines(raw: string) {
  const items: { url: string; title?: string; description?: string }[] = [];
  const bad: string[] = [];
  for (const line of raw
    .split("\n")
    .map(l => l.trim())
    .filter(Boolean)) {
    const [url, title, description] = line.split("|").map(p => p.trim());
    if (!isSafeHttpUrl(url)) {
      bad.push(line);
      continue;
    }
    items.push({
      url,
      title: title || undefined,
      description: description || undefined,
    });
  }
  return { items, bad };
}

/** تبويب إدارة معرض الصور والفيديوهات (روابط) */
export default function MediaTab({
  onAuthError,
}: {
  onAuthError: (e: unknown) => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [raw, setRaw] = useState("");
  const [defaultType, setDefaultType] = useState<"image" | "video">("image");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [editing, setEditing] = useState<Row | null>(null);

  const utils = trpc.useUtils();
  const qc = useQueryClient();
  const createMany = trpc.admin.media.createMany.useMutation();
  const update = trpc.admin.media.update.useMutation();
  const del = trpc.admin.media.delete.useMutation();
  const delMany = trpc.admin.media.deleteMany.useMutation();

  const list = usePaged<Row>(["admin", "media", filter], offset =>
    utils.client.admin.media.list
      .query({ limit: 30, offset, type: filter === "all" ? undefined : filter })
      .catch(e => {
        onAuthError(e);
        throw e;
      })
  );
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", "media"] });
    qc.invalidateQueries({ queryKey: ["media", "list"] });
  };

  const parsed = useMemo(() => parseLines(raw), [raw]);
  const unknownType = parsed.items.filter(i => !detectMediaType(i.url)).length;

  const add = async () => {
    setMsg("");
    setErr("");
    if (parsed.bad.length) {
      setErr(
        `${parsed.bad.length} سطر غير صالح (لازم يبدأ بـ http:// أو https://)`
      );
      return;
    }
    try {
      for (let i = 0; i < parsed.items.length; i += 200) {
        await createMany.mutateAsync({
          items: parsed.items.slice(i, i + 200),
          defaultType,
        });
      }
      setMsg(`تمت إضافة ${parsed.items.length} ملف ✓`);
      setRaw("");
      refresh();
    } catch (e) {
      onAuthError(e);
      setErr(e instanceof Error ? e.message : "تعذّرت الإضافة");
    }
  };

  const toggle = (id: number) =>
    setSelected(s => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const removeSelected = async () => {
    if (!window.confirm(`حذف ${selected.size} ملف من المعرض؟`)) return;
    try {
      const ids = [...selected];
      for (let i = 0; i < ids.length; i += 200)
        await delMany.mutateAsync({ ids: ids.slice(i, i + 200) });
      setSelected(new Set());
      refresh();
    } catch (e) {
      onAuthError(e);
    }
  };

  const saveEdit = async () => {
    if (!editing) return;
    try {
      await update.mutateAsync({
        id: editing.id,
        title: editing.title?.trim() || null,
        description: editing.description?.trim() || null,
        sortOrder: Number.isFinite(editing.sortOrder)
          ? Math.trunc(editing.sortOrder)
          : 0,
        type: editing.type,
      });
      setEditing(null);
      refresh();
    } catch (e) {
      onAuthError(e);
      setErr(e instanceof Error ? e.message : "تعذّر الحفظ");
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl p-5 sm:p-6 border border-[#e8c97a]/25 bg-[#e8c97a]/[0.04] space-y-3">
        <h3 className="font-display text-xl text-[#f4e3b8]">
          إضافة صور وفيديوهات (روابط)
        </h3>
        <p className="text-white/55 text-xs leading-loose">
          ضعي كل رابط في سطر. يمكن إضافة عنوان ووصف بعد الرابط بهذا الشكل:{" "}
          <span dir="ltr" className="text-white/80">
            https://… | العنوان | الوصف
          </span>
          . يُكتشف النوع تلقائياً (صور بامتداد jpg/png/webp…، فيديو mp4/webm أو
          روابط يوتيوب وفيميو). حتى 200 رابط في الدفعة.
        </p>
        <textarea
          value={raw}
          onChange={e => setRaw(e.target.value)}
          rows={7}
          dir="ltr"
          placeholder={
            "https://example.com/photo1.jpg | عنوان الصورة\nhttps://youtu.be/XXXXXXXXXXX | فيديو\nhttps://example.com/clip.mp4"
          }
          className={`${inputCls} font-mono text-xs resize-y`}
        />
        <div className="flex flex-wrap items-center gap-3 text-sm text-white/65">
          <span>{parsed.items.length} رابط صالح</span>
          {parsed.bad.length > 0 && (
            <span className="text-red-300">{parsed.bad.length} غير صالح</span>
          )}
          {unknownType > 0 && (
            <label className="flex items-center gap-2">
              النوع غير واضح في {unknownType} رابط، اعتبريه:
              <select
                value={defaultType}
                onChange={e =>
                  setDefaultType(e.target.value as "image" | "video")
                }
                className="bg-[#101a3f] border border-white/15 rounded-lg px-2 py-1 min-h-[36px]"
              >
                <option value="image">صورة</option>
                <option value="video">فيديو</option>
              </select>
            </label>
          )}
        </div>
        {err && <p className="text-red-300 text-sm">{err}</p>}
        {msg && <p className="text-emerald-300 text-sm">{msg}</p>}
        <button
          onClick={add}
          disabled={parsed.items.length === 0 || createMany.isPending}
          className={goldBtn}
        >
          {createMany.isPending
            ? "جارٍ الإضافة…"
            : `إضافة ${parsed.items.length || ""} للمعرض`}
        </button>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterPills<Filter>
            value={filter}
            onChange={f => {
              setFilter(f);
              setSelected(new Set());
            }}
            options={[
              { id: "all", label: "الكل" },
              { id: "image", label: "صور" },
              { id: "video", label: "فيديوهات" },
            ]}
          />
          {selected.size > 0 && (
            <div className="flex gap-2">
              <button
                className={ghostBtn}
                onClick={() => setSelected(new Set())}
              >
                إلغاء التحديد
              </button>
              <button
                className={dangerBtn}
                onClick={removeSelected}
                disabled={delMany.isPending}
              >
                حذف المحدد ({selected.size})
              </button>
            </div>
          )}
        </div>

        {list.isLoading && (
          <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
        )}
        {list.isSuccess && list.items.length === 0 && (
          <p className="text-center text-white/50 py-6">المعرض فارغ.</p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {list.items.map(m => (
            <Card key={m.id}>
              <div className="flex gap-3">
                <label className="flex items-start pt-1">
                  <input
                    type="checkbox"
                    checked={selected.has(m.id)}
                    onChange={() => toggle(m.id)}
                    className="w-5 h-5 accent-[#e8c97a]"
                    aria-label="تحديد"
                  />
                </label>
                <MediaThumb
                  type={m.type}
                  url={m.url}
                  title={m.title}
                  className="w-24 h-24 shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-white/85 text-sm truncate">
                    {m.title || "— بدون عنوان —"}
                  </p>
                  <p className="text-[11px] text-white/40 mt-0.5">
                    {m.type === "video" ? "فيديو" : "صورة"} · ترتيب{" "}
                    {m.sortOrder}
                  </p>
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="block text-[11px] text-[#e8c97a]/70 truncate hover:underline mt-1"
                  >
                    {m.url}
                  </a>
                </div>
              </div>

              {editing?.id === m.id ? (
                <div className="mt-3 space-y-2">
                  <input
                    value={editing.title ?? ""}
                    onChange={e =>
                      setEditing({ ...editing, title: e.target.value })
                    }
                    placeholder="العنوان"
                    className={inputCls}
                  />
                  <textarea
                    value={editing.description ?? ""}
                    onChange={e =>
                      setEditing({ ...editing, description: e.target.value })
                    }
                    rows={2}
                    placeholder="الوصف"
                    className={inputCls}
                  />
                  <div className="flex flex-wrap items-center gap-3 text-sm text-white/65">
                    <label className="flex items-center gap-2">
                      الترتيب
                      <input
                        type="number"
                        value={editing.sortOrder}
                        onChange={e =>
                          setEditing({
                            ...editing,
                            sortOrder: Number(e.target.value),
                          })
                        }
                        className="w-24 rounded-lg bg-white/5 border border-white/10 px-2 min-h-[40px]"
                      />
                    </label>
                    <label className="flex items-center gap-2">
                      النوع
                      <select
                        value={editing.type}
                        onChange={e =>
                          setEditing({
                            ...editing,
                            type: e.target.value as "image" | "video",
                          })
                        }
                        className="bg-[#101a3f] border border-white/15 rounded-lg px-2 min-h-[40px]"
                      >
                        <option value="image">صورة</option>
                        <option value="video">فيديو</option>
                      </select>
                    </label>
                  </div>
                  <p className="text-[11px] text-white/40">
                    الأصغر ترتيباً يظهر أولاً (الافتراضي 0، وبعده الأحدث).
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={saveEdit}
                      disabled={update.isPending}
                      className={goldBtn}
                    >
                      حفظ
                    </button>
                    <button
                      onClick={() => setEditing(null)}
                      className={ghostBtn}
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex gap-2">
                  <button className={ghostBtn} onClick={() => setEditing(m)}>
                    تعديل
                  </button>
                  <button
                    className={dangerBtn}
                    onClick={async () => {
                      if (!window.confirm("حذف هذا الملف من المعرض؟")) return;
                      try {
                        await del.mutateAsync({ id: m.id });
                        refresh();
                      } catch (e) {
                        onAuthError(e);
                      }
                    }}
                  >
                    حذف
                  </button>
                </div>
              )}
            </Card>
          ))}
        </div>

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
