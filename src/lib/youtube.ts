export const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
  "www.youtu.be",
]);

const PATH_PREFIXES = new Set(["shorts", "embed", "live", "v"]);

export type YouTubeThumbnailVariant = "maxresdefault" | "sddefault" | "hqdefault";

function withScheme(input: string): string {
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `https://${input}`;
}

function isValidId(candidate: string | null | undefined): candidate is string {
  return typeof candidate === "string" && YOUTUBE_ID_PATTERN.test(candidate);
}

/** Extracts a YouTube video ID from a link, or accepts a bare 11-character ID. */
export function parseYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_PATTERN.test(trimmed)) return trimmed;

  let url: URL;
  try {
    url = new URL(withScheme(trimmed));
  } catch {
    return null;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) return null;

  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    return isValidId(id) ? id : null;
  }

  if (url.pathname === "/watch" || url.pathname === "/watch/") {
    const id = url.searchParams.get("v");
    return isValidId(id) ? id : null;
  }

  const [prefix, id] = url.pathname.split("/").filter(Boolean);
  if (prefix && PATH_PREFIXES.has(prefix) && isValidId(id)) return id;

  return null;
}

export function youTubeThumbnailUrl(
  id: string,
  variant: YouTubeThumbnailVariant = "maxresdefault",
): string {
  return `https://i.ytimg.com/vi/${id}/${variant}.jpg`;
}

export function youTubeWatchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}

export function youTubeEmbedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}
