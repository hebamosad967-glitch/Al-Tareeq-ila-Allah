import { Link } from "react-router";
import Nav from "@/sections/Nav";
import Hero from "@/sections/Hero";
import Stations from "@/sections/Stations";
import GuideVisions from "@/sections/GuideVisions";
import MediaGallery from "@/sections/MediaGallery";
import Symbols from "@/sections/Symbols";
import Recovery from "@/sections/Recovery";
import QASection from "@/sections/QASection";
import QABoard from "@/sections/QABoard";
import VisionsSection from "@/sections/VisionsSection";
import Sakina from "@/sections/Sakina";

export default function Home() {
  return (
    <div className="min-h-screen text-white" style={{ background: "#070b1d" }}>
      <Nav />
      <main>
        <Hero />
        <Stations />
        <Divider />
        <GuideVisions />
        <Divider />
        <Symbols />
        <Divider />
        <Recovery />
        <Divider />
        <MediaGallery />
        <Divider />
        <QASection />
        <QABoard />
        <Divider />
        <VisionsSection />
        <Divider />
        <Sakina />
      </main>
      <footer className="py-12 px-6 text-center border-t border-white/5">
        <p className="font-display text-lg text-[#f4e3b8]">الطريق إلى الله</p>
        <p className="mt-2 text-white/40 text-xs leading-loose">
          منصة إلهام للبشر · اللوحة النورانية ودليل التعافي والتمكين · هبة مسعد
        </p>
        <p className="mt-1 text-white/30 text-[11px] leading-loose">
          إجابات «دليل الطريق» مولّدة بالذكاء الاصطناعي لأغراض الإلهام والتأمل،
          وهي تُحتسب من رصيد صاحبة الموقع.
        </p>
        <Link
          to="/admin"
          className="inline-block mt-4 text-white/25 hover:text-[#e8c97a]/70 text-[11px] transition-colors min-h-[44px] leading-[44px]"
        >
          لوحة هبة
        </Link>
      </footer>
    </div>
  );
}

function Divider() {
  return (
    <div className="mx-auto max-w-xs flex items-center gap-4" aria-hidden>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e8c97a]/30" />
      <svg
        viewBox="0 0 24 24"
        className="w-3.5 h-3.5 text-[#e8c97a]/60"
        fill="currentColor"
      >
        <path d="M12 2l2.4 7.6H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.5 2.4-7.4L2 9.6h7.6z" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e8c97a]/30" />
    </div>
  );
}
