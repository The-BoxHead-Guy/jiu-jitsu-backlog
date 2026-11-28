import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarDays,
  Plus,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  TrendingUp,
  Flame,
  Clock3,
  Target,
  Check,
  ChevronRight,
  MapPin,
  Swords,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/features/training/shell";
import { useTraining } from "@/features/training/store";
import { TechniqueCard } from "@/features/training/technique-card";
import { pageHead } from "@/features/training/meta";
import photo from "@/assets/dojo-training.asset.json";
export const Route = createFileRoute("/")({
  head: () => ({
    ...pageHead(
      "Mi dashboard",
      "Tu diario de jiu-jitsu: técnicas, entrenamientos y progreso en un solo lugar.",
    ),
    meta: [
      ...pageHead(
        "Mi dashboard",
        "Tu diario de jiu-jitsu: técnicas, entrenamientos y progreso en un solo lugar.",
      ).meta,
      { property: "og:image", content: photo.url },
      { name: "twitter:image", content: photo.url },
    ],
  }),
  component: Dashboard,
});
function Dashboard() {
  const { setSessionOpen, techniques, sessions, joined, toggleEvent } = useTraining();
  const navigate = Route.useNavigate();
  const added = Math.max(0, sessions.length - 5);
  return (
    <>
      <PageHeading
        eyebrow="VIERNES, 27 DE NOVIEMBRE DE 2026"
        title="Cada sesión cuenta, Alejandro."
        subtitle="Vuelve al tatami con intención. Tu siguiente nivel empieza hoy."
      >
        <div className="heading-right">
          <Button onClick={() => setSessionOpen(true)}>
            <Plus size={14} /> Registrar entreno
          </Button>
        </div>
      </PageHeading>
      <section className="hero-training">
        <img src={photo.url} alt="Dos atletas de jiu-jitsu entrenan guardia en un dojo" />
        <div className="hero-gradient" />
        <div className="hero-content">
          <div className="hero-eyebrow">
            <i /> LA CONSTANCIA ES TU MEJOR TÉCNICA
          </div>
          <h2>
            No colecciones técnicas.
            <br />
            Construye <span>tu juego.</span>
          </h2>
          <p>
            Cada repetición tiene un propósito.
            <br />
            Retoma donde lo dejaste y sigue evolucionando.
          </p>
          <Button variant="outline" asChild>
            <Link to="/techniques" search={{ q: "" }}>
              Continuar mi aprendizaje <ArrowRight size={12} />
            </Link>
          </Button>
        </div>
        <div className="hero-index">
          <i />
          <i />
          <i />
        </div>
      </section>
      <section className="stats-grid" aria-label="Resumen de entrenamiento">
        <article className="stat-card">
          <div className="stat-label">
            Técnicas en mi arsenal
            <BookOpen />
          </div>
          <div className="stat-number">
            <strong>24</strong>
            <span>técnicas</span>
          </div>
          <div className="stat-detail positive">
            <TrendingUp /> +3 este mes
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Entrenamientos del mes
            <Swords />
          </div>
          <div className="stat-number">
            <strong>{12 + added}</strong>
            <span>sesiones</span>
          </div>
          <div className="stat-detail positive">
            <TrendingUp /> +4 vs. el mes pasado
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Tiempo en el tatami
            <Clock3 />
          </div>
          <div className="stat-number">
            <strong>
              {18 + Math.round(sessions.slice(0, added).reduce((n, s) => n + s.duration, 0) / 60)}
            </strong>
            <span>horas este mes</span>
          </div>
          <div className="stat-detail">La práctica hace el progreso</div>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Racha de entrenamiento
            <Flame />
          </div>
          <div className="stat-number">
            <strong>3</strong>
            <span>semanas seguidas</span>
          </div>
          <div className="stat-detail positive">
            <Flame /> ¡No pares ahora!
          </div>
        </article>
      </section>
      <div className="dashboard-grid">
        <section>
          <div className="section-header">
            <h2>
              En tu radar <span>Sigue practicando</span>
            </h2>
            <Link to="/techniques" search={{ q: "" }} className="section-link">
              Ver mis técnicas <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="technique-preview-grid">
            {techniques.slice(0, 2).map((t, i) => (
              <TechniqueCard
                key={t.id}
                technique={t}
                index={i}
                onClick={() => navigate({ to: "/techniques", search: { q: t.name } })}
              />
            ))}
          </div>
        </section>
        <section>
          <div className="section-header">
            <h2>Tu ritmo de entrenamiento</h2>
          </div>
          <div className="activity-section">
            <div className="activity-head">
              <h3>Esta semana</h3>
              <span>23 – 29 nov.</span>
            </div>
            <div className="activity-number">
              <strong>
                {3 + added}
                <span className="text-muted-foreground"> / 4</span>
              </strong>
              <span>entrenamientos</span>
            </div>
            <div
              className="bar-chart"
              aria-label="Lunes 60, martes 90, miércoles 0, jueves 90, viernes 0, sábado 0, domingo 0 minutos"
            >
              {[60, 90, 4, 90, 4, 4, 4].map((n, i) => (
                <div key={i}>
                  <span
                    className={`chart-bar ${i === 3 ? "current" : ""}`}
                    style={{ height: `${n}%` }}
                  />
                  <small>{["L", "M", "X", "J", "V", "S", "D"][i]}</small>
                </div>
              ))}
            </div>
            <div className="weekly-goal">
              <div>
                <Target />
                <span>
                  <strong>Tu meta está cerca</strong>
                  <small>Un entreno más y lo consigues.</small>
                </span>
              </div>
              <div className="goal-checks">
                <span>
                  <Check />
                </span>
                <span>
                  <Check />
                </span>
                <span>
                  <Check />
                </span>
                <span />
              </div>
            </div>
          </div>
        </section>
      </div>
      <div className="dashboard-grid dashboard-bottom">
        <section>
          <div className="section-header">
            <h2>Últimos entrenamientos</h2>
            <Link to="/history" className="section-link">
              Ver historial <ArrowUpRight size={12} />
            </Link>
          </div>
          {sessions.slice(0, 2).map((s) => (
            <Link to="/history" key={s.id} className="session-row">
              <span className="session-icon">
                <Swords size={15} />
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>
                  {s.date === "2026-11-26"
                    ? "Ayer"
                    : new Date(`${s.date}T12:00:00`).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "short",
                      })}{" "}
                  <span>·</span> {s.duration} min <span>·</span> {s.techniques.length} técnicas
                </p>
              </div>
              <span className="session-badge">{s.type}</span>
              <ChevronRight size={13} className="text-muted-foreground" />
            </Link>
          ))}
        </section>
        <section>
          <div className="section-header">
            <h2>Nos vemos en el tatami</h2>
            <Link to="/events" className="section-link">
              Todos <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="event-preview">
            <div className="event-topline">
              <span className="event-date">
                <small>NOV</small>
                <strong>28</strong>
              </span>
              <div>
                <h3>Open mat · Sábado de rolls</h3>
                <p>Conecta, practica y comparte.</p>
              </div>
            </div>
            <div className="event-detail">
              <Clock3 size={11} /> Sábado, 10:00 – 12:00
            </div>
            <div className="event-detail">
              <MapPin size={11} /> Academia Arashi
            </div>
            <Button
              variant={joined.includes(1) ? "secondary" : "outline"}
              onClick={() => toggleEvent(1)}
            >
              {joined.includes(1) ? (
                <>
                  <Check /> Asistencia confirmada
                </>
              ) : (
                <>
                  Me apunto <ArrowRight size={12} />
                </>
              )}
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}
