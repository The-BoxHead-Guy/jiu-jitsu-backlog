import { BookOpen, Check, Pencil, Swords, Trash2, X } from "lucide-react";

import { todayISO } from "@/lib/dates";
import { Button } from "@/components/ui/button";
import type { ClassNote, ClassNoteDraft } from "./data";
import type { GamePlan } from "./repository";
import type { SaveStatus } from "./store";
import { ClassNoteBody } from "./class-note-body";
import { ClassNotePlanDialog } from "./class-note-plan-dialog";
import {
  CLASS_NOTE_BODY_MAX,
  CLASS_NOTE_TITLE_MAX,
  CLASS_NOTE_TYPES,
  deriveClassNoteTitle,
  isClassNoteType,
} from "./lib/class-notes";
import { TechniqueFormDialog } from "./technique-form-dialog";
import { useClassNoteEditor } from "./use-class-note-editor";
import { useClassNotePromotion } from "./use-class-note-promotion";

export function ClassNoteCard({
  note,
  isDraft = false,
  onPersist,
  onDelete,
  onClose,
  saveStatus,
  planNotes,
  onSavePlan,
}: {
  note: ClassNote | null;
  isDraft?: boolean;
  onPersist: (draft: ClassNoteDraft) => void;
  onDelete?: (id: number) => void;
  onClose?: () => void;
  saveStatus: SaveStatus;
  planNotes: string[];
  onSavePlan: (plan: GamePlan) => void;
}) {
  const editor = useClassNoteEditor({ note, isDraft, onPersist, onDelete, onClose });
  const promotion = useClassNotePromotion(note);
  const display: ClassNoteDraft = note ?? {
    date: editor.date,
    type: editor.type,
    title: editor.title,
    body: editor.body,
  };

  return (
    <article className={`class-note-card${editor.editing ? " is-editing" : ""}`}>
      <div className="class-note-card__top">
        <span className="badge is-waiting">{display.type}</span>
        {!editor.editing && <h3>{deriveClassNoteTitle(display)}</h3>}
        {!editor.editing && !isDraft && (
          <div className="class-note-card__actions">
            <Button variant="ghost" size="sm" onClick={editor.startEditing}>
              <Pencil /> Editar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="destructive-ghost"
              onClick={() => editor.setConfirmingDelete(true)}
            >
              <Trash2 /> Eliminar
            </Button>
          </div>
        )}
        {isDraft && (
          <Button
            variant="ghost"
            size="sm"
            aria-label="Cerrar borrador"
            onClick={editor.closeEditor}
          >
            <X />
          </Button>
        )}
      </div>

      {editor.confirmingDelete && note ? (
        <div className="class-note-confirm">
          <p>¿Eliminar esta bitácora? Esta acción no se puede deshacer.</p>
          <div className="form-actions">
            <span className="form-actions-spacer" />
            <Button variant="outline" onClick={() => editor.setConfirmingDelete(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={editor.confirmDelete}>
              Eliminar
            </Button>
          </div>
        </div>
      ) : editor.editing ? (
        <div className="class-note-editor">
          <div className="class-note-editor__meta">
            <label>
              Fecha
              <input
                type="date"
                value={editor.date}
                max={todayISO()}
                onChange={(event) => editor.change({ date: event.target.value })}
              />
            </label>
            <label>
              Modalidad
              <select
                value={editor.type}
                onChange={(event) => {
                  const next = event.target.value;
                  if (isClassNoteType(next)) editor.change({ type: next });
                }}
              >
                {CLASS_NOTE_TYPES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="form-full">
              Título (opcional)
              <input
                value={editor.title}
                maxLength={CLASS_NOTE_TITLE_MAX}
                placeholder="Se usará la primera línea si lo dejas vacío"
                onChange={(event) => editor.change({ title: event.target.value })}
              />
            </label>
          </div>
          <label className="form-full">
            Bitácora
            <textarea
              value={editor.body}
              maxLength={CLASS_NOTE_BODY_MAX}
              rows={10}
              autoFocus={isDraft}
              placeholder={
                "Escribe como en tu cuaderno.\n\n* Paso de la técnica\n1. Opción si el rival responde"
              }
              onChange={(event) => editor.change({ body: event.target.value })}
              onBlur={editor.flush}
            />
          </label>
          <div className="class-note-editor__footer">
            <span className="class-note-editor__status">
              <Check size={14} />{" "}
              {saveStatus === "saving"
                ? "Guardando…"
                : saveStatus === "error"
                  ? "No se pudo guardar"
                  : "Guardado automáticamente"}
            </span>
            {!isDraft && (
              <Button variant="outline" size="sm" onClick={editor.closeEditor}>
                Cerrar
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="class-note-body">
            <ClassNoteBody body={display.body} />
          </div>
          {!isDraft && (
            <div className="class-note-card__promote">
              <Button variant="outline" size="sm" onClick={promotion.openTechnique}>
                <BookOpen /> Convertir en técnica
              </Button>
              <Button variant="outline" size="sm" onClick={promotion.openPlan}>
                <Swords /> Convertir en plan de juego
              </Button>
            </div>
          )}
        </>
      )}

      {note && !isDraft && (
        <>
          <TechniqueFormDialog
            open={promotion.techniqueOpen}
            onOpenChange={(open) => {
              if (!open) promotion.closeTechnique();
            }}
            initial={promotion.techniqueInitial}
          />
          <ClassNotePlanDialog
            open={promotion.planOpen}
            onOpenChange={(open) => {
              if (!open) promotion.closePlan();
            }}
            title={deriveClassNoteTitle(note)}
            choices={promotion.planChoices}
            notes={planNotes}
            onSave={onSavePlan}
          />
        </>
      )}
    </article>
  );
}
