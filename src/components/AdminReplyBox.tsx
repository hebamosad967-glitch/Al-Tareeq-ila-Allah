/** رد هبة الشخصي — يظهر بوضوح بجانب الرد الآلي أو بمفرده */
export default function AdminReplyBox({
  reply,
  repliedAt,
}: {
  reply: string;
  repliedAt?: Date | string | null;
}) {
  const date = repliedAt
    ? new Date(repliedAt).toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;
  return (
    <div className="rounded-xl p-4 bg-[#e8c97a]/10 border border-[#e8c97a]/35 shadow-[0_0_24px_rgba(232,201,122,0.08)]">
      <p className="flex items-center gap-2 text-[11px] tracking-[0.2em] text-[#e8c97a] mb-1.5">
        <svg
          viewBox="0 0 24 24"
          className="w-3.5 h-3.5"
          fill="currentColor"
          aria-hidden
        >
          <path d="M14.5 3.5a8 8 0 1 0 6 13.27A9 9 0 0 1 14.5 3.5z" />
        </svg>
        <span>رد هبة الشخصي</span>
        {date && (
          <span className="text-[#e8c97a]/60 tracking-normal">· {date}</span>
        )}
      </p>
      <p className="text-white/90 leading-loose text-sm whitespace-pre-line">
        {reply}
      </p>
    </div>
  );
}
