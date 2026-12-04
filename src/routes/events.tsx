import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, CalendarDays, MapPin, Share2, Info } from "lucide-react";
import { PageHeading } from "@/features/training/shell";
import { events } from "@/features/training/data";
import { useTraining } from "@/features/training/store";
import { pageHead } from "@/features/training/meta";
import { Button } from "@/components/ui/button";
import { selectedClass } from "@/lib/utils";
export const Route = createFileRoute("/events")({
  head: () =>
    pageHead(
      "Eventos",
      "Encuentra open mats, seminarios y competiciones de tu comunidad de jiu-jitsu.",
    ),
  component: Events,
});
function Events() {
  const { joined, toggleEvent } = useTraining();
  const [filter, setFilter] = useState("Todos");
  const [copied, setCopied] = useState<number | null>(null);
  async function share(id: number) {
    const event = events.find((e) => e.id === id);
    if (!event) return;
    try {
      await navigator.clipboard.writeText(
        `${event.title}\n${event.date}\n${event.location}\nEvento ficticio · The Jiu-Jitsu Backlog`,
      );
      setCopied(id);
    } catch {
      setCopied(null);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="FUERA DE TU ZONA DE CONFORT"
        title="Nos vemos en el tatami"
        subtitle="Nuevos compañeros. Nuevas ideas. Más jiu-jitsu."
      />
      <div className="toolbar">
        <div className="filter-tabs">
          {["Todos", "Open mat", "Seminario", "Competición", "Mis eventos"].map((f) => (
            <Button
              key={f}
              variant="ghost"
              className={selectedClass(filter, f)}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
        <span className="history-summary">Noviembre – Diciembre 2026</span>
      </div>
      <div className="events-grid">
        {events
          .filter(
            (e) =>
              filter === "Todos" ||
              (filter === "Mis eventos" ? joined.includes(e.id) : e.type === filter),
          )
          .map((e) => (
            <article className="event-card" key={e.id}>
              <header>
                <span className="event-date">
                  <small>{e.month}</small>
                  <strong>{e.day}</strong>
                </span>
                <span className="badge is-mastered">{e.type}</span>
              </header>
              <h3>{e.title}</h3>
              <div className="event-detail">
                <CalendarDays size={14} />
                {e.date}
              </div>
              <div className="event-detail">
                <MapPin size={14} />
                {e.location}
              </div>
              <Button
                variant={joined.includes(e.id) ? "secondary" : "default"}
                onClick={() => toggleEvent(e.id)}
              >
                {joined.includes(e.id) ? (
                  <>
                    <Check /> Inscrito · Cancelar
                  </>
                ) : (
                  "Me apunto"
                )}
              </Button>
              <Button variant="ghost" onClick={() => share(e.id)}>
                {copied === e.id ? (
                  <>
                    <Check /> Detalles copiados
                  </>
                ) : (
                  <>
                    <Share2 /> Compartir detalles
                  </>
                )}
              </Button>
            </article>
          ))}
      </div>
      {filter === "Mis eventos" && joined.length === 0 && (
        <div className="empty-state">Todavía no te has apuntado a ningún evento.</div>
      )}
      <p className="prototype-notice">
        <Info size={14} />
        Agenda ficticia. Las inscripciones son de demostración; no reservan plazas reales.
      </p>
    </>
  );
}
