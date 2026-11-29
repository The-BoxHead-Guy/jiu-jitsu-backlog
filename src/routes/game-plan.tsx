import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Save, Check, Target, Copy } from "lucide-react";
import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { pageHead } from "@/features/training/meta";
import { Button } from "@/components/ui/button";
import type { GamePlan } from "@/features/training/repository";
export const Route = createFileRoute("/game-plan")({
  head: () => pageHead("Plan de juego", "Conecta tus técnicas en un plan de combate personal."),
  component: Plan,
});
function updateAt(values: string[], index: number, value: string) {
  const next = [...values];
  while (next.length <= index) next.push("");
  next[index] = value;
  return next;
}
function Plan() {
  const { techniques, gamePlan, saveGamePlan } = useTraining();
  const [draft, setDraft] = useState<GamePlan>(gamePlan);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setDraft(gamePlan);
  }, [gamePlan]);
  function edit(next: GamePlan) {
    setDraft(next);
    setSaved(false);
  }
  function save() {
    saveGamePlan(draft);
    setSaved(true);
  }
  async function copy() {
    const text = `${draft.title}\n${draft.choices
      .map((c, i) => `${i + 1}. ${c}: ${draft.notes[i] || ""}`)
      .join("\n")}`;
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
        <Button onClick={save}>
          <Save /> {saved ? "Plan guardado" : "Guardar plan"}
        </Button>
      </PageHeading>
      <div className="plan-layout">
        <section>
          <input
            className="plan-title-input"
            aria-label="Nombre del plan"
            placeholder="Nombre del plan"
            value={draft.title}
            onChange={(e) => edit({ ...draft, title: e.target.value })}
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
                  value={draft.choices[i] ?? ""}
                  onChange={(e) =>
                    edit({ ...draft, choices: updateAt(draft.choices, i, e.currentTarget.value) })
                  }
                >
                  <option value="">Elige una técnica</option>
                  {techniques.map((t) => (
                    <option key={t.id}>{t.name}</option>
                  ))}
                </select>
                <textarea
                  aria-label={`Notas: ${label}`}
                  rows={3}
                  value={draft.notes[i] ?? ""}
                  onChange={(e) =>
                    edit({ ...draft, notes: updateAt(draft.notes, i, e.currentTarget.value) })
                  }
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
            Demo con datos ficticios · Tu plan se guarda de forma anónima en este navegador.
          </p>
          {saved && (
            <p className="save-status">
              <Check size={14} /> Plan guardado en este navegador.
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
