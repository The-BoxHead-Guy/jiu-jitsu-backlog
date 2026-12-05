import { describe, expect, it } from "vitest";

import { parseNoteLines, splitSteps } from "./note-lines";

const guardiaCerradaNote = `Hoy trabajamos la guardia cerrada. Cerramos el triangulo antes de que el rival se levante.

* Romper la postura tirando de la solapa
* Subir la pierna por el hombro
* Controlar la cabeza con la mano libre
* Ajustar el angulo antes de apretar

Fin del tronco. Si el rival esconde el brazo:

1. Cambiar al armbar
2. Pasar a la omoplata
3. Volver a guardia`;

describe("parseNoteLines", () => {
  it("classifies the motivating note as paragraphs, four bullets and three options", () => {
    const lines = parseNoteLines(guardiaCerradaNote);
    expect(lines.filter((line) => line.kind === "bullet")).toHaveLength(4);
    expect(lines.filter((line) => line.kind === "ordered")).toHaveLength(3);
    expect(lines.filter((line) => line.kind === "paragraph").map((line) => line.text)).toEqual([
      "Hoy trabajamos la guardia cerrada. Cerramos el triangulo antes de que el rival se levante.",
      "Fin del tronco. Si el rival esconde el brazo:",
    ]);
    expect(lines.filter((line) => line.kind === "ordered").map((line) => line.marker)).toEqual([
      1, 2, 3,
    ]);
  });

  it("turns dash lists into bullets", () => {
    expect(parseNoteLines("- uno\n- dos")).toEqual([
      { kind: "bullet", text: "uno" },
      { kind: "bullet", text: "dos" },
    ]);
  });

  it("keeps mixed paragraphs and lists in order", () => {
    expect(parseNoteLines("Contexto\n\n* paso\n1) opcion")).toEqual([
      { kind: "paragraph", text: "Contexto" },
      { kind: "bullet", text: "paso" },
      { kind: "ordered", marker: 1, text: "opcion" },
    ]);
  });

  it("keeps prose as a single paragraph", () => {
    expect(parseNoteLines("Solo un parrafo de texto.")).toEqual([
      { kind: "paragraph", text: "Solo un parrafo de texto." },
    ]);
  });

  it("does not rewrite the text it receives", () => {
    expect(parseNoteLines("  **Fuerte** y sin corregir  ")).toEqual([
      { kind: "paragraph", text: "**Fuerte** y sin corregir" },
    ]);
  });
});

describe("splitSteps", () => {
  it("returns the seven non-empty steps with markers stripped", () => {
    const steps = splitSteps(guardiaCerradaNote);
    expect(steps).toHaveLength(7);
    expect(steps[0]).toBe("Romper la postura tirando de la solapa");
    expect(steps[6]).toBe("Volver a guardia");
  });

  it("returns nothing for a note with only prose", () => {
    expect(splitSteps("Solo prosa sin listas.")).toEqual([]);
  });
});
