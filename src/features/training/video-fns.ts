import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { YOUTUBE_ID_PATTERN } from "@/lib/youtube";
import { fetchYouTubeTitle, type YouTubeTitleResult } from "@/lib/youtube-title";

const inputSchema = z.object({
  videoId: z.string().regex(YOUTUBE_ID_PATTERN),
});

export type VideoTitleResult = YouTubeTitleResult;

export const fetchVideoTitle = createServerFn({ method: "POST" })
  .validator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }): Promise<VideoTitleResult> => fetchYouTubeTitle(data.videoId));
