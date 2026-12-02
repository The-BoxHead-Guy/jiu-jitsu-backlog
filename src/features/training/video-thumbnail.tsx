import { youTubeThumbnailUrl } from "@/lib/youtube";

/**
 * Renders YouTube's always-available 4:3 thumbnail. The 16:9 containers crop
 * its letterbox bars with `object-fit: cover`, so no runtime fallback is needed.
 */
export function VideoThumbnail({
  videoId,
  alt,
  className,
}: {
  videoId: string;
  alt: string;
  className?: string;
}) {
  return (
    <img
      className={className}
      src={youTubeThumbnailUrl(videoId, "hqdefault")}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
    />
  );
}
