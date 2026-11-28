import { createContext, useContext, useState, type ReactNode } from "react";
import { initialTechniques, initialSessions, type Technique, type Session } from "./data";
type TrainingStore = {
  techniques: Technique[];
  sessions: Session[];
  review: (id: number) => void;
  addSession: (session: Omit<Session, "id">) => void;
  joined: number[];
  toggleEvent: (id: number) => void;
  sessionOpen: boolean;
  setSessionOpen: (open: boolean) => void;
};
const Context = createContext<TrainingStore | null>(null);
export function TrainingProvider({ children }: { children: ReactNode }) {
  const [techniques, setTechniques] = useState(initialTechniques);
  const [sessions, setSessions] = useState(initialSessions);
  const [joined, setJoined] = useState<number[]>([]);
  const [sessionOpen, setSessionOpen] = useState(false);
  return (
    <Context.Provider
      value={{
        techniques,
        sessions,
        joined,
        sessionOpen,
        setSessionOpen,
        review: (id) =>
          setTechniques((items) =>
            items.map((t) =>
              t.id === id
                ? {
                    ...t,
                    progress: Math.min(t.progress + 10, 100),
                    sessions: t.sessions + 1,
                    status: t.progress + 10 >= 100 ? "Dominada" : "En práctica",
                  }
                : t,
            ),
          ),
        addSession: (session) =>
          setSessions((items) => [
            { ...session, id: Math.max(0, ...items.map((s) => s.id)) + 1 },
            ...items,
          ]),
        toggleEvent: (id) =>
          setJoined((items) =>
            items.includes(id) ? items.filter((i) => i !== id) : [...items, id],
          ),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useTraining() {
  const value = useContext(Context);
  if (!value) throw new Error("TrainingProvider is required");
  return value;
}
