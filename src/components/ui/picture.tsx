import { preload } from "react-dom";
import { getMedia, mediaSrc, mediaSrcSet } from "@/lib/media";

type PictureProps = {
  file: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  decorative?: boolean;
  showLabel?: boolean;
};

export function Picture({ file, sizes = "100vw", priority = false, className = "", imgClassName = "", decorative = false, showLabel = true }: PictureProps) {
  const entry = getMedia()[file];
  if (!entry) return null;
  const avif = mediaSrcSet(file, "avif");
  if (priority) {
    preload(mediaSrc(file, 1280, "avif"), { as: "image", imageSrcSet: avif, imageSizes: sizes, fetchPriority: "high", type: "image/avif" });
  }
  return (
    <picture className={`${/\babsolute\b/.test(className) ? "" : "relative "}block overflow-hidden ${className}`}>
      <source type="image/avif" srcSet={avif} sizes={sizes} />
      <source type="image/webp" srcSet={mediaSrcSet(file, "webp")} sizes={sizes} />
      <img
        src={mediaSrc(file, 1280, "webp")}
        alt={decorative ? "" : entry.alt}
        width={entry.width}
        height={entry.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding={priority ? "sync" : "async"}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
      {entry.illustrative && showLabel ? <IllustrativeChip /> : null}
    </picture>
  );
}

export function IllustrativeChip({ className = "" }: { className?: string }) {
  return (
    <span className={`pointer-events-none absolute bottom-2 right-2 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-paper/85 backdrop-blur ${className}`}>
      Illustrative image
    </span>
  );
}
