import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { seedState, type TrainingRepository, type TrainingState } from "./repository";
import { TrainingProvider, useTraining } from "./store";

function Probe() {
  const {
    sessions,
    bitacoras,
    joined,
    saveStatus,
    addSession,
    addBitacora,
    updateBitacora,
    deleteBitacora,
    techniques,
    createTechnique,
    updateTechnique,
    deleteTechnique,
  } = useTraining();
  return (
    <>
      <span data-testid="sessions">{sessions.length}</span>
      <span data-testid="bitacoras">{bitacoras.length}</span>
      <span data-testid="joined">{joined.length}</span>
      <span data-testid="status">{saveStatus}</span>
      <span data-testid="techniques">{techniques.length}</span>
      <span data-testid="last-technique">{techniques.at(-1)?.name ?? ""}</span>
      <button
        onClick={() =>
          addSession({
            date: "2026-11-27",
            title: "Sesión de prueba",
            type: "Gi",
            duration: 60,
            techniques: [],
            note: "",
          })
        }
      >
        add
      </button>
      <button
        onClick={() =>
          createTechnique({
            name: "Nueva técnica",
            category: "Sumisión",
            position: "Guardia cerrada",
            status: "Por aprender",
            description: "",
            steps: [],
            videos: [{ id: "dQw4w9WgXcQ", title: "" }],
          })
        }
      >
        create
      </button>
      <button
        onClick={() =>
          updateTechnique(7, {
            name: "Editada",
            category: "Sumisión",
            position: "Guardia cerrada",
            description: "",
            steps: [],
            videos: [],
          })
        }
      >
        update
      </button>
      <button onClick={() => deleteTechnique(7)}>delete</button>
      <button
        onClick={() =>
          addBitacora({
            date: "2026-11-28",
            type: "Gi",
            title: "Clase de prueba",
            body: "* Paso uno\n1. Opción uno",
          })
        }
      >
        add-bitacora
      </button>
      <button onClick={() => updateBitacora(3, { body: "Cuerpo editado" })}>update-bitacora</button>
      <button onClick={() => deleteBitacora(3)}>delete-bitacora</button>
    </>
  );
}

function createRepository(loaded: TrainingState) {
  const load = vi.fn(async () => loaded);
  const save = vi.fn(async (_profileId: string, _state: TrainingState) => {});
  return { repository: { load, save } satisfies TrainingRepository, load, save };
}

describe("TrainingProvider", () => {
  it("hydrates state from the repository", async () => {
    const loaded = seedState();
    loaded.joined = [1, 2];
    const { repository, load } = createRepository(loaded);

    render(
      <TrainingProvider repository={repository}>
        <Probe />
      </TrainingProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("joined")).toHaveTextContent("2"));
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("persists the full next state after a mutation", async () => {
    const { repository, save } = createRepository(seedState());

    render(
      <TrainingProvider repository={repository}>
        <Probe />
      </TrainingProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("sessions")).toHaveTextContent("5"));
    fireEvent.click(screen.getByRole("button", { name: "add" }));

    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const saved = save.mock.calls[0]?.[1];
    expect(saved?.sessions).toHaveLength(6);
    expect(saved?.sessions[0]?.title).toBe("Sesión de prueba");
    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("idle"));
  });

  it("creates, updates and deletes a technique through the repository", async () => {
    const { repository, save } = createRepository(seedState());

    render(
      <TrainingProvider repository={repository}>
        <Probe />
      </TrainingProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("techniques")).toHaveTextContent("6"));

    fireEvent.click(screen.getByRole("button", { name: "create" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const created = save.mock.calls[0]?.[1].techniques.at(-1);
    expect(created).toMatchObject({
      id: 7,
      name: "Nueva técnica",
      progress: 0,
      sessions: 0,
      videos: [{ id: "dQw4w9WgXcQ", title: "" }],
    });

    fireEvent.click(screen.getByRole("button", { name: "update" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    const updated = save.mock.calls[1]?.[1].techniques.at(-1);
    expect(updated).toMatchObject({ id: 7, name: "Editada", progress: 0, sessions: 0 });

    fireEvent.click(screen.getByRole("button", { name: "delete" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(3));
    const deleted = save.mock.calls[2]?.[1].techniques;
    expect(deleted?.some((technique) => technique.id === 7)).toBe(false);
  });

  it("creates, updates and deletes a bitacora through the repository", async () => {
    const { repository, save } = createRepository(seedState());

    render(
      <TrainingProvider repository={repository}>
        <Probe />
      </TrainingProvider>,
    );

    await waitFor(() => expect(screen.getByTestId("bitacoras")).toHaveTextContent("2"));

    fireEvent.click(screen.getByRole("button", { name: "add-bitacora" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1));
    const created = save.mock.calls[0]?.[1].bitacoras[0];
    expect(created).toMatchObject({
      id: 3,
      title: "Clase de prueba",
      body: "* Paso uno\n1. Opción uno",
    });

    fireEvent.click(screen.getByRole("button", { name: "update-bitacora" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2));
    const updated = save.mock.calls[1]?.[1].bitacoras.find((bitacora) => bitacora.id === 3);
    expect(updated?.body).toBe("Cuerpo editado");

    fireEvent.click(screen.getByRole("button", { name: "delete-bitacora" }));
    await waitFor(() => expect(save).toHaveBeenCalledTimes(3));
    const remaining = save.mock.calls[2]?.[1].bitacoras;
    expect(remaining?.some((bitacora) => bitacora.id === 3)).toBe(false);
  });
});
