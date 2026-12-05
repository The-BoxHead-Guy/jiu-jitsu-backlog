import type { ClassNote, ClassNoteType, TechniqueDraft } from "../data";
import type { GamePlan } from "../repository";
import { parseNoteLines, splitSteps } from "./note-lines";

export const CLASS_NOTE_TYPES: ClassNoteType[] = ["Gi", "No-Gi", "Open mat"];
export const CLASS_NOTE_TITLE_MAX = 120;
export const CLASS_NOTE_BODY_MAX = 8_000;

export function isClassNoteType(value: string): value is ClassNoteType {
  return (CLASS_NOTE_TYPES as string[]).includes(value);
}

/** Accent-insensitive search term used by the bitácora filter. */
export function normalizeSearchTerm(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function filterClassNotes(
  notes: ClassNote[],
  {
    type,
    query,
    excludedId,
  }: { type: ClassNoteType | "Todos"; query: string; excludedId?: number | undefined },
): ClassNote[] {
  const term = normalizeSearchTerm(query.trim());
  return notes.filter((note) => {
    if (note.id === excludedId) return false;
    if (type !== "Todos" && note.type !== type) return false;
    if (!term) return true;
    return normalizeSearchTerm(`${note.date} ${note.title} ${note.body}`).includes(term);
  });
}

export type ClassNoteGroup = { date: string; notes: ClassNote[] };

/** Groups notes by date, newest first, preserving same-day insertion order. */
export function groupClassNotesByDate(notes: ClassNote[]): ClassNoteGroup[] {
  const sorted = [...notes].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const groups: ClassNoteGroup[] = [];
  for (const note of sorted) {
    const last = groups.at(-1);
    if (last && last.date === note.date) last.notes.push(note);
    else groups.push({ date: note.date, notes: [note] });
  }
  return groups;
}

export function deriveClassNoteTitle(
  note: Pick<ClassNote, "title" | "body">,
  maxLength = 80,
): string {
  const first = parseNoteLines(note.body)[0]?.text ?? "";
  const title = note.title.trim() || first || "Bitácora sin título";
  return title.length > maxLength ? `${title.slice(0, maxLength - 3)}…` : title;
}

export function buildTechniqueInitial(body: string): Partial<TechniqueDraft> {
  return {
    steps: splitSteps(body),
    description: parseNoteLines(body).find((line) => line.kind === "paragraph")?.text ?? "",
    position: "",
  };
}

export function buildPlanChoices(body: string): string[] {
  return splitSteps(body).slice(0, 3);
}

export function buildGamePlan(title: string, choices: string[], notes: string[]): GamePlan {
  const pairs = choices
    .map((choice, index) => ({ choice: choice.trim(), note: notes[index] ?? "" }))
    .filter((pair) => pair.choice);
  return {
    title: title.trim(),
    choices: pairs.map((pair) => pair.choice),
    notes: pairs.map((pair) => pair.note),
  };
}
