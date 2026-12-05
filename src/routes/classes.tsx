import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { NotebookPen, Plus } from "lucide-react";

import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { BitacoraCard } from "@/features/training/bitacora-card";
import { pageHead } from "@/features/training/meta";
import type { Bitacora, BitacoraType } from "@/features/training/data";
import { formatLongDate } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { selectedClass } from "@/lib/utils";

const TYPE_FILTERS: Array<"Todos" | BitacoraType> = ["Todos", "Gi", "No-Gi", "Open mat"];

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export const Route = createFileRoute("/classes")({
  head: () =>
    pageHead("Bitácora de clases", "Lo que enseñas hoy se convierte en el material de mañana."),
  component: Classes,
});

export function Classes() {
  const { bitacoras, addBitacora, updateBitacora, deleteBitacora } = useTraining();
  const [typeFilter, setTypeFilter] = useState<"Todos" | BitacoraType>("Todos");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<{ key: number } | null>(null);
  const draftIdRef = useRef<number | null>(null);
  const [hiddenId, setHiddenId] = useState<number | null>(null);

  const groups = useMemo(() => {
    const term = normalize(query.trim());
    const matches = bitacoras.filter((bitacora) => {
      if (bitacora.id === hiddenId) return false;
      if (typeFilter !== "Todos" && bitacora.type !== typeFilter) return false;
      if (!term) return true;
      return normalize(`${bitacora.date} ${bitacora.title} ${bitacora.body}`).includes(term);
    });
    const sorted = [...matches].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    const result: Array<{ date: string; items: Bitacora[] }> = [];
    for (const bitacora of sorted) {
      const last = result.at(-1);
      if (last && last.date === bitacora.date) last.items.push(bitacora);
      else result.push({ date: bitacora.date, items: [bitacora] });
    }
    return result;
  }, [bitacoras, hiddenId, query, typeFilter]);

  function startDraft() {
    draftIdRef.current = null;
    setHiddenId(null);
    setDraft({ key: Date.now() });
  }

  function persistDraft(fields: Omit<Bitacora, "id">) {
    if (draftIdRef.current === null) {
      draftIdRef.current = addBitacora(fields);
      setHiddenId(draftIdRef.current);
    } else {
      updateBitacora(draftIdRef.current, fields);
    }
  }

  function closeDraft() {
    draftIdRef.current = null;
    setHiddenId(null);
    setDraft(null);
  }

  return (
    <>
      <PageHeading
        eyebrow="TU CUADERNO DE TATAMI"
        title="Bitácora de clases"
        subtitle="Lo que enseñas hoy se convierte en el material de mañana."
      >
        <Button onClick={startDraft}>
          <Plus /> Nueva bitácora
        </Button>
      </PageHeading>

      <div className="toolbar bitacora-toolbar">
        <div className="filter-tabs">
          {TYPE_FILTERS.map((option) => (
            <Button
              key={option}
              variant="ghost"
              className={selectedClass(typeFilter, option)}
              onClick={() => setTypeFilter(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <input
          className="filter-search"
          aria-label="Filtrar bitácoras"
          placeholder="Buscar por texto o fecha..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {draft && (
        <BitacoraCard
          key={draft.key}
          bitacora={null}
          isDraft
          onPersist={persistDraft}
          onClose={closeDraft}
        />
      )}

      {bitacoras.length === 0 && !draft ? (
        <div className="empty-state">
          <NotebookPen className="mx-auto mb-4" />
          <p>Tu bitácora está vacía.</p>
          <p className="muted-copy">
            Escribe la clase de hoy: el contexto, los pasos y las opciones que probaste.
          </p>
          <Button onClick={startDraft}>
            <Plus /> Escribir la primera bitácora
          </Button>
        </div>
      ) : (
        <div className="bitacora-list">
          {groups.map((group) => (
            <section className="bitacora-group" key={group.date}>
              <h2 className="bitacora-group__date">{formatLongDate(group.date)}</h2>
              {group.items.map((bitacora) => (
                <BitacoraCard
                  key={bitacora.id}
                  bitacora={bitacora}
                  onPersist={(fields) => updateBitacora(bitacora.id, fields)}
                  onDelete={deleteBitacora}
                />
              ))}
            </section>
          ))}
        </div>
      )}

      {groups.length === 0 && bitacoras.length > 0 && !draft && (
        <p className="muted-copy">No hay bitácoras que coincidan con estos filtros.</p>
      )}

      <p className="prototype-notice">
        Las bitácoras son datos de demostración guardados de forma anónima en este navegador. No hay
        cuentas, notificaciones ni forma de compartirlas.
      </p>
    </>
  );
}
