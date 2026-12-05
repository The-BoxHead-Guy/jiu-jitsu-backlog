import { describe, expect, it } from "vitest";

import { seedState, trainingStateSchema } from "../repository";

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

  it("defaults a legacy payload without classNotes to an empty list", () => {
    const state: Record<string, unknown> = { ...seedState() };
    delete state["classNotes"];
    const parsed = trainingStateSchema.parse(state);
    expect(parsed.classNotes).toEqual([]);
  });

  it("rejects a classNote body longer than 8000 characters", () => {
    const state = seedState();
    state.classNotes[0]!.body = "x".repeat(8_001);
    expect(trainingStateSchema.safeParse(state).success).toBe(false);
  });
});
