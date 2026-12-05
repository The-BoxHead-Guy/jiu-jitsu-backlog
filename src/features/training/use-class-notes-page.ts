import { useMemo, useRef, useState } from "react";

import type { ClassNoteDraft, ClassNoteType } from "./data";
import { filterClassNotes, groupClassNotesByDate } from "./lib/class-notes";
import { useTraining } from "./store";

export function useClassNotesPage() {
  const { classNotes, addClassNote, updateClassNote, deleteClassNote } = useTraining();
  const [typeFilter, setTypeFilter] = useState<ClassNoteType | "Todos">("Todos");
  const [query, setQuery] = useState("");
  const [draftKey, setDraftKey] = useState<number | null>(null);
  const [excludedId, setExcludedId] = useState<number | null>(null);
  const savedDraftIdRef = useRef<number | null>(null);

  const groups = useMemo(() => {
    const filtered = filterClassNotes(classNotes, {
      type: typeFilter,
      query,
      excludedId: excludedId ?? undefined,
    });
    return groupClassNotesByDate(filtered);
  }, [classNotes, excludedId, query, typeFilter]);

  function startDraft() {
    savedDraftIdRef.current = null;
    setExcludedId(null);
    setDraftKey(Date.now());
  }

  function persistDraft(draft: ClassNoteDraft) {
    if (savedDraftIdRef.current === null) {
      const id = addClassNote(draft);
      savedDraftIdRef.current = id;
      setExcludedId(id);
      return;
    }
    updateClassNote(savedDraftIdRef.current, draft);
  }

  function closeDraft() {
    savedDraftIdRef.current = null;
    setExcludedId(null);
    setDraftKey(null);
  }

  return {
    typeFilter,
    setTypeFilter,
    query,
    setQuery,
    groups,
    draftKey,
    startDraft,
    persistDraft,
    updateNote: updateClassNote,
    closeDraft,
    deleteNote: deleteClassNote,
    hasNotes: classNotes.length > 0,
  };
}
