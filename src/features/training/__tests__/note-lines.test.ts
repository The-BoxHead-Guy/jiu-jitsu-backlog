import { describe, expect, it } from "vitest";

import { initialClassNotes } from "../data";
import { parseNoteLines, splitSteps } from "../lib/note-lines";

const closedGuardNote = initialClassNotes[0]!.body;

describe("parseNoteLines", () => {
  it("classifies the motivating note as paragraphs, four bullets and three options", () => {
    const lines = parseNoteLines(closedGuardNote);
    expect(lines.filter((line) => line.kind === "bullet")).toHaveLength(4);
    expect(lines.filter((line) => line.kind === "ordered")).toHaveLength(3);
    expect(lines.filter((line) => line.kind === "paragraph").map((line) => line.text)).toEqual([
      "Hoy trabajamos la guardia cerrada. La idea es cerrar el triangulo antes de que el rival se levante, controlando la postura desde el primer segundo.",
      "Fin del tronco. Si el rival esconde el brazo:",
    ]);
    expect(lines.filter((line) => line.kind === "ordered").map((line) => line.marker)).toEqual([
      1, 2, 3,
    ]);
  });

  it("marks the first line and every line after a blank as a block start", () => {
    const lines = parseNoteLines("Contexto\n\n* uno\n* dos\n\n1. tres");
    expect(lines.map((line) => line.blockStart)).toEqual([true, true, false, true]);
  });

  it("turns dash lists into bullets", () => {
    expect(parseNoteLines("- uno\n- dos")).toEqual([
      { kind: "bullet", text: "uno", blockStart: true },
      { kind: "bullet", text: "dos", blockStart: false },
    ]);
  });

  it("turns bullet prefixes without a space into bullets", () => {
    expect(parseNoteLines("*paso\n-paso")).toEqual([
      { kind: "bullet", text: "paso", blockStart: true },
      { kind: "bullet", text: "paso", blockStart: false },
    ]);
  });

  it("keeps mixed paragraphs and lists in order", () => {
    expect(parseNoteLines("Contexto\n\n* paso\n1) opcion")).toEqual([
      { kind: "paragraph", text: "Contexto", blockStart: true },
      { kind: "bullet", text: "paso", blockStart: true },
      { kind: "ordered", marker: 1, text: "opcion", blockStart: false },
    ]);
  });

  it("keeps prose as a single paragraph", () => {
    expect(parseNoteLines("Solo un parrafo de texto.")).toEqual([
      { kind: "paragraph", text: "Solo un parrafo de texto.", blockStart: true },
    ]);
  });

  it("does not rewrite the text it receives", () => {
    expect(parseNoteLines("  **Fuerte** y sin corregir  ")).toEqual([
      { kind: "paragraph", text: "**Fuerte** y sin corregir", blockStart: true },
    ]);
  });
});

describe("splitSteps", () => {
  it("returns the seven non-empty steps with markers stripped", () => {
    const steps = splitSteps(closedGuardNote);
    expect(steps).toHaveLength(7);
    expect(steps[0]).toBe("Romper la postura tirando de la solapa y la manga");
    expect(steps[6]).toBe("Volver a guardia y reiniciar el ataque");
  });

  it("returns nothing for a note with only prose", () => {
    expect(splitSteps("Solo prosa sin listas.")).toEqual([]);
  });
});
