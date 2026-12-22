import { useState, type ReactNode } from "react";

import { dangerBtn, ghostBtn, goldBtn, inputCls } from './ui';

/** أزرار تصفية على شكل حبوب */
export function FilterPills<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          className={`min-h-[40px] px-4 rounded-full text-sm border transition-colors ${
            value === o.id
              ? "bg-[#e8c97a] text-[#101a3f] border-[#e8c97a] font-semibold"
              : "border-white/15 text-white/70 hover:border-[#e8c97a]/40"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function LoadMore({
  shown,
  total,
  hasNext,
  loading,
  onMore,
}: {
  shown: number;
  total: number;
  hasNext: boolean;
  loading: boolean;
  onMore: () => void;
}) {
  return (
    <div className="text-center space-y-3">
      <p className="text-white/40 text-xs">
        عرض {shown} من {total}
      </p>
      {hasNext && (
        <button onClick={onMore} disabled={loading} className={ghostBtn}>
          {loading ? "جارٍ التحميل…" : "عرض المزيد"}
        </button>
      )}
    </div>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <article className="rounded-2xl p-5 sm:p-6 bg-white/[0.03] border border-white/10">
      {children}
    </article>
  );
}

/**
 * محرر الرد: زر «رد / تعديل الرد» → خانة نص → نشر.
 * حفظ نص فارغ يحذف الرد اليدوي (يتطلب تأكيد).
 */
export function ReplyEditor({
  current,
  onSave,
  extra,
}: {
  current?: string | null;
  onSave: (text: string) => Promise<unknown>;
  extra?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const start = () => {
    setText(current ?? "");
    setErr("");
    setOpen(true);
  };

  const save = async (value: string) => {
    setBusy(true);
    setErr("");
    try {
      await onSave(value);
      setOpen(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "تعذّر الحفظ");
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={start} className={goldBtn}>
          {current ? "تعديل الرد" : "رد"}
        </button>
        {extra}
      </div>
    );
  }
  return (
    <div className="mt-4 space-y-3">
      <textarea
        autoFocus
        value={text}
        onChange={e => setText(e.target.value)}
        rows={5}
        maxLength={5000}
        placeholder="اكتبي ردك الشخصي هنا…"
        className={`${inputCls} resize-y`}
      />
      {err && <p className="text-red-300 text-sm">{err}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => save(text.trim())}
          disabled={busy || !text.trim()}
          className={goldBtn}
        >
          {busy ? "جارٍ النشر…" : "نشر الرد"}
        </button>
        <button
          onClick={() => setOpen(false)}
          disabled={busy}
          className={ghostBtn}
        >
          إلغاء
        </button>
        {current && (
          <button
            onClick={() => window.confirm("حذف ردك المنشور؟") && save("")}
            disabled={busy}
            className={dangerBtn}
          >
            حذف الرد
          </button>
        )}
      </div>
    </div>
  );
}
