import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { ClassesPage } from "@/features/training/classes-page";
import {
  seedState,
  type TrainingRepository,
  type TrainingState,
} from "@/features/training/repository";
import { TrainingProvider } from "@/features/training/store";

beforeAll(() => {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
  Element.prototype.scrollIntoView = () => {};
});

function createRepository(loaded: TrainingState) {
  const save = vi.fn(async (_profileId: string, _state: TrainingState) => {});
  const repository: TrainingRepository = {
    load: vi.fn(async () => loaded),
    save,
  };
  return { repository, save };
}

function setup(state: TrainingState = seedState()) {
  const { repository, save } = createRepository(state);
  render(
    <TrainingProvider repository={repository}>
      <ClassesPage />
    </TrainingProvider>,
  );
  return { save };
}

describe("Classes route", () => {
  it("persists a new classNote while typing and keeps it out of an empty draft", async () => {
    const { save } = setup();
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: /Nueva bitácora/i }));
    const editor = screen.getByLabelText("Bitácora");
    fireEvent.change(editor, { target: { value: "* Nuevo paso\n1. Nueva opción" } });

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1), { timeout: 3000 });
    const created = save.mock.calls[0]![1].classNotes[0];
    expect(created?.body).toBe("* Nuevo paso\n1. Nueva opción");

    // The draft card is still mounted; only one copy of the new note is shown.
    expect(screen.getAllByLabelText("Bitácora")).toHaveLength(1);
  });

  it("discards an empty draft without saving", async () => {
    const { save } = setup();
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: /Nueva bitácora/i }));
    fireEvent.click(screen.getByRole("button", { name: "Cerrar borrador" }));

    expect(save).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Bitácora")).not.toBeInTheDocument();
    expect(screen.getAllByText("Gi").length).toBeGreaterThan(0);
  });

  it("does not persist a draft that becomes empty after its first save", async () => {
    const { save } = setup();
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: /Nueva bitácora/i }));
    const editor = screen.getByLabelText("Bitácora");
    fireEvent.change(editor, { target: { value: "* Algo escrito" } });
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1), { timeout: 3000 });

    fireEvent.change(editor, { target: { value: "" } });
    fireEvent.blur(editor);

    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0]![1].classNotes[0]?.body).toBe("* Algo escrito");
  });

  it("narrows the list by modality and text without accent sensitivity", async () => {
    setup();
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    fireEvent.click(screen.getByRole("button", { name: "No-Gi" }));
    expect(screen.queryByText("Guardia cerrada: tronco y bifurcación")).not.toBeInTheDocument();
    expect(screen.getByText("Pases y control lateral")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Todos" }));
    fireEvent.change(screen.getByLabelText("Filtrar bitácoras"), {
      target: { value: "BIFURCACION" },
    });

    const card = screen.getByText("Guardia cerrada: tronco y bifurcación").closest("article")!;
    expect(within(card).getByText(/Cambiar al armbar/)).toBeInTheDocument();
    expect(screen.queryByText("Pases y control lateral")).not.toBeInTheDocument();
  });

  it("promotes the seeded note to a technique with its seven steps", async () => {
    const { save } = setup();
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    const card = screen.getByText("Guardia cerrada: tronco y bifurcación").closest("article")!;
    fireEvent.click(within(card).getByRole("button", { name: /Convertir en técnica/i }));

    const steps = screen.getByLabelText("Pasos (uno por línea)") as HTMLTextAreaElement;
    expect(steps.value.split("\n")).toHaveLength(7);

    fireEvent.change(screen.getByLabelText("Nombre de la técnica"), {
      target: { value: "Triángulo desde guardia" },
    });
    fireEvent.change(screen.getByLabelText("Categoría"), { target: { value: "Sumisión" } });
    fireEvent.change(screen.getByLabelText("Posición"), { target: { value: "Guardia cerrada" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear técnica" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const created = save.mock.calls[0]![1].techniques.at(-1)!;
    expect(created.name).toBe("Triángulo desde guardia");
    expect(created.steps).toHaveLength(7);
    expect(created.steps[0]).toBe("Romper la postura tirando de la solapa y la manga");
  });

  it("preserves the existing plan notes of the promoted choices", async () => {
    const state = seedState();
    state.gamePlan = { title: "", choices: [], notes: ["nota existente"] };
    const { save } = setup(state);
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    const card = screen.getByText("Guardia cerrada: tronco y bifurcación").closest("article")!;
    fireEvent.click(within(card).getByRole("button", { name: /Convertir en plan de juego/i }));
    fireEvent.click(screen.getByLabelText(/sustituye el plan de juego actual/i));
    fireEvent.click(screen.getByRole("button", { name: "Guardar plan" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0]![1].gamePlan.notes[0]).toBe("nota existente");
  });

  it("promotes the note to three game plan choices behind the confirmation", async () => {
    const { save } = setup();
    await waitFor(() =>
      expect(screen.getByText("Guardia cerrada: tronco y bifurcación")).toBeInTheDocument(),
    );

    const card = screen.getByText("Guardia cerrada: tronco y bifurcación").closest("article")!;
    fireEvent.click(within(card).getByRole("button", { name: /Convertir en plan de juego/i }));

    expect((screen.getByLabelText("Opción 1") as HTMLInputElement).value).toContain(
      "Romper la postura",
    );
    expect((screen.getByLabelText("Opción 3") as HTMLInputElement).value).toContain(
      "Controlar la cabeza",
    );

    const saveButton = screen.getByRole("button", { name: "Guardar plan" });
    expect(saveButton).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/sustituye el plan de juego actual/i));
    expect(saveButton).not.toBeDisabled();
    fireEvent.click(saveButton);

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    expect(save.mock.calls[0]![1].gamePlan.choices).toHaveLength(3);
  });
});
