import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Check, Pencil, Swords, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { todayISO } from "@/lib/dates";
import { parseNoteLines, splitSteps, type NoteLine } from "@/lib/note-lines";
import type { Bitacora, BitacoraType, TechniqueDraft } from "./data";
import type { GamePlan } from "./repository";
import { useTraining } from "./store";
import { TechniqueFormDialog } from "./technique-form-dialog";

const TYPES: BitacoraType[] = ["Gi", "No-Gi", "Open mat"];
const AUTOSAVE_MS = 800;

function boldParts(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function NoteBody({ body }: { body: string }) {
  const lines = parseNoteLines(body);
  if (lines.length === 0) {
    return <p className="bitacora-body__empty">Sin contenido todavía.</p>;
  }

  const blocks: ReactNode[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index]!;
    if (line.kind === "paragraph") {
      blocks.push(<p key={index}>{boldParts(line.text)}</p>);
      index += 1;
      continue;
    }

    const items: NoteLine[] = [];
    while (index < lines.length && lines[index]!.kind === line.kind) {
      items.push(lines[index]!);
      index += 1;
    }
    const entries = items.map((item, itemIndex) => <li key={itemIndex}>{boldParts(item.text)}</li>);
    blocks.push(
      line.kind === "bullet" ? (
        <ul key={`b-${index}`}>{entries}</ul>
      ) : (
        <ol key={`o-${index}`}>{entries}</ol>
      ),
    );
  }

  return <div className="note-prose">{blocks}</div>;
}

function derivedTitle(bitacora: Pick<Bitacora, "title" | "body">): string {
  const first = parseNoteLines(bitacora.body)[0]?.text ?? "";
  const title = bitacora.title.trim() || first || "Bitácora sin título";
  return title.length > 80 ? `${title.slice(0, 77)}…` : title;
}

function BitacoraPlanDialog({
  open,
  onOpenChange,
  title,
  body,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  body: string;
  onSave: (plan: GamePlan) => void;
}) {
  const [name, setName] = useState(title);
  const [choices, setChoices] = useState<string[]>(["", "", ""]);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!open) return;
    const steps = splitSteps(body).slice(0, 3);
    setName(title);
    setChoices([steps[0] ?? "", steps[1] ?? "", steps[2] ?? ""]);
    setConfirmed(false);
  }, [open, title, body]);

  function save() {
    if (!confirmed) return;
    onSave({
      title: name.trim(),
      choices: choices.map((choice) => choice.trim()).filter(Boolean),
      notes: [],
    });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convertir en plan de juego</DialogTitle>
          <DialogDescription>
            Estas líneas se convertirán en las opciones de tu plan. Revisa y ajusta antes de
            sustituir el plan actual.
          </DialogDescription>
        </DialogHeader>
        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <label className="form-full">
            Nombre del plan
            <input value={name} maxLength={120} onChange={(event) => setName(event.target.value)} />
          </label>
          {choices.map((choice, index) => (
            <label className="form-full" key={index}>
              Opción {index + 1}
              <input
                value={choice}
                maxLength={120}
                onChange={(event) =>
                  setChoices((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? event.target.value : item,
                    ),
                  )
                }
              />
            </label>
          ))}
          <label className="bitacora-plan__confirm form-full">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            Entiendo que esto sustituye el plan de juego actual.
          </label>
          <div className="form-actions form-full">
            <span className="form-actions-spacer" />
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!confirmed}>
              Guardar plan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function BitacoraCard({
  bitacora,
  isDraft = false,
  onPersist,
  onDelete,
  onClose,
}: {
  bitacora: Bitacora | null;
  isDraft?: boolean;
  onPersist: (fields: Omit<Bitacora, "id">) => void;
  onDelete?: (id: number) => void;
  onClose?: () => void;
}) {
  const initial = bitacora ?? {
    date: todayISO(),
    type: "Gi" as BitacoraType,
    title: "",
    body: "",
  };
  const [editing, setEditing] = useState(isDraft);
  const [date, setDate] = useState(initial.date);
  const [type, setType] = useState<BitacoraType>(initial.type);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const { saveStatus, saveGamePlan } = useTraining();
  const [techniqueOpen, setTechniqueOpen] = useState(false);
  const [techniqueInitial, setTechniqueInitial] = useState<Partial<TechniqueDraft>>({});
  const [planOpen, setPlanOpen] = useState(false);

  const fieldsRef = useRef({ date, type, title, body });
  fieldsRef.current = { date, type, title, body };
  const persistRef = useRef(onPersist);
  persistRef.current = onPersist;
  const isDraftRef = useRef(isDraft);
  isDraftRef.current = isDraft;
  const hasSavedRef = useRef(!isDraft);
  const dirtyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!dirtyRef.current) return;
    const fields = fieldsRef.current;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date)) return;
    if (isDraftRef.current && !hasSavedRef.current && !fields.body.trim() && !fields.title.trim()) {
      return;
    }
    dirtyRef.current = false;
    hasSavedRef.current = true;
    persistRef.current(fields);
  }, []);

  const schedule = useCallback(() => {
    dirtyRef.current = true;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(flush, AUTOSAVE_MS);
  }, [flush]);

  useEffect(() => () => flush(), [flush]);

  function startEditing() {
    if (!bitacora) return;
    setDate(bitacora.date);
    setType(bitacora.type);
    setTitle(bitacora.title);
    setBody(bitacora.body);
    dirtyRef.current = false;
    setEditing(true);
  }

  function closeEditor() {
    flush();
    setEditing(false);
    if (isDraft) onClose?.();
  }

  function change(
    next: Partial<{ date: string; type: BitacoraType; title: string; body: string }>,
  ) {
    if (next.date !== undefined) setDate(next.date);
    if (next.type !== undefined) setType(next.type);
    if (next.title !== undefined) setTitle(next.title);
    if (next.body !== undefined) setBody(next.body);
    schedule();
  }

  const display = bitacora ?? { date, type, title, body };

  function convertToTechnique() {
    if (!bitacora) return;
    setTechniqueInitial({
      steps: splitSteps(bitacora.body),
      description:
        parseNoteLines(bitacora.body).find((line) => line.kind === "paragraph")?.text ?? "",
      position: "",
    });
    setTechniqueOpen(true);
  }

  return (
    <article className={`bitacora-card${editing ? " is-editing" : ""}`}>
      <div className="bitacora-card__top">
        <span className="badge is-waiting">{display.type}</span>
        {!editing && <h3>{derivedTitle(display)}</h3>}
        {!editing && !isDraft && (
          <div className="bitacora-card__actions">
            <Button variant="ghost" size="sm" onClick={startEditing}>
              <Pencil /> Editar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="destructive-ghost"
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 /> Eliminar
            </Button>
          </div>
        )}
        {isDraft && (
          <Button variant="ghost" size="sm" aria-label="Cerrar borrador" onClick={closeEditor}>
            <X />
          </Button>
        )}
      </div>

      {confirmingDelete && bitacora ? (
        <div className="bitacora-confirm">
          <p>¿Eliminar esta bitácora? Esta acción no se puede deshacer.</p>
          <div className="form-actions">
            <span className="form-actions-spacer" />
            <Button variant="outline" onClick={() => setConfirmingDelete(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onDelete?.(bitacora.id);
                setConfirmingDelete(false);
              }}
            >
              Eliminar
            </Button>
          </div>
        </div>
      ) : editing ? (
        <div className="bitacora-editor">
          <div className="bitacora-editor__meta">
            <label>
              Fecha
              <input
                type="date"
                value={date}
                max={todayISO()}
                onChange={(event) => change({ date: event.target.value })}
              />
            </label>
            <label>
              Modalidad
              <select
                value={type}
                onChange={(event) => change({ type: event.target.value as BitacoraType })}
              >
                {TYPES.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="form-full">
              Título (opcional)
              <input
                value={title}
                maxLength={120}
                placeholder="Se usará la primera línea si lo dejas vacío"
                onChange={(event) => change({ title: event.target.value })}
              />
            </label>
          </div>
          <label className="form-full">
            Bitácora
            <textarea
              value={body}
              maxLength={8_000}
              rows={10}
              autoFocus={isDraft}
              placeholder={
                "Escribe como en tu cuaderno.\n\n* Paso de la técnica\n1. Opción si el rival responde"
              }
              onChange={(event) => change({ body: event.target.value })}
              onBlur={flush}
            />
          </label>
          <div className="bitacora-editor__footer">
            <span className="bitacora-editor__status">
              <Check size={14} />{" "}
              {saveStatus === "saving"
                ? "Guardando…"
                : saveStatus === "error"
                  ? "No se pudo guardar"
                  : "Guardado automáticamente"}
            </span>
            {!isDraft && (
              <Button variant="outline" size="sm" onClick={closeEditor}>
                Cerrar
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="bitacora-body">
            <NoteBody body={display.body} />
          </div>
          {!isDraft && (
            <div className="bitacora-card__promote">
              <Button variant="outline" size="sm" onClick={convertToTechnique}>
                <BookOpen /> Convertir en técnica
              </Button>
              <Button variant="outline" size="sm" onClick={() => setPlanOpen(true)}>
                <Swords /> Convertir en plan de juego
              </Button>
            </div>
          )}
        </>
      )}

      {bitacora && !isDraft && (
        <>
          <TechniqueFormDialog
            open={techniqueOpen}
            onOpenChange={setTechniqueOpen}
            initial={techniqueInitial}
          />
          <BitacoraPlanDialog
            open={planOpen}
            onOpenChange={setPlanOpen}
            title={derivedTitle(bitacora)}
            body={bitacora.body}
            onSave={saveGamePlan}
          />
        </>
      )}
    </article>
  );
}
