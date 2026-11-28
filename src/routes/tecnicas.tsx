import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Box, Search } from "lucide-react";
import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { TechniqueCard, StatusBadge } from "@/features/training/technique-card";
import { pageHead } from "@/features/training/meta";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Technique } from "@/features/training/data";
export const Route = createFileRoute("/tecnicas")({
  validateSearch: (s: Record<string, unknown>): { q?: string } => ({
    q: typeof s["q"] === "string" ? s["q"] : "",
  }),
  head: () =>
    pageHead(
      "Mis técnicas",
      "Repasa y organiza tu arsenal de jiu-jitsu por posición y nivel de dominio.",
    ),
  component: Techniques,
});
function Techniques() {
  const { techniques, review } = useTraining();
  const { q } = Route.useSearch();
  const [search, setSearch] = useState(q || "");
  const [filter, setFilter] = useState("Todas");
  const [selected, setSelected] = useState<Technique | null>(null);
  const [reviewed, setReviewed] = useState(false);
  useEffect(() => {
    setSearch(q || "");
  }, [q]);
  const matches = techniques.filter(
    (t) =>
      (filter === "Todas" || t.status === filter) &&
      `${t.name} ${t.position}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        eyebrow="TU ARSENAL"
        title="Mis técnicas"
        subtitle="Aprender. Repetir. Hacerlo parte de tu juego."
      />
      <div className="toolbar">
        <div className="filter-tabs">
          {["Todas", "En práctica", "Dominada", "Por aprender"].map((f) => (
            <Button
              key={f}
              variant="ghost"
              className={filter === f ? "selected" : ""}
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
        {matches.map((t, i) => (
          <TechniqueCard
            key={t.id}
            technique={t}
            index={i}
            onClick={() => {
              setSelected(t);
              setReviewed(false);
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
      <p className="prototype-notice">
        Biblioteca de muestra · 6 de las 24 técnicas del perfil ficticio. Las fotografías son
        ilustrativas.
      </p>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>
              {selected?.position} · {selected?.category}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <>
              <StatusBadge status={selected.status} />
              <p className="detail-intro">{selected.description}</p>
              <ol className="step-list">
                {selected.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="muted-copy">
                Practica siempre bajo la supervisión de tu instructor. Detén la técnica ante
                cualquier señal de rendición.
              </p>
              <div className="detail-actions">
                <Button variant="outline" asChild>
                  <Link to="/estudio">
                    <Box /> Estudio 3D
                  </Link>
                </Button>
                <Button
                  disabled={reviewed}
                  onClick={() => {
                    review(selected.id);
                    setReviewed(true);
                  }}
                >
                  <Check />
                  {reviewed ? "Repaso registrado" : "Marcar como repasada"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
