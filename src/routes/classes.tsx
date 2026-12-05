import { createFileRoute } from "@tanstack/react-router";

import { ClassesPage } from "@/features/training/classes-page";
import { pageHead } from "@/features/training/meta";

export const Route = createFileRoute("/classes")({
  head: () =>
    pageHead("Bitácora de clases", "Lo que enseñas hoy se convierte en el material de mañana."),
  component: ClassesPage,
});
