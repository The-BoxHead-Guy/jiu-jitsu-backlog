import { describe, it, expect } from "vitest";
import { buildInitialSessions, filterSessions, initialSessions } from "./data";
describe("training history", () => {
  it("includes the last three months of training", () => {
    expect(filterSessions(initialSessions, 3).map((s) => s.id)).toEqual([1, 2, 3, 4, 5]);
  });
  it("excludes records older than the selected range", () => {
    expect(filterSessions(initialSessions, 1).some((s) => s.id === 5)).toBe(false);
  });
});

describe("seed session dates", () => {
  it("builds relative dates from the profile's first-run day", () => {
    const sessions = buildInitialSessions(new Date(2027, 2, 15));
    expect(sessions.map((session) => session.date)).toEqual([
      "2027-03-14",
      "2027-03-11",
      "2027-03-08",
      "2027-02-13",
      "2027-01-04",
    ]);
  });
});
