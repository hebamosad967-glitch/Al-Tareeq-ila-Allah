export const inputCls =
  "w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3 text-white text-sm placeholder:text-white/35 focus:outline-none focus:border-[#e8c97a]/50 leading-loose";
export const goldBtn =
  "min-h-[44px] px-6 rounded-full bg-[#e8c97a] text-[#101a3f] font-semibold text-sm hover:bg-[#f4e3b8] transition-colors disabled:opacity-40";
export const ghostBtn =
  "min-h-[44px] px-5 rounded-full border border-white/15 text-white/75 text-sm hover:text-[#f4e3b8] hover:border-[#e8c97a]/40 transition-colors disabled:opacity-40";
export const dangerBtn =
  "min-h-[44px] px-5 rounded-full border border-red-400/30 text-red-300 text-sm hover:bg-red-400/10 transition-colors disabled:opacity-40";

export function fmtDate(d: Date | string) {
  return new Date(d).toLocaleString("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
