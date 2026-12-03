import { YOUTUBE_ID_PATTERN, youTubeWatchUrl } from "./youtube";

export type YouTubeTitleResult =
  | { ok: true; title: string }
  | { ok: false; error: "invalid_id" | "not_found" | "no_title" | "fetch_failed" };

type FetchLike = (input: URL, init?: RequestInit) => Promise<Response>;

/** Resolves a video title through YouTube's oEmbed endpoint. Never throws. */
export async function fetchYouTubeTitle(
  videoId: string,
  fetchImpl: FetchLike = fetch,
): Promise<YouTubeTitleResult> {
  if (!YOUTUBE_ID_PATTERN.test(videoId)) return { ok: false, error: "invalid_id" };

  const endpoint = new URL("https://www.youtube.com/oembed");
  endpoint.searchParams.set("url", youTubeWatchUrl(videoId));
  endpoint.searchParams.set("format", "json");

  try {
    const response = await fetchImpl(endpoint, {
      signal: AbortSignal.timeout(5_000),
      headers: { accept: "application/json" },
    });
    if (!response.ok) return { ok: false, error: "not_found" };

    const payload = (await response.json()) as { title?: unknown } | null;
    const title = typeof payload?.title === "string" ? payload.title.trim().slice(0, 200) : "";
    return title ? { ok: true, title } : { ok: false, error: "no_title" };
  } catch {
    return { ok: false, error: "fetch_failed" };
  }
}
