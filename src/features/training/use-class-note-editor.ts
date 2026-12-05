import { useCallback, useEffect, useRef, useState } from "react";

import { todayISO } from "@/lib/dates";
import type { ClassNote, ClassNoteDraft, ClassNoteType } from "./data";

const AUTOSAVE_MS = 800;

export function useClassNoteEditor({
  note,
  isDraft,
  onPersist,
  onDelete,
  onClose,
}: {
  note: ClassNote | null;
  isDraft: boolean;
  onPersist: (draft: ClassNoteDraft) => void;
  onDelete?: ((id: number) => void) | undefined;
  onClose?: (() => void) | undefined;
}) {
  const initial: ClassNoteDraft = note ?? {
    date: todayISO(),
    type: "Gi",
    title: "",
    body: "",
  };
  const [editing, setEditing] = useState(isDraft);
  const [date, setDate] = useState(initial.date);
  const [type, setType] = useState<ClassNoteType>(initial.type);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const fieldsRef = useRef<ClassNoteDraft>({ date, type, title, body });
  fieldsRef.current = { date, type, title, body };
  const persistRef = useRef(onPersist);
  persistRef.current = onPersist;
  const isDraftRef = useRef(isDraft);
  isDraftRef.current = isDraft;
  const dirtyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!dirtyRef.current) return;
    const fields = fieldsRef.current;
    // A brand-new empty draft is discarded, never persisted.
    if (isDraftRef.current && !fields.body.trim() && !fields.title.trim()) {
      dirtyRef.current = false;
      return;
    }
    dirtyRef.current = false;
    persistRef.current(fields);
  }, []);

  const schedule = useCallback(() => {
    dirtyRef.current = true;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(flush, AUTOSAVE_MS);
  }, [flush]);

  useEffect(() => () => flush(), [flush]);

  function startEditing() {
    if (!note) return;
    setDate(note.date);
    setType(note.type);
    setTitle(note.title);
    setBody(note.body);
    dirtyRef.current = false;
    setEditing(true);
  }

  function closeEditor() {
    flush();
    setEditing(false);
    if (isDraft) onClose?.();
  }

  function change(next: Partial<ClassNoteDraft>) {
    if (next.date !== undefined) setDate(next.date || todayISO());
    if (next.type !== undefined) setType(next.type);
    if (next.title !== undefined) setTitle(next.title);
    if (next.body !== undefined) setBody(next.body);
    schedule();
  }

  function confirmDelete() {
    if (note) onDelete?.(note.id);
    setConfirmingDelete(false);
  }

  return {
    editing,
    date,
    type,
    title,
    body,
    confirmingDelete,
    setConfirmingDelete,
    startEditing,
    closeEditor,
    change,
    flush,
    confirmDelete,
  };
}
