import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, Video } from "lucide-react";

import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { TechniqueCard } from "@/features/training/technique-card";
import { TechniqueDetailDialog } from "@/features/training/technique-detail-dialog";
import { TechniqueFormDialog } from "@/features/training/technique-form-dialog";
import { pageHead } from "@/features/training/meta";
import { Button } from "@/components/ui/button";
import type { Technique } from "@/features/training/data";
import { selectedClass } from "@/lib/utils";

export const Route = createFileRoute("/techniques")({
  validateSearch: (s: Record<string, unknown>): { q?: string } =>
    typeof s["q"] === "string" ? { q: s["q"] } : {},
  head: () =>
    pageHead(
      "Mis técnicas",
      "Repasa y organiza tu arsenal de jiu-jitsu por posición y nivel de dominio.",
    ),
  component: Techniques,
});

function Techniques() {
  const { techniques } = useTraining();
  const { q } = Route.useSearch();
  const [search, setSearch] = useState(q || "");
  const [filter, setFilter] = useState("Todas");
  const [selected, setSelected] = useState<Technique | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Technique | null>(null);

  useEffect(() => {
    setSearch(q || "");
  }, [q]);

  const matches = techniques.filter(
    (t) =>
      (filter === "Todas" || t.status === filter) &&
      `${t.name} ${t.position}`.toLowerCase().includes(search.toLowerCase()),
  );

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(technique: Technique) {
    setSelected(null);
    setEditing(technique);
    setFormOpen(true);
  }

  return (
    <>
      <PageHeading
        eyebrow="TU ARSENAL"
        title="Mis técnicas"
        subtitle="Aprender. Repetir. Hacerlo parte de tu juego."
      >
        <Button onClick={openCreate}>
          <Plus /> Nueva técnica
        </Button>
      </PageHeading>

      {techniques.length === 0 ? (
        <div className="empty-state">
          <Video className="mx-auto mb-4" />
          <p>Tu arsenal está vacío.</p>
          <p className="muted-copy">
            Crea tu primera técnica y vincula un video para tenerla siempre a mano.
          </p>
          <Button onClick={openCreate}>
            <Plus /> Crear técnica
          </Button>
        </div>
      ) : (
        <>
          <div className="toolbar">
            <div className="filter-tabs">
              {["Todas", "En práctica", "Dominada", "Por aprender"].map((f) => (
                <Button
                  key={f}
                  variant="ghost"
                  className={selectedClass(filter, f)}
                  onClick={() => setFilter(f)}
                >
                  {f === "Dominada" ? "Dominadas" : f}
                </Button>
              ))}
            </div>
            <input
              className="filter-search"
              aria-label="Filtrar técnicas"
              placeholder="Buscar técnica o posición..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="library-grid">
            {matches.map((t) => (
              <TechniqueCard
                key={t.id}
                technique={t}
                onClick={() => {
                  setSelected(t);
                }}
              />
            ))}
          </div>
          {matches.length === 0 && (
            <div className="empty-state">
              <Search className="mx-auto mb-4" />
              <p>No hay técnicas con estos filtros.</p>
              <Button
                variant="link"
                onClick={() => {
                  setSearch("");
                  setFilter("Todas");
                }}
              >
                Ver todas las técnicas
              </Button>
            </div>
          )}
        </>
      )}

      <p className="prototype-notice">
        Biblioteca de muestra · {techniques.length} técnicas de muestra.
      </p>

      <TechniqueDetailDialog
        technique={selected}
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        onEdit={openEdit}
      />
      <TechniqueFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
        technique={editing}
      />
    </>
  );
}
