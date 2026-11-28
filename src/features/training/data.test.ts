import { describe, it, expect } from "vitest";
import { filterSessions, initialSessions } from "./data";
describe("training history", () => {
  it("includes the last three months of training", () => {
    expect(filterSessions(initialSessions, 3).map((s) => s.id)).toEqual([1, 2, 3, 4, 5]);
  });
  it("excludes records older than the selected range", () => {
    expect(filterSessions(initialSessions, 1).some((s) => s.id === 5)).toBe(false);
  });
});
