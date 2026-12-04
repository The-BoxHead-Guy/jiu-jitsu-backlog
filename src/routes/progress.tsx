import { createFileRoute, Link } from "@tanstack/react-router";
import { GitBranch, CheckCircle2, LockKeyhole, CircleDashed } from "lucide-react";
import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { StatusBadge } from "@/features/training/technique-card";
import { techniqueStatusClass } from "@/features/training/technique-status";
import { pageHead } from "@/features/training/meta";
export const Route = createFileRoute("/progress")({
  head: () =>
    pageHead(
      "Árbol de habilidades",
      "Explora las conexiones entre posiciones, escapes y sumisiones de tu juego.",
    ),
  component: Progress,
});
function Progress() {
  const { techniques } = useTraining();
  return (
    <>
      <PageHeading
        eyebrow="CONECTA TU JUEGO"
        title="Árbol de habilidades"
        subtitle="No son técnicas aisladas. Son caminos hacia tu siguiente nivel."
      />
      <div className="tree-summary">
        <span>
          <i className="legend-dot" /> Dominada
        </span>
        <span>
          <i className="legend-dot is-practice" /> En práctica
        </span>
        <span>
          <i className="legend-dot is-locked" /> Por aprender
        </span>
        <span>Ruta orientativa · no es un requisito de graduación</span>
      </div>
      <div className="skill-tree">
        <div className="skill-root">
          <GitBranch size={28} />
          <h3>Fundamentos de jiu-jitsu</h3>
          <p>Base, postura y movimiento</p>
        </div>
        <div className="tree-stem" />
        <div className="skill-branches">
          {[
            [3, 5, 2],
            [4, 1, 6],
          ].map((ids, col) => (
            <div className="skill-column" key={col}>
              <h4>{col === 0 ? "DEFENSA Y CONTROL" : "GUARDIA Y ATAQUES"}</h4>
              {ids.map((id, i) => {
                const t = techniques.find((technique) => technique.id === id);
                if (!t) return null;
                return (
                  <div key={t.id}>
                    {i > 0 && <div className="tree-stem" />}
                    <Link
                      to="/techniques"
                      search={{ q: t.name }}
                      className={`skill-node ${techniqueStatusClass(t.status)}`}
                    >
                      {t.status === "Dominada" ? (
                        <CheckCircle2 size={20} />
                      ) : t.status === "Por aprender" ? (
                        <LockKeyhole size={20} />
                      ) : (
                        <CircleDashed size={20} />
                      )}
                      <div>
                        <h3>{t.name}</h3>
                        <span className="muted-copy">{t.progress}% de dominio</span>
                      </div>
                      <StatusBadge status={t.status} />
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
