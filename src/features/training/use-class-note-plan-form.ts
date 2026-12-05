import { useEffect, useState } from "react";

import type { GamePlan } from "./repository";
import { buildGamePlan } from "./lib/class-notes";

export function useClassNotePlanForm({
  open,
  title,
  choices,
  notes,
  onSave,
  onOpenChange,
}: {
  open: boolean;
  title: string;
  choices: string[];
  notes: string[];
  onSave: (plan: GamePlan) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState(title);
  const [draftChoices, setDraftChoices] = useState<string[]>(["", "", ""]);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(title);
    setDraftChoices([choices[0] ?? "", choices[1] ?? "", choices[2] ?? ""]);
    setConfirmed(false);
  }, [open, title, choices]);

  function setChoice(index: number, value: string) {
    setDraftChoices((current) =>
      current.map((choice, choiceIndex) => (choiceIndex === index ? value : choice)),
    );
  }

  function save() {
    if (!confirmed) return;
    onSave(buildGamePlan(name, draftChoices, notes));
    onOpenChange(false);
  }

  return { name, setName, choices: draftChoices, setChoice, confirmed, setConfirmed, save };
}
