export type NoteLine =
  | { kind: "paragraph"; text: string; blockStart: boolean }
  | { kind: "bullet"; text: string; blockStart: boolean }
  | { kind: "ordered"; marker: number; text: string; blockStart: boolean };

const bulletPattern = /^[*\-•](?!\*)\s*(.*)$/;
const orderedPattern = /^(\d+)[.)]\s*(.*)$/;

/**
 * Classifies the lines of a free-form note without rewriting them.
 * Blank lines only separate blocks; nothing is normalized or corrected.
 */
export function parseNoteLines(body: string): NoteLine[] {
  const lines = body.trim().split(/\r?\n/);
  const result: NoteLine[] = [];
  let blockStart = true;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      blockStart = true;
      continue;
    }

    const bullet = line.match(bulletPattern);
    if (bullet) {
      const text = bullet[1]!.trim();
      if (text) result.push({ kind: "bullet", text, blockStart });
      blockStart = false;
      continue;
    }

    const ordered = line.match(orderedPattern);
    if (ordered) {
      const text = ordered[2]!.trim();
      if (text) result.push({ kind: "ordered", marker: Number(ordered[1]), text, blockStart });
      blockStart = false;
      continue;
    }

    result.push({ kind: "paragraph", text: line, blockStart });
    blockStart = false;
  }

  return result;
}

/** Non-empty bullet and ordered texts with their markers stripped. */
export function splitSteps(body: string): string[] {
  return parseNoteLines(body)
    .filter((line) => line.kind !== "paragraph")
    .map((line) => line.text);
}
