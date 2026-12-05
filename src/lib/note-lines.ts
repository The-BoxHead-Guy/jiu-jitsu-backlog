export type NoteLine =
  | { kind: "paragraph"; text: string }
  | { kind: "bullet"; text: string }
  | { kind: "ordered"; marker: number; text: string };

const bulletPattern = /^[*\-•]\s+(.*)$/;
const orderedPattern = /^(\d+)[.)]\s*(.*)$/;

/**
 * Classifies the lines of a free-form note without rewriting them.
 * Blank lines only separate blocks; nothing is normalized or corrected.
 */
export function parseNoteLines(body: string): NoteLine[] {
  const lines = body.trim().split(/\r?\n/);
  const result: NoteLine[] = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const bullet = line.match(bulletPattern);
    if (bullet) {
      const text = bullet[1]!.trim();
      if (text) result.push({ kind: "bullet", text });
      continue;
    }

    const ordered = line.match(orderedPattern);
    if (ordered) {
      const text = ordered[2]!.trim();
      if (text) result.push({ kind: "ordered", marker: Number(ordered[1]), text });
      continue;
    }

    result.push({ kind: "paragraph", text: line });
  }

  return result;
}

/** Non-empty bullet and ordered texts with their markers stripped. */
export function splitSteps(body: string): string[] {
  return parseNoteLines(body)
    .filter((line) => line.kind !== "paragraph")
    .map((line) => line.text);
}
