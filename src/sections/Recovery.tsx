import { lifeBurdens, recoverySteps } from '@/data/content';
import Reveal from '@/components/Reveal';

export default function Recovery() {
  return (
    <section id="recovery" className="relative py-24 sm:py-28 px-6">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">لمن أثقلته الحياة</p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3] leading-snug">
            معاناة الحياة وأعباؤها… ودليل التعافي
          </h2>
          <p className="mt-5 text-center text-white/60 leading-loose max-w-2xl mx-auto text-sm sm:text-base">
            لكل إنسان يحمل فوق طاقته: هذا الدليل لك — من قلب اللوحة النورانية إلى قلبك.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {lifeBurdens.map((r, i) => (
            <Reveal key={r.title} delay={i * 80}>
              <article
                className="h-full rounded-2xl p-7"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
              >
                <div className="w-10 h-1 rounded-full bg-[#e8c97a]/60 mb-5" />
                <h3 className="font-display text-xl text-[#f4e3b8] leading-relaxed">{r.title}</h3>
                <p className="mt-4 text-white/70 leading-loose text-sm sm:text-[15px] font-light">{r.body}</p>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <h3 className="mt-16 font-display text-2xl sm:text-3xl text-center text-[#fdf6e3]">
            ثلاث خطوات لتحمل الحياة دون انكسار
          </h3>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {recoverySteps.map((s, i) => (
            <Reveal key={s.title} delay={i * 100}>
              <article
                className="relative h-full rounded-2xl p-7 pt-10 text-center"
                style={{
                  background: 'linear-gradient(180deg, rgba(232,201,122,0.08), rgba(232,201,122,0.02))',
                  border: '1px solid rgba(232,201,122,0.2)',
                }}
              >
                <span className="absolute -top-5 right-1/2 translate-x-1/2 w-10 h-10 rounded-full bg-[#e8c97a] text-[#101a3f] font-display flex items-center justify-center text-lg shadow-[0_0_24px_rgba(232,201,122,0.4)]">
                  {['١', '٢', '٣'][i]}
                </span>
                <h4 className="font-display text-lg text-[#f4e3b8]">{s.title}</h4>
                <p className="mt-3 text-white/70 leading-loose text-sm font-light">{s.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
