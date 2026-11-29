import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { seedState, type TrainingRepository, type TrainingState } from "./repository";
import { TrainingProvider, useTraining } from "./store";

function Probe() {
  const { sessions, joined, saveStatus, addSession } = useTraining();
  return (
    <>
      <span data-testid="sessions">{sessions.length}</span>
      <span data-testid="joined">{joined.length}</span>
      <span data-testid="status">{saveStatus}</span>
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
});
