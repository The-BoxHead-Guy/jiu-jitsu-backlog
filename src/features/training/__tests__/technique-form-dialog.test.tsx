import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { seedState, type TrainingRepository, type TrainingState } from "../repository";
import { TrainingProvider } from "../store";
import { TechniqueFormDialog } from "../technique-form-dialog";

vi.mock("../video-fns", () => ({
  fetchVideoTitle: vi.fn(async () => ({ ok: true, title: "Título obtenido" })),
}));

beforeAll(() => {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView = () => {};
});

function setup(
  technique: TrainingState["techniques"][number] | null = null,
  state: TrainingState = seedState(),
) {
  const load = vi.fn(async () => state);
  const save = vi.fn(async (_profileId: string, _state: TrainingState) => {});
  const repository: TrainingRepository = { load, save };
  const onOpenChange = vi.fn();

  render(
    <TrainingProvider repository={repository}>
      <TechniqueFormDialog open onOpenChange={onOpenChange} technique={technique} />
    </TrainingProvider>,
  );

  return { save, onOpenChange };
}

function openVideosTab() {
  fireEvent.mouseDown(screen.getByRole("tab", { name: /Videos/ }), { button: 0 });
}

describe("TechniqueFormDialog", () => {
  it("creates a technique with a linked video", async () => {
    const { save, onOpenChange } = setup();

    fireEvent.change(screen.getByLabelText("Nombre de la técnica"), {
      target: { value: "Mi técnica" },
    });
    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Sumisión" } });
    fireEvent.change(screen.getByLabelText("Posición"), { target: { value: "Guardia" } });

    openVideosTab();
    fireEvent.change(screen.getByLabelText("Enlace de YouTube"), {
      target: { value: "https://youtu.be/dQw4w9WgXcQ" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Añadir video/ }));

    expect(screen.getByText("Portada")).toBeInTheDocument();
    expect(document.querySelector('img[src*="dQw4w9WgXcQ"]')).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Crear técnica" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));

    const created = save.mock.calls[0]?.[1].techniques.at(-1);
    expect(created).toMatchObject({
      name: "Mi técnica",
      category: "Sumisión",
      position: "Guardia",
      status: "Por aprender",
      progress: 0,
      sessions: 0,
      videos: [{ id: "dQw4w9WgXcQ", title: "Título obtenido" }],
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("rejects links that are not YouTube", () => {
    setup();

    openVideosTab();
    fireEvent.change(screen.getByLabelText("Enlace de YouTube"), {
      target: { value: "https://vimeo.com/123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Añadir video/ }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enlace de YouTube no válido");
  });

  it("edits metadata without touching progress or sessions", async () => {
    const loaded = seedState();
    const target = loaded.techniques[0]!;
    target.progress = 42;
    target.sessions = 7;

    const { save } = setup(target, loaded);
    fireEvent.change(screen.getByLabelText("Nombre de la técnica"), {
      target: { value: "Renombrada" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const updated = save.mock.calls[0]?.[1].techniques.find(
      (technique) => technique.id === target.id,
    );
    expect(updated).toMatchObject({ name: "Renombrada", progress: 42, sessions: 7 });
  });

  it("deletes only after the second confirmation", async () => {
    const loaded = seedState();
    const target = loaded.techniques[0]!;
    const { save } = setup(target, loaded);

    fireEvent.click(screen.getByRole("button", { name: /Eliminar técnica/ }));
    expect(save).not.toHaveBeenCalled();
    expect(screen.getByText(/¿Eliminar «/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const ids = save.mock.calls[0]?.[1].techniques.map((technique) => technique.id);
    expect(ids).not.toContain(target.id);
  });
});
