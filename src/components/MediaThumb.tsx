import { useState } from "react";
import { videoThumbnail } from "@contracts/media";

interface Props {
  type: "image" | "video";
  url: string;
  title?: string | null;
  className?: string;
}

/** مصغّرة خفيفة: الصور lazy، والفيديو لا يُحمَّل إلا عند الفتح */
export default function MediaThumb({
  type,
  url,
  title,
  className = "",
}: Props) {
  const [broken, setBroken] = useState(false);
  const src = type === "image" ? url : videoThumbnail(url);

  return (
    <div className={`relative overflow-hidden bg-[#0d1330] ${className}`}>
      {src && !broken ? (
        <img
          src={src}
          alt={title ?? ""}
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-white/25 text-xs">
          {broken ? "تعذّر تحميل الملف" : ""}
        </div>
      )}
      {type === "video" && (
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-12 h-12 rounded-full bg-black/55 backdrop-blur border border-white/30 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-white translate-x-[-1px]"
              fill="currentColor"
              aria-hidden
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
      )}
    </div>
  );
}
