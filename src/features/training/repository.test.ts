import { describe, expect, it } from "vitest";

import { seedState, trainingStateSchema } from "./repository";

function stateWithoutVideos() {
  const state = seedState();
  const technique: Record<string, unknown> = { ...state.techniques[0] };
  delete technique["videos"];
  return { ...state, techniques: [technique] };
}

describe("training state schema", () => {
  it("accepts a legacy technique without videos and defaults them to an empty list", () => {
    const parsed = trainingStateSchema.parse(stateWithoutVideos());
    expect(parsed.techniques[0]?.videos).toEqual([]);
  });

  it("rejects more than ten videos on one technique", () => {
    const state = seedState();
    state.techniques[0]!.videos = Array.from({ length: 11 }, () => ({
      id: "abcdefghijk",
      title: "",
    }));
    expect(trainingStateSchema.safeParse(state).success).toBe(false);
  });

  it("rejects a video with an invalid id", () => {
    const state = seedState();
    state.techniques[0]!.videos = [{ id: "short", title: "" }];
    expect(trainingStateSchema.safeParse(state).success).toBe(false);
  });
});
