import { createFileRoute } from "@tanstack/react-router";
import { NotebookPen, Plus } from "lucide-react";

import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { ClassNoteCard } from "@/features/training/class-note-card";
import { pageHead } from "@/features/training/meta";
import type { ClassNoteType } from "@/features/training/data";
import { CLASS_NOTE_TYPES } from "@/features/training/lib/class-notes";
import { useClassNotesPage } from "@/features/training/use-class-notes-page";
import { formatLongDate } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import { selectedClass } from "@/lib/utils";

const TYPE_FILTERS: Array<"Todos" | ClassNoteType> = ["Todos", ...CLASS_NOTE_TYPES];

export const Route = createFileRoute("/classes")({
  head: () =>
    pageHead("Bitácora de clases", "Lo que enseñas hoy se convierte en el material de mañana."),
  component: Classes,
});

export function Classes() {
  const page = useClassNotesPage();
  const { saveStatus, gamePlan, saveGamePlan } = useTraining();

  return (
    <>
      <PageHeading
        eyebrow="TU CUADERNO DE TATAMI"
        title="Bitácora de clases"
        subtitle="Lo que enseñas hoy se convierte en el material de mañana."
      >
        <Button onClick={page.startDraft}>
          <Plus /> Nueva bitácora
        </Button>
      </PageHeading>

      <div className="toolbar class-note-toolbar">
        <div className="filter-tabs">
          {TYPE_FILTERS.map((option) => (
            <Button
              key={option}
              variant="ghost"
              className={selectedClass(page.typeFilter, option)}
              onClick={() => page.setTypeFilter(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <input
          className="filter-search"
          aria-label="Filtrar bitácoras"
          placeholder="Buscar por texto o fecha..."
          value={page.query}
          onChange={(event) => page.setQuery(event.target.value)}
        />
      </div>

      {page.draftKey !== null && (
        <ClassNoteCard
          key={page.draftKey}
          note={null}
          isDraft
          onPersist={page.persistDraft}
          onClose={page.closeDraft}
          saveStatus={saveStatus}
          planNotes={gamePlan.notes}
          onSavePlan={saveGamePlan}
        />
      )}

      {!page.hasNotes && page.draftKey === null ? (
        <div className="empty-state">
          <NotebookPen className="mx-auto mb-4" />
          <p>Tu bitácora está vacía.</p>
          <p className="muted-copy">
            Escribe la clase de hoy: el contexto, los pasos y las opciones que probaste.
          </p>
          <Button onClick={page.startDraft}>
            <Plus /> Escribir la primera bitácora
          </Button>
        </div>
      ) : (
        <div className="class-note-list">
          {page.groups.map((group) => (
            <section className="class-note-group" key={group.date}>
              <h2 className="class-note-group__date">{formatLongDate(group.date)}</h2>
              {group.notes.map((note) => (
                <ClassNoteCard
                  key={note.id}
                  note={note}
                  onPersist={(draft) => page.updateNote(note.id, draft)}
                  onDelete={page.deleteNote}
                  saveStatus={saveStatus}
                  planNotes={gamePlan.notes}
                  onSavePlan={saveGamePlan}
                />
              ))}
            </section>
          ))}
        </div>
      )}

      {page.groups.length === 0 && page.hasNotes && page.draftKey === null && (
        <p className="muted-copy">No hay bitácoras que coincidan con estos filtros.</p>
      )}

      <p className="prototype-notice">
        Las bitácoras son datos de demostración guardados de forma anónima en este navegador. No hay
        cuentas, notificaciones ni forma de compartirlas.
      </p>
    </>
  );
}
