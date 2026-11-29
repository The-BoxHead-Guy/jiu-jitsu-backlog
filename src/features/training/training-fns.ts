import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie } from "@tanstack/react-start/server";

import { events, initialTechniques } from "./data";
import { trainingStateSchema, type TrainingState } from "./repository";

export const PROFILE_COOKIE = "jjb_profile";
export const PROFILE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PROFILE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

const knownTechniqueIds = new Set(initialTechniques.map((technique) => technique.id));
const knownEventIds = new Set(events.map((event) => event.id));

function ensureProfileId(): string {
  const current = getCookie(PROFILE_COOKIE);
  if (current && PROFILE_ID_PATTERN.test(current)) return current;

  const profileId = crypto.randomUUID();
  setCookie(PROFILE_COOKIE, profileId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: PROFILE_MAX_AGE_SECONDS,
    secure: process.env["NODE_ENV"] === "production",
  });
  return profileId;
}

function hasKnownIds(state: TrainingState): boolean {
  return (
    state.techniques.every((technique) => knownTechniqueIds.has(technique.id)) &&
    state.joined.every((id) => knownEventIds.has(id))
  );
}

export const getTrainingState = createServerFn({ method: "GET" }).handler(async () => {
  const profileId = ensureProfileId();
  const { blobTrainingRepository } = await import("@/server/training-repository");
  return blobTrainingRepository.load(profileId);
});

export type SaveTrainingResult = { ok: true } | { ok: false; error: string };

export const saveTrainingState = createServerFn({ method: "POST" })
  .validator((input: unknown) => trainingStateSchema.parse(input))
  .handler(async ({ data }): Promise<SaveTrainingResult> => {
    const profileId = ensureProfileId();
    if (!hasKnownIds(data)) return { ok: false, error: "invalid_ids" };

    try {
      const { blobTrainingRepository } = await import("@/server/training-repository");
      await blobTrainingRepository.save(profileId, data);
      return { ok: true };
    } catch (error) {
      console.error("Failed to save training profile", error);
      return { ok: false, error: "save_failed" };
    }
  });
