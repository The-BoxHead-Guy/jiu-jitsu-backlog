import "@tanstack/react-start/server-only";

import { getStore } from "@netlify/blobs";

const STORE_NAME = "jjb-feedback";

export type FeedbackRecord = {
  rating?: number;
  comment: string;
  path: string;
  profileId: string | null;
  createdAt: string;
};

export async function saveFeedback(record: FeedbackRecord): Promise<void> {
  const key = `feedback/${record.createdAt}-${crypto.randomUUID()}.json`;
  await getStore({ name: STORE_NAME, consistency: "strong" }).setJSON(key, record);
}
