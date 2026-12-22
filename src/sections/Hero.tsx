import SkyCanvas from '@/components/SkyCanvas';

export default function Hero() {
  return (
    <section id="top" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
      <SkyCanvas className="absolute inset-0 w-full h-full" />
      <div
        className="absolute inset-x-0 bottom-0 h-48 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(7,11,29,0), #070b1d)' }}
      />
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto pt-24 pb-20">
        <p
          className="text-[#e8c97a] tracking-[0.35em] text-xs sm:text-sm mb-6 hero-fade"
          style={{ animationDelay: '200ms' }}
        >
          اللوحة النورانية المحكمة · منصة إلهامٍ للبشر جميعاً
        </p>
        <h1
          className="font-display text-5xl sm:text-7xl leading-[1.25] text-[#fdf6e3] hero-fade"
          style={{
            animationDelay: '450ms',
            textShadow: '0 0 60px rgba(232,201,122,0.35)',
          }}
        >
          الطريق إلى الله
        </h1>
        <p
          className="mt-7 text-white/70 text-base sm:text-lg leading-loose font-light hero-fade"
          style={{ animationDelay: '700ms' }}
        >
          سلسلة الرعاية الإلهية ومقامات الطهر والسكينة — إلهامٌ لكل قلبٍ مثقلٍ بأعباء الحياة.
          اسأل ما شئت، وشارك رؤياك ليتأملها «دليل الطريق»، واجعل همومك سلّماً لا جداراً.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3 hero-fade" style={{ animationDelay: '950ms' }}>
          <a
            href="#qa"
            className="min-h-[48px] px-7 inline-flex items-center rounded-full bg-[#e8c97a] text-[#101a3f] font-semibold text-sm sm:text-base hover:bg-[#f4e3b8] transition-colors shadow-[0_0_40px_rgba(232,201,122,0.3)]"
          >
            اسأل دليل الطريق
          </a>
          <a
            href="#visions"
            className="min-h-[48px] px-7 inline-flex items-center rounded-full border border-white/20 text-white/85 text-sm sm:text-base hover:bg-white/5 backdrop-blur transition-colors"
          >
            شارك رؤياك
          </a>
        </div>
        <blockquote
          className="mt-14 font-display text-xl sm:text-2xl text-[#f4e3b8]/90 hero-fade"
          style={{ animationDelay: '1200ms' }}
        >
          «وَلا تَنسَ نَصِيبَكَ مِنَ الدُّنْيَا»
          <span className="block mt-2 text-xs font-body text-white/45 tracking-widest">— التوجيه الملائكي للموازنة بين الروح والدنيا</span>
        </blockquote>
      </div>
    </section>
  );
}
