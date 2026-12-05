import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Bitacora, Session, Technique, TechniqueDraft, TechniqueEdit } from "./data";
import {
  seedState,
  type GamePlan,
  type TrainingRepository,
  type TrainingState,
} from "./repository";
import { getTrainingState, saveTrainingState } from "./training-fns";

export type SaveStatus = "idle" | "saving" | "error";

type TrainingStore = {
  techniques: Technique[];
  sessions: Session[];
  bitacoras: Bitacora[];
  review: (id: number) => void;
  addSession: (session: Omit<Session, "id">) => void;
  addBitacora: (draft: Omit<Bitacora, "id">) => number;
  updateBitacora: (id: number, edit: Partial<Omit<Bitacora, "id">>) => void;
  deleteBitacora: (id: number) => void;
  createTechnique: (draft: TechniqueDraft) => number;
  updateTechnique: (id: number, edit: TechniqueEdit) => void;
  deleteTechnique: (id: number) => void;
  joined: number[];
  toggleEvent: (id: number) => void;
  gamePlan: GamePlan;
  saveGamePlan: (plan: GamePlan) => void;
  saveStatus: SaveStatus;
  sessionOpen: boolean;
  setSessionOpen: (open: boolean) => void;
};

const remoteRepository: TrainingRepository = {
  load: () => getTrainingState(),
  save: async (_profileId, state) => {
    const result = await saveTrainingState({ data: state });
    if (!result.ok) throw new Error(result.error);
  },
};

const Context = createContext<TrainingStore | null>(null);

export function TrainingProvider({
  children,
  repository = remoteRepository,
}: {
  children: ReactNode;
  repository?: TrainingRepository;
}) {
  const [state, setState] = useState<TrainingState>(seedState);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [sessionOpen, setSessionOpen] = useState(false);
  const stateRef = useRef(state);
  const dirtyRef = useRef(false);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  const saveSequenceRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    repository
      .load("")
      .then((loaded) => {
        if (cancelled || dirtyRef.current) return;
        stateRef.current = loaded;
        setState(loaded);
      })
      .catch((error: unknown) => {
        console.error("Failed to load training profile", error);
        if (!cancelled) setSaveStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [repository]);

  const commit = useCallback(
    (update: (current: TrainingState) => TrainingState) => {
      const next = update(stateRef.current);
      stateRef.current = next;
      dirtyRef.current = true;
      setState(next);
      setSaveStatus("saving");

      const sequence = ++saveSequenceRef.current;
      saveQueueRef.current = saveQueueRef.current
        .then(() => repository.save("", next))
        .then(() => {
          if (sequence === saveSequenceRef.current) setSaveStatus("idle");
        })
        .catch((error: unknown) => {
          console.error("Failed to save training profile", error);
          if (sequence === saveSequenceRef.current) setSaveStatus("error");
        });
    },
    [repository],
  );

  const value = useMemo<TrainingStore>(
    () => ({
      techniques: state.techniques,
      sessions: state.sessions,
      bitacoras: state.bitacoras,
      joined: state.joined,
      gamePlan: state.gamePlan,
      saveStatus,
      sessionOpen,
      setSessionOpen,
      review: (id) =>
        commit((current) => ({
          ...current,
          techniques: current.techniques.map((technique) => {
            if (technique.id !== id) return technique;
            const progress = Math.min(technique.progress + 10, 100);
            return {
              ...technique,
              progress,
              sessions: technique.sessions + 1,
              status: progress >= 100 ? "Dominada" : "En práctica",
            };
          }),
        })),
      addSession: (session) =>
        commit((current) => ({
          ...current,
          sessions: [
            { ...session, id: Math.max(0, ...current.sessions.map((item) => item.id)) + 1 },
            ...current.sessions,
          ],
        })),
      addBitacora: (draft) => {
        const id = Math.max(0, ...stateRef.current.bitacoras.map((item) => item.id)) + 1;
        commit((current) => ({
          ...current,
          bitacoras: [{ ...draft, id }, ...current.bitacoras],
        }));
        return id;
      },
      updateBitacora: (id, edit) =>
        commit((current) => ({
          ...current,
          bitacoras: current.bitacoras.map((bitacora) =>
            bitacora.id === id ? { ...bitacora, ...edit } : bitacora,
          ),
        })),
      deleteBitacora: (id) =>
        commit((current) => ({
          ...current,
          bitacoras: current.bitacoras.filter((bitacora) => bitacora.id !== id),
        })),
      createTechnique: (draft) => {
        const id = Math.max(0, ...stateRef.current.techniques.map((item) => item.id)) + 1;
        commit((current) => ({
          ...current,
          techniques: [...current.techniques, { ...draft, id, progress: 0, sessions: 0 }],
        }));
        return id;
      },
      updateTechnique: (id, edit) =>
        commit((current) => ({
          ...current,
          techniques: current.techniques.map((technique) =>
            technique.id === id ? { ...technique, ...edit } : technique,
          ),
        })),
      deleteTechnique: (id) =>
        commit((current) => ({
          ...current,
          techniques: current.techniques.filter((technique) => technique.id !== id),
        })),
      toggleEvent: (id) =>
        commit((current) => ({
          ...current,
          joined: current.joined.includes(id)
            ? current.joined.filter((item) => item !== id)
            : [...current.joined, id],
        })),
      saveGamePlan: (plan) => commit((current) => ({ ...current, gamePlan: plan })),
    }),
    [commit, saveStatus, sessionOpen, state],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useTraining() {
  const value = useContext(Context);
  if (!value) throw new Error("TrainingProvider is required");
  return value;
}
