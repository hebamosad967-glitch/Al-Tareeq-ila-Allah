import { useState } from 'react';
import { stations } from '@/data/content';
import Reveal from '@/components/Reveal';

export default function Stations() {
  const [active, setActive] = useState(0);
  const st = stations[active];

  return (
    <section id="stations" className="relative py-24 sm:py-32 px-6">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">الميثاق الروحي · خرائط العمر</p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3] leading-snug">
            المحطات الأربع للوحة النورانية
          </h2>
          <p className="mt-5 text-center text-white/60 leading-loose max-w-2xl mx-auto text-sm sm:text-base">
            ليست أضغاث أحلام، بل رؤى ملكوتية صادقة تحمل ترابطاً بنيوياً وآثاراً ملموسة باليقظة.
            اختاري محطةً لتتأمليها.
          </p>
        </Reveal>

        {/* interactive station selector */}
        <Reveal delay={150}>
          <div className="mt-12 flex justify-center gap-3 sm:gap-5">
            {stations.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setActive(i)}
                className="group flex flex-col items-center gap-3 min-w-[56px] min-h-[56px]"
                aria-pressed={active === i}
              >
                <span
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-display text-lg sm:text-xl transition-all duration-500 border"
                  style={{
                    borderColor: active === i ? '#e8c97a' : 'rgba(255,255,255,0.15)',
                    color: active === i ? '#101a3f' : 'rgba(255,255,255,0.6)',
                    background: active === i ? '#e8c97a' : 'rgba(255,255,255,0.03)',
                    boxShadow: active === i ? '0 0 34px rgba(232,201,122,0.45)' : 'none',
                  }}
                >
                  {s.mark}
                </span>
                <span
                  className={`text-[11px] sm:text-xs transition-colors ${active === i ? 'text-[#e8c97a]' : 'text-white/40'}`}
                >
                  {s.subtitle}
                </span>
              </button>
            ))}
          </div>
          {/* connecting line */}
          <div className="mx-auto mt-[-2.9rem] sm:mt-[-3.1rem] mb-8 h-px max-w-md bg-gradient-to-l from-transparent via-white/15 to-transparent pointer-events-none" />
        </Reveal>

        <Reveal key={st.id} delay={0}>
          <article
            className="relative rounded-3xl p-8 sm:p-12 text-center overflow-hidden"
            style={{
              background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.015))',
              border: '1px solid rgba(232,201,122,0.18)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div
              className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(232,201,122,0.12), transparent 70%)' }}
            />
            <h3 className="font-display text-2xl sm:text-3xl text-[#f4e3b8] leading-relaxed">{st.title}</h3>
            <p className="mt-6 text-white/75 leading-loose text-base sm:text-lg font-light max-w-2xl mx-auto">
              {st.body}
            </p>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
