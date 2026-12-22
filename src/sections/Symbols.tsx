import { useState } from 'react';
import { symbols } from '@/data/content';
import Reveal from '@/components/Reveal';

export default function Symbols() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="symbols" className="relative py-24 sm:py-28 px-6">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">دلالات وفك الرموز</p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3]">مفاتيح الرؤى الكبرى</h2>
        </Reveal>

        <div className="mt-12 space-y-3">
          {symbols.map((s, i) => {
            const isOpen = open === i;
            return (
              <Reveal key={s.title} delay={i * 60}>
                <div
                  className="rounded-2xl overflow-hidden transition-colors"
                  style={{
                    border: `1px solid ${isOpen ? 'rgba(232,201,122,0.3)' : 'rgba(255,255,255,0.09)'}`,
                    background: isOpen ? 'rgba(232,201,122,0.05)' : 'rgba(255,255,255,0.02)',
                  }}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 min-h-[56px] text-right"
                    aria-expanded={isOpen}
                  >
                    <span className={`font-display text-lg sm:text-xl leading-relaxed ${isOpen ? 'text-[#f4e3b8]' : 'text-white/85'}`}>
                      {s.title}
                    </span>
                    <span
                      className="shrink-0 w-8 h-8 rounded-full border border-white/15 flex items-center justify-center text-[#e8c97a] transition-transform duration-500"
                      style={{ transform: isOpen ? 'rotate(45deg)' : 'none' }}
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                      </svg>
                    </span>
                  </button>
                  <div
                    className="grid transition-[grid-template-rows] duration-500 ease-out"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-6 text-white/70 leading-loose font-light text-sm sm:text-base">{s.body}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
