import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Save, Check, Target, Copy } from "lucide-react";
import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { pageHead } from "@/features/training/meta";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/plan-de-juego")({
  head: () => pageHead("Plan de juego", "Conecta tus técnicas en un plan de combate personal."),
  component: Plan,
});
function Plan() {
  const { techniques } = useTraining();
  const [title, setTitle] = useState("Mi juego desde guardia cerrada");
  const [choices, setChoices] = useState([
    "Raspado de tijera",
    "Triángulo desde guardia",
    "Armbar desde guardia",
  ]);
  const [notes, setNotes] = useState([
    "Controlar manga y solapa. Buscar el desequilibrio.",
    "Si apoya una mano, romper la postura y aislar el brazo.",
    "Si defiende el triángulo, conectar con el armbar.",
  ]);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  async function copy() {
    const text = `${title}\n${choices.map((c, i) => `${i + 1}. ${c}: ${notes[i] || ""}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <>
      <PageHeading
        eyebrow="ENTRENA CON INTENCIÓN"
        title="Plan de juego"
        subtitle="Una posición. Varias respuestas. Un juego que es tuyo."
      >
        <Button
          variant="outline"
          size="icon"
          aria-label="Copiar plan de juego"
          title="Copiar plan"
          onClick={copy}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
        <Button onClick={() => setSaved(true)}>
          <Save /> {saved ? "Guardado en esta visita" : "Guardar plan"}
        </Button>
      </PageHeading>
      <div className="plan-layout">
        <section>
          <input
            className="plan-title-input"
            aria-label="Nombre del plan"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSaved(false);
            }}
          />
          {["Mi primera opción", "Si mi rival defiende", "Mi transición alternativa"].map(
            (label, i) => (
              <div className="plan-section" key={label}>
                <h3>
                  <span>0{i + 1}</span>
                  {label}
                </h3>
                <select
                  aria-label={label}
                  value={choices[i]}
                  onChange={(e) => {
                    const nextChoice = e.currentTarget.value;
                    setChoices((old) => old.map((v, j) => (i === j ? nextChoice : v)));
                    setSaved(false);
                  }}
                >
                  {techniques.map((t) => (
                    <option key={t.id}>{t.name}</option>
                  ))}
                </select>
                <textarea
                  aria-label={`Notas: ${label}`}
                  rows={3}
                  value={notes[i]}
                  onChange={(e) => {
                    const nextNote = e.currentTarget.value;
                    setNotes((old) => old.map((v, j) => (i === j ? nextNote : v)));
                    setSaved(false);
                  }}
                />
              </div>
            ),
          )}
        </section>
        <aside className="plan-aside">
          <h3>Tu enfoque para el próximo roll</h3>
          <p>
            Empezar desde guardia cerrada. Priorizar el control de postura antes de buscar la
            finalización.
          </p>
          <div className="plan-goal">
            <Target size={17} /> Practicar esta secuencia 3 veces
          </div>
          <p className="prototype-notice">
            Plan ficticio de Alejandro · Los cambios se conservan mientras navegas en esta pantalla.
          </p>
          {saved && (
            <p className="save-status">
              <Check size={14} /> Plan preparado para esta visita.
            </p>
          )}
          {copied && (
            <p className="save-status">
              <Check size={14} /> Plan copiado al portapapeles.
            </p>
          )}
        </aside>
      </div>
    </>
  );
}
