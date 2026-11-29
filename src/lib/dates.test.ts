import { describe, expect, it } from "vitest";

import {
  addDaysISO,
  formatLongDate,
  formatShortDate,
  formatWeekdayDate,
  relativeDateLabel,
  todayISO,
} from "./dates";

describe("date helpers", () => {
  it("formats today from local calendar fields instead of UTC", () => {
    expect(todayISO(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
    expect(todayISO(new Date(2026, 11, 31, 0, 30))).toBe("2026-12-31");
  });

  it("moves across month and year boundaries", () => {
    expect(addDaysISO("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysISO("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("formats Spanish long, short and weekday labels", () => {
    expect(formatLongDate("2027-03-15")).toBe("15 de marzo de 2027");
    expect(formatShortDate("2027-03-15")).toBe("15 mar");
    expect(formatWeekdayDate("2027-03-15")).toBe("lunes, 15 de marzo de 2027");
  });

  it("labels recent dates relative to an injected today", () => {
    expect(relativeDateLabel("2027-03-15", "2027-03-15")).toBe("Hoy");
    expect(relativeDateLabel("2027-03-14", "2027-03-15")).toBe("Ayer");
    expect(relativeDateLabel("2027-03-12", "2027-03-15")).toBe("Hace 3 días");
    expect(relativeDateLabel("2027-02-01", "2027-03-15")).toBe("1 feb");
  });
});
