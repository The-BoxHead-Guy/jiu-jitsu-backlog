import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GamePlan } from "./repository";
import { useClassNotePlanForm } from "./use-class-note-plan-form";

export function ClassNotePlanDialog({
  open,
  onOpenChange,
  title,
  choices,
  notes,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  choices: string[];
  notes: string[];
  onSave: (plan: GamePlan) => void;
}) {
  const form = useClassNotePlanForm({ open, title, choices, notes, onSave, onOpenChange });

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
            form.save();
          }}
        >
          <label className="form-full">
            Nombre del plan
            <input
              value={form.name}
              maxLength={120}
              onChange={(event) => form.setName(event.target.value)}
            />
          </label>
          {form.choices.map((choice, index) => (
            <label className="form-full" key={index}>
              Opción {index + 1}
              <input
                value={choice}
                maxLength={120}
                onChange={(event) => form.setChoice(index, event.target.value)}
              />
            </label>
          ))}
          <label className="class-note-plan__confirm form-full">
            <input
              type="checkbox"
              checked={form.confirmed}
              onChange={(event) => form.setConfirmed(event.target.checked)}
            />
            Entiendo que esto sustituye el plan de juego actual.
          </label>
          <div className="form-actions form-full">
            <span className="form-actions-spacer" />
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!form.confirmed}>
              Guardar plan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
