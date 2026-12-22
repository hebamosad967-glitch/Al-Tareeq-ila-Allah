/** أدوات مشتركة بين الواجهة والخادم للتعامل مع روابط الوسائط */

export type MediaType = "image" | "video";

const IMAGE_EXT = ["jpg", "jpeg", "png", "gif", "webp", "avif", "svg", "bmp"];
const VIDEO_EXT = ["mp4", "webm", "mov", "m4v", "ogv"];

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/** يقبل http/https فقط — يمنع javascript: و data: */
export function isSafeHttpUrl(url: string): boolean {
  const u = parseUrl(url);
  return !!u && (u.protocol === "http:" || u.protocol === "https:");
}

export interface VideoEmbed {
  kind: "iframe" | "file";
  src: string;
}

/** يحوّل رابط يوتيوب/فيميو إلى رابط تضمين، ويترك ملفات الفيديو المباشرة كما هي */
export function toVideoEmbed(url: string): VideoEmbed {
  const u = parseUrl(url);
  if (u) {
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.slice(1).split("/")[0];
      if (id)
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${id}`,
        };
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = u.searchParams.get("v");
      if (v)
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${v}`,
        };
      const m = u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/);
      if (m)
        return {
          kind: "iframe",
          src: `https://www.youtube-nocookie.com/embed/${m[1]}`,
        };
    }
    if (host === "vimeo.com") {
      const m = u.pathname.match(/^\/(\d+)/);
      if (m)
        return {
          kind: "iframe",
          src: `https://player.vimeo.com/video/${m[1]}`,
        };
    }
  }
  return { kind: "file", src: url };
}

/** يخمّن النوع من الرابط، أو يرجع undefined لو غير واضح */
export function detectMediaType(url: string): MediaType | undefined {
  const u = parseUrl(url);
  if (!u) return undefined;
  const host = u.hostname.replace(/^www\./, "");
  if (["youtu.be", "youtube.com", "m.youtube.com", "vimeo.com"].includes(host))
    return "video";
  const ext = u.pathname.split(".").pop()?.toLowerCase() ?? "";
  if (IMAGE_EXT.includes(ext)) return "image";
  if (VIDEO_EXT.includes(ext)) return "video";
  return undefined;
}

/** صورة مصغّرة جاهزة لفيديوهات يوتيوب فقط؛ غيرها يرجع undefined */
export function videoThumbnail(url: string): string | undefined {
  const e = toVideoEmbed(url);
  if (e.kind !== "iframe") return undefined;
  const m = e.src.match(/youtube-nocookie\.com\/embed\/([\w-]+)/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : undefined;
}
