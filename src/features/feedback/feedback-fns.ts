import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";

import { PROFILE_COOKIE, PROFILE_ID_PATTERN } from "@/features/training/training-fns";

const MAX_COMMENT_LENGTH = 1_000;

const KNOWN_PATHS = new Set([
  "/",
  "/techniques",
  "/progress",
  "/history",
  "/game-plan",
  "/academy",
  "/events",
  "/study",
]);

const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(MAX_COMMENT_LENGTH).optional(),
  path: z.string().max(200).optional(),
  // Honeypot. Real users never see or fill this field.
  website: z.string().max(200).optional(),
});

export type SubmitFeedbackResult = { ok: true } | { ok: false; error: string };

function normalizePath(raw: string | undefined): string | null {
  if (!raw) return null;
  const pathname = raw.split("?")[0] ?? "";
  return KNOWN_PATHS.has(pathname) ? pathname : null;
}

export const submitFeedback = createServerFn({ method: "POST" })
  .validator((input: unknown) => feedbackSchema.parse(input))
  .handler(async ({ data }): Promise<SubmitFeedbackResult> => {
    // Honeypot hits are accepted silently so bots do not learn they were caught.
    if (data.website) return { ok: true };

    const path = normalizePath(data.path);
    if (!path) return { ok: false, error: "invalid_path" };

    const cookie = getCookie(PROFILE_COOKIE);
    const profileId = cookie && PROFILE_ID_PATTERN.test(cookie) ? cookie : null;
    const comment = (data.comment ?? "").trim().slice(0, MAX_COMMENT_LENGTH);
    const createdAt = new Date().toISOString();

    try {
      const { saveFeedback } = await import("@/server/feedback-repository");
      await saveFeedback({
        ...(data.rating === undefined ? {} : { rating: data.rating }),
        comment,
        path,
        profileId,
        createdAt,
      });
      return { ok: true };
    } catch (error) {
      console.error("Failed to save feedback", error);
      return { ok: false, error: "save_failed" };
    }
  });
