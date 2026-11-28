import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Swords } from "lucide-react";
import { useTraining } from "@/features/training/store";
import { PageHeading } from "@/features/training/shell";
import { pageHead } from "@/features/training/meta";
import { filterSessions } from "@/features/training/data";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/historial")({
  head: () =>
    pageHead(
      "Historial de entrenos",
      "Recapitula los últimos tres meses de tu entrenamiento de jiu-jitsu.",
    ),
  component: History,
});
function History() {
  const { sessions, setSessionOpen } = useTraining();
  const [months, setMonths] = useState(3);
  const filtered = filterSessions(sessions, months);
  return (
    <>
      <PageHeading
        eyebrow="TU CAMINO RECORRIDO"
        title="Historial de entrenos"
        subtitle="Mira atrás para seguir avanzando."
      >
        <Button onClick={() => setSessionOpen(true)}>
          <Plus /> Registrar entreno
        </Button>
      </PageHeading>
      <div className="toolbar">
        <div className="filter-tabs">
          {[1, 3, 6, 12].map((m) => (
            <Button
              key={m}
              variant="ghost"
              className={months === m ? "selected" : ""}
              onClick={() => setMonths(m)}
            >
              {m === 1 ? "Este mes" : `Últimos ${m} meses`}
            </Button>
          ))}
        </div>
        <span className="history-summary">
          {filtered.length} sesiones · {filtered.reduce((n, s) => n + s.duration, 0)} min en el
          tatami
        </span>
      </div>
      <div className="session-history">
        {filtered.map((s) => (
          <article className="history-item" key={s.id}>
            <header>
              <span className="session-icon">
                <Swords size={18} />
              </span>
              <div>
                <h3>{s.title}</h3>
                <time>
                  {new Date(`${s.date}T12:00:00Z`).toLocaleDateString("es-ES", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "UTC",
                  })}{" "}
                  · {s.duration} minutos
                </time>
              </div>
              <span className="badge waiting">{s.type}</span>
            </header>
            <p>{s.note || "Sin notas en esta sesión."}</p>
            <div className="technique-tags">
              {s.techniques.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
