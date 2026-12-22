import { sakina } from '@/data/content';
import Reveal from '@/components/Reveal';

export default function Sakina() {
  return (
    <section id="sakina" className="relative py-24 sm:py-28 px-6">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">اليقين</p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3]">ركائز السكينة الحالية</h2>
        </Reveal>

        <div className="mt-12 space-y-6">
          {sakina.map((s, i) => (
            <Reveal key={s.title} delay={i * 90}>
              <div className="relative pr-8 sm:pr-10">
                <span className="absolute right-0 top-2 bottom-2 w-px bg-gradient-to-b from-[#e8c97a]/60 via-[#e8c97a]/20 to-transparent" />
                <span className="absolute right-[-5px] top-1 w-[11px] h-[11px] rounded-full bg-[#e8c97a] shadow-[0_0_16px_rgba(232,201,122,0.6)]" />
                <h3 className="font-display text-xl sm:text-2xl text-[#f4e3b8]">{s.title}</h3>
                <p className="mt-3 text-white/70 leading-loose font-light text-sm sm:text-base">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={200}>
          <div className="mt-16 text-center">
            <p className="font-display text-2xl sm:text-3xl leading-loose text-[#fdf6e3]">
              «وَلا تَنسَ نَصِيبَكَ مِنَ الدُّنْيَا»
            </p>
            <p className="mt-3 text-white/45 text-xs tracking-widest">— التوجيه الملائكي للموازنة بين الروح والدنيا</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
