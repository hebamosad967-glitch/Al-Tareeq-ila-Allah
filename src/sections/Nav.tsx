import { useEffect, useState } from "react";

const links = [
  { href: "#stations", label: "المحطات" },
  { href: "#guide", label: "رؤى الدليل" },
  { href: "#symbols", label: "الرموز" },
  { href: "#recovery", label: "أعباء الحياة" },
  { href: "#gallery", label: "المعرض" },
  { href: "#qa", label: "سؤال وجواب" },
  { href: "#visions", label: "مِرآة الرؤى" },
  { href: "#sakina", label: "السكينة" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 transition-all duration-500"
      style={{
        paddingTop: "max(env(safe-area-inset-top), 12px)",
        backdropFilter: scrolled ? "blur(14px)" : "blur(6px)",
        WebkitBackdropFilter: scrolled ? "blur(14px)" : "blur(6px)",
        background: scrolled ? "rgba(7,11,29,0.72)" : "rgba(7,11,29,0.25)",
        borderBottom: "1px solid rgba(244,227,184,0.08)",
      }}
    >
      <div className="mx-auto max-w-5xl px-5 py-3 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 shrink-0">
          <span className="w-9 h-9 rounded-full flex items-center justify-center border border-[#e8c97a]/30 bg-white/5 backdrop-blur">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#e8c97a]"
              fill="currentColor"
              aria-hidden
            >
              <path d="M14.5 3.5a8 8 0 1 0 6 13.27A9 9 0 0 1 14.5 3.5z" />
            </svg>
          </span>
          <span className="font-display text-lg text-[#f4e3b8]">
            الطريق إلى الله
          </span>
        </a>
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {links.map(l => (
            <a
              key={l.href}
              href={l.href}
              className="px-3.5 min-h-[44px] inline-flex items-center rounded-full text-sm text-white/75 hover:text-[#f4e3b8] hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
