import { useMemo, useState } from "react";

import type { ClassNote, TechniqueDraft } from "./data";
import { buildPlanChoices, buildTechniqueInitial } from "./lib/class-notes";

export function useClassNotePromotion(note: ClassNote | null) {
  const [techniqueInitial, setTechniqueInitial] = useState<Partial<TechniqueDraft> | null>(null);
  const [planOpen, setPlanOpen] = useState(false);

  const planChoices = useMemo(() => (note ? buildPlanChoices(note.body) : []), [note]);

  function openTechnique() {
    if (!note) return;
    setTechniqueInitial(buildTechniqueInitial(note.body));
  }

  function closeTechnique() {
    setTechniqueInitial(null);
  }

  return {
    techniqueOpen: techniqueInitial !== null,
    techniqueInitial: techniqueInitial ?? {},
    openTechnique,
    closeTechnique,
    planOpen,
    planChoices,
    openPlan: () => setPlanOpen(true),
    closePlan: () => setPlanOpen(false),
  };
}
