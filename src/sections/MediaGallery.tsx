import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { usePaged } from "@/hooks/use-paged";
import Reveal from "@/components/Reveal";
import MediaThumb from "@/components/MediaThumb";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toVideoEmbed } from "@contracts/media";

type Filter = "all" | "image" | "video";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "image", label: "صور" },
  { id: "video", label: "فيديوهات" },
];

interface Item {
  id: number;
  type: "image" | "video";
  url: string;
  title: string | null;
  description: string | null;
}

const PAGE = 24;

/** معرض الصور والفيديوهات — شبكة متجاوبة بتحميل تدريجي (زر «عرض المزيد») */
export default function MediaGallery() {
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<Item | null>(null);
  const utils = trpc.useUtils();

  const list = usePaged<Item>(["media", "list", filter], offset =>
    utils.client.media.list.query({
      limit: PAGE,
      offset,
      type: filter === "all" ? undefined : filter,
    })
  );

  return (
    <section id="gallery" className="relative py-24 sm:py-28 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <p className="text-[#e8c97a] tracking-[0.3em] text-xs mb-3 text-center">
            لقطات ومشاهد
          </p>
          <h2 className="font-display text-3xl sm:text-5xl text-center text-[#fdf6e3]">
            معرض النور
          </h2>
        </Reveal>

        <div
          className="mt-8 flex justify-center gap-2"
          role="tablist"
          aria-label="تصفية الوسائط"
        >
          {FILTERS.map(f => (
            <button
              key={f.id}
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-[44px] px-5 rounded-full text-sm border transition-colors ${
                filter === f.id
                  ? "bg-[#e8c97a] text-[#101a3f] border-[#e8c97a] font-semibold"
                  : "border-white/15 text-white/70 hover:text-[#f4e3b8] hover:border-[#e8c97a]/40"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {list.isLoading &&
            Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-2xl bg-white/5 animate-pulse"
              />
            ))}

          {list.items.map(m => (
            <button
              key={m.id}
              onClick={() => setActive(m)}
              className="group text-right rounded-2xl overflow-hidden border border-white/10 hover:border-[#e8c97a]/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c97a]/60"
              aria-label={
                m.title ?? (m.type === "video" ? "تشغيل الفيديو" : "عرض الصورة")
              }
            >
              <MediaThumb
                type={m.type}
                url={m.url}
                title={m.title}
                className="aspect-square transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {m.title && (
                <p className="px-3 py-2 text-xs text-white/70 line-clamp-1 bg-black/20">
                  {m.title}
                </p>
              )}
            </button>
          ))}
        </div>

        {list.isSuccess && list.items.length === 0 && (
          <p className="mt-10 text-center text-white/40 text-sm">
            لا توجد وسائط منشورة بعد.
          </p>
        )}
        {list.isError && (
          <p className="mt-10 text-center text-white/40 text-sm">
            تعذّر تحميل المعرض الآن.
          </p>
        )}

        {list.hasNextPage && (
          <div className="mt-10 text-center">
            <button
              onClick={() => list.fetchNextPage()}
              disabled={list.isFetchingNextPage}
              className="min-h-[48px] px-8 rounded-full border border-[#e8c97a]/40 text-[#f4e3b8] text-sm hover:bg-[#e8c97a]/10 transition-colors disabled:opacity-50"
            >
              {list.isFetchingNextPage
                ? "جارٍ التحميل…"
                : `عرض المزيد (${list.items.length} من ${list.total})`}
            </button>
          </div>
        )}
      </div>

      <Dialog open={!!active} onOpenChange={o => !o && setActive(null)}>
        <DialogContent className="max-w-4xl w-[95vw] p-3 sm:p-4 bg-[#0a1026] border-white/10 text-white">
          <DialogTitle className="text-[#f4e3b8] font-display text-lg pe-8">
            {active?.title ?? (active?.type === "video" ? "فيديو" : "صورة")}
          </DialogTitle>
          <DialogDescription
            className={
              active?.description
                ? "text-white/65 leading-loose text-sm"
                : "sr-only"
            }
          >
            {active?.description ?? "عرض الوسائط"}
          </DialogDescription>
          {active && <Viewer item={active} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}

/** عارض الوسائط: صورة، أو مشغّل مدمج (iframe ليوتيوب/فيميو وإلا <video>) */
function Viewer({ item }: { item: Item }) {
  if (item.type === "image") {
    return (
      <img
        src={item.url}
        alt={item.title ?? ""}
        className="w-full max-h-[70vh] object-contain rounded-xl bg-black/30"
      />
    );
  }
  const embed = toVideoEmbed(item.url);
  if (embed.kind === "iframe") {
    return (
      <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
        <iframe
          src={embed.src}
          title={item.title ?? "فيديو"}
          className="w-full h-full"
          allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }
  return (
    <video
      src={embed.src}
      controls
      autoPlay
      playsInline
      preload="metadata"
      className="w-full max-h-[70vh] rounded-xl bg-black"
    />
  );
}
