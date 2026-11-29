import type { Session } from "./data";
import { addDaysISO, parseLocalDate, toISODate, todayISO } from "@/lib/dates";

const MAX_STREAK_WEEKS = 520;

function weekdayIndex(iso: string): number {
  return (parseLocalDate(iso).getDay() + 6) % 7;
}

/** Monday-based week start for a date-only string. */
export function startOfWeek(iso: string): string {
  return addDaysISO(iso, -weekdayIndex(iso));
}

export function currentWeekDays(today = todayISO()): string[] {
  const monday = startOfWeek(today);
  return Array.from({ length: 7 }, (_, index) => addDaysISO(monday, index));
}

export function sessionsThisWeek(sessions: Session[], today = todayISO()): Session[] {
  const week = startOfWeek(today);
  return sessions.filter((session) => startOfWeek(session.date) === week);
}

/** Minutes trained per day, Monday first; empty days are 0. */
export function weeklyMinutes(sessions: Session[], today = todayISO()): number[] {
  const minutes = [0, 0, 0, 0, 0, 0, 0];
  for (const session of sessionsThisWeek(sessions, today)) {
    const index = weekdayIndex(session.date);
    minutes[index] = (minutes[index] ?? 0) + session.duration;
  }
  return minutes;
}

export function sessionsInMonth(sessions: Session[], today = todayISO()): Session[] {
  const month = today.slice(0, 7);
  return sessions.filter((session) => session.date.slice(0, 7) === month);
}

export function previousMonth(sessions: Session[], today = todayISO()): Session[] {
  const date = parseLocalDate(`${today.slice(0, 7)}-01`);
  date.setMonth(date.getMonth() - 1);
  const month = toISODate(date).slice(0, 7);
  return sessions.filter((session) => session.date.slice(0, 7) === month);
}

export function totalMinutes(sessions: Session[]): number {
  return sessions.reduce((sum, session) => sum + session.duration, 0);
}

/**
 * Consecutive Monday-based weeks with at least one session, ending in the
 * current or previous week. An older most-recent session means the streak is
 * broken (0).
 */
export function trainingStreak(sessions: Session[], today = todayISO()): number {
  const weeks = new Set(sessions.map((session) => startOfWeek(session.date)));
  let cursor = startOfWeek(today);

  if (!weeks.has(cursor)) {
    cursor = addDaysISO(cursor, -7);
    if (!weeks.has(cursor)) return 0;
  }

  let streak = 0;
  while (streak < MAX_STREAK_WEEKS && weeks.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -7);
  }
  return streak;
}
