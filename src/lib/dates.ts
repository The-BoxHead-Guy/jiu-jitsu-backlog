const longDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const weekdayDateFormatter = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
});

/** Formats a Date as YYYY-MM-DD using local calendar fields, never UTC. */
export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}

/** Date-only strings represent a local calendar day, so keep them out of UTC parsing. */
export function parseLocalDate(iso: string): Date {
  const [year = 1970, month = 1, day = 1] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function addDaysISO(iso: string, days: number): string {
  const date = parseLocalDate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function daysAgoISO(days: number, from: Date = new Date()): string {
  return addDaysISO(todayISO(from), -days);
}

export function formatLongDate(iso: string): string {
  return longDateFormatter.format(parseLocalDate(iso));
}

export function formatWeekdayDate(iso: string): string {
  return weekdayDateFormatter.format(parseLocalDate(iso));
}

export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(parseLocalDate(iso));
}

/** Whole days between two date-only strings (positive when `iso` is in the past). */
export function daysBetween(fromISO: string, toISO: string): number {
  const from = parseLocalDate(fromISO);
  const to = parseLocalDate(toISO);
  return Math.round((from.getTime() - to.getTime()) / 86_400_000);
}

export function relativeDateLabel(iso: string, today = todayISO()): string {
  const days = daysBetween(today, iso);
  if (days === 0) return "Hoy";
  if (days === 1) return "Ayer";
  if (days > 1 && days < 7) return `Hace ${days} días`;
  return formatShortDate(iso);
}
