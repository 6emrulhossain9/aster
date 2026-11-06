import Image from "next/image";
import { Play } from "lucide-react";
import type { Media } from "@/lib/types";
import { cn, isVideoUrl } from "@/lib/utils";

export function PostMedia({
  media,
  className,
}: {
  media: Media[];
  className?: string;
}) {
  if (media.length === 0) return null;
  const single = media.length === 1;

  return (
    <div
      className={cn(
        "mt-3.5 overflow-hidden border-y border-line/70 bg-surface",
        className,
      )}
    >
      <div
        className={cn(
          "grid gap-px bg-line/70",
          single ? "grid-cols-1" : "grid-cols-2",
        )}
      >
        {media.map((item) => {
          const video = item.type === "video" || isVideoUrl(item.url);
          return (
            <figure
              key={item.id}
              className={cn(
                "relative overflow-hidden bg-surface",
                single ? "aspect-[4/3] max-h-[560px]" : "aspect-square",
              )}
            >
              {video ? (
                <video
                  src={item.url}
                  poster={item.poster}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={item.alt}
                  className="size-full object-cover"
                />
              ) : (
                <Image
                  src={item.url}
                  alt={item.alt}
                  fill
                  sizes={single ? "(max-width: 768px) 100vw, 680px" : "(max-width: 768px) 50vw, 340px"}
                  className="object-cover transition-transform duration-500 hover:scale-[1.015]"
                />
              )}
              {video ? (
                <span className="pointer-events-none absolute left-3 top-3 flex items-center gap-1 rounded-full bg-ink/75 px-2.5 py-1 font-code text-[0.55rem] uppercase tracking-[0.1em] text-white backdrop-blur">
                  <Play className="size-2.5 fill-current" /> Clip
                </span>
              ) : null}
            </figure>
          );
        })}
      </div>
    </div>
  );
}
