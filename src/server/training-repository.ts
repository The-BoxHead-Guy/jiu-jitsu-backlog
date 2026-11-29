import "@tanstack/react-start/server-only";

import { getStore } from "@netlify/blobs";

import {
  seedState,
  trainingStateSchema,
  type TrainingRepository,
  type TrainingState,
} from "@/features/training/repository";

const STORE_NAME = "jjb-profiles";

function profileKey(profileId: string) {
  return `profile/${profileId}.json`;
}

function trainingStore() {
  // Strong consistency so a save is visible on the next reload.
  return getStore({ name: STORE_NAME, consistency: "strong" });
}

export const blobTrainingRepository: TrainingRepository = {
  async load(profileId: string): Promise<TrainingState> {
    try {
      const stored = await trainingStore().get(profileKey(profileId), { type: "json" });
      const parsed = trainingStateSchema.safeParse(stored);
      if (parsed.success) return parsed.data;
      if (stored !== null) {
        console.error("Stored training profile has an unexpected shape; using seed state");
      }
      return seedState();
    } catch (error) {
      console.error("Failed to read training profile from Netlify Blobs", error);
      return seedState();
    }
  },

  async save(profileId: string, state: TrainingState): Promise<void> {
    await trainingStore().setJSON(profileKey(profileId), state);
  },
};
