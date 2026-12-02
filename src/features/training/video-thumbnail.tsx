import { useEffect, useState } from "react";
import { Video } from "lucide-react";

import { youTubeThumbnailUrl, type YouTubeThumbnailVariant } from "@/lib/youtube";

const VARIANTS: YouTubeThumbnailVariant[] = ["maxresdefault", "sddefault", "hqdefault"];

/** Renders the best available YouTube thumbnail, ending on a muted icon tile. */
export function VideoThumbnail({
  videoId,
  alt,
  className,
}: {
  videoId: string;
  alt: string;
  className?: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setAttempt(0);
    setFailed(false);
  }, [videoId]);

  if (failed) {
    return (
      <span className={`video-thumb-fallback ${className ?? ""}`}>
        <Video aria-hidden="true" />
        {alt ? <span className="sr-only">{alt}</span> : null}
      </span>
    );
  }

  return (
    <img
      key={`${videoId}-${attempt}`}
      className={className}
      src={youTubeThumbnailUrl(videoId, VARIANTS[attempt])}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        if (attempt < VARIANTS.length - 1) setAttempt((value) => value + 1);
        else setFailed(true);
      }}
    />
  );
}
