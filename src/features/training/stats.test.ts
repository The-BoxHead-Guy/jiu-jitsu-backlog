import { describe, expect, it } from "vitest";

import type { Session } from "./data";
import { currentWeekDays, sessionsThisWeek, trainingStreak, weeklyMinutes } from "./stats";

const TODAY = "2026-11-28";

function session(id: number, date: string, duration = 60): Session {
  return { id, date, title: `Sesión ${id}`, type: "Gi", duration, techniques: [], note: "" };
}

describe("training stats", () => {
  it("groups minutes by Monday-based weekday and keeps empty days at zero", () => {
    const minutes = weeklyMinutes(
      [session(1, "2026-11-23", 90), session(2, "2026-11-25", 60), session(3, "2026-11-20", 30)],
      TODAY,
    );
    expect(minutes).toEqual([90, 0, 60, 0, 0, 0, 0]);
    expect(currentWeekDays(TODAY)).toEqual([
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
      "2026-11-26",
      "2026-11-27",
      "2026-11-28",
      "2026-11-29",
    ]);
  });

  it("counts only sessions from the current week", () => {
    const sessions = [session(1, "2026-11-23"), session(2, "2026-11-22")];
    expect(sessionsThisWeek(sessions, TODAY).map((item) => item.id)).toEqual([1]);
  });

  it("counts consecutive weeks up to the current week", () => {
    const sessions = [session(1, "2026-11-09"), session(2, "2026-11-16"), session(3, "2026-11-23")];
    expect(trainingStreak(sessions, TODAY)).toBe(3);
  });

  it("still counts a streak that ended last week and breaks on an older gap", () => {
    expect(trainingStreak([session(1, "2026-11-16")], TODAY)).toBe(1);
    expect(trainingStreak([session(1, "2026-11-09")], TODAY)).toBe(0);
  });
});
