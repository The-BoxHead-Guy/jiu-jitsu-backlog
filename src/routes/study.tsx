import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Pause, RotateCcw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/features/training/shell";
import { pageHead } from "@/features/training/meta";
import StudyScene from "@/features/training/study-scene";
export const Route = createFileRoute("/study")({
  ssr: false,
  head: () =>
    pageHead(
      "Estudio 3D",
      "Explora un diagrama conceptual de movimiento de cadera en tres dimensiones.",
    ),
  component: Study,
});
function Study() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [reset, setReset] = useState(0);
  return (
    <div className="viewer-page">
      <PageHeading
        eyebrow="LABORATORIO DE MOVIMIENTO"
        title="Estudio 3D"
        subtitle="Salida de cadera · Diagrama de movimiento básico"
      >
        <Button variant="outline" asChild>
          <Link to="/techniques" search={{ q: "" }}>
            <ArrowLeft /> Mis técnicas
          </Link>
        </Button>
      </PageHeading>
      <StudyScene playing={playing} speed={speed} reset={reset} />
      <div className="viewer-controls">
        <div className="viewer-control-buttons">
          <Button
            variant="outline"
            aria-label={playing ? "Pausar animación" : "Reproducir animación"}
            title={playing ? "Pausar" : "Reproducir"}
            size="icon"
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause /> : <Play />}
          </Button>
          <Button
            variant="outline"
            aria-label="Reiniciar animación"
            title="Reiniciar"
            size="icon"
            onClick={() => setReset((r) => r + 1)}
          >
            <RotateCcw />
          </Button>
          <div className="filter-tabs">
            <Button
              variant="ghost"
              className={speed === 1 ? "is-selected" : ""}
              onClick={() => setSpeed(1)}
            >
              Normal
            </Button>
            <Button
              variant="ghost"
              className={speed === 0.25 ? "is-selected" : ""}
              onClick={() => setSpeed(0.25)}
            >
              Cámara lenta · 0.25×
            </Button>
          </div>
        </div>
        <span className="viewer-step">Apoyo → giro → desplazamiento</span>
      </div>
      <p className="viewer-caption">
        Representación conceptual, no una demostración técnica validada. El movimiento está
        simplificado y no sustituye la enseñanza de un instructor. Las animaciones completas con
        atletas requieren modelos y revisión técnica especializada.
      </p>
    </div>
  );
}
