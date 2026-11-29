import { createFileRoute, Link } from "@tanstack/react-router";
import {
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
import { events } from "@/features/training/data";
import {
  currentWeekDays,
  previousMonth,
  sessionsInMonth,
  sessionsThisWeek,
  totalMinutes,
  trainingStreak,
  weeklyMinutes,
} from "@/features/training/stats";
import { formatShortDate, formatWeekdayDate, relativeDateLabel, todayISO } from "@/lib/dates";
import photo from "@/assets/dojo-training.asset.json";

const WEEKDAY_LABELS = ["L", "M", "X", "J", "V", "S", "D"];
const WEEKLY_GOAL = 4;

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
  const today = todayISO();

  const monthSessions = sessionsInMonth(sessions, today);
  const lastMonthSessions = previousMonth(sessions, today);
  const monthDelta = monthSessions.length - lastMonthSessions.length;
  const monthHours = Math.round(totalMinutes(monthSessions) / 60);

  const weekSessions = sessionsThisWeek(sessions, today);
  const weekMinutes = weeklyMinutes(sessions, today);
  const weekMax = Math.max(1, ...weekMinutes);
  const weekDays = currentWeekDays(today);
  const streak = trainingStreak(sessions, today);
  const mastered = techniques.filter((technique) => technique.status === "Dominada").length;
  const nextEvent = events.find((event) => event.dateISO >= today) ?? null;
  const goalRemaining = Math.max(0, WEEKLY_GOAL - weekSessions.length);

  const monthDeltaLabel =
    monthDelta > 0
      ? `+${monthDelta} vs. el mes pasado`
      : monthDelta < 0
        ? `${monthDelta} vs. el mes pasado`
        : "Igual que el mes pasado";

  return (
    <>
      <PageHeading
        eyebrow={formatWeekdayDate(today).toUpperCase()}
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
            <strong>{techniques.length}</strong>
            <span>técnicas</span>
          </div>
          <div className="stat-detail positive">
            <TrendingUp /> {mastered} dominadas
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Entrenamientos del mes
            <Swords />
          </div>
          <div className="stat-number">
            <strong>{monthSessions.length}</strong>
            <span>sesiones</span>
          </div>
          <div className={`stat-detail ${monthDelta >= 0 ? "positive" : ""}`}>
            <TrendingUp /> {monthDeltaLabel}
          </div>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Tiempo en el tatami
            <Clock3 />
          </div>
          <div className="stat-number">
            <strong>{monthHours}</strong>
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
            <strong>{streak}</strong>
            <span>{streak === 1 ? "semana seguida" : "semanas seguidas"}</span>
          </div>
          <div className={`stat-detail ${streak > 0 ? "positive" : ""}`}>
            <Flame /> {streak > 0 ? "¡No pares ahora!" : "Registra un entreno esta semana"}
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
              <span>
                {formatShortDate(weekDays[0] ?? today)} – {formatShortDate(weekDays[6] ?? today)}
              </span>
            </div>
            <div className="activity-number">
              <strong>
                {weekSessions.length}
                <span className="text-muted-foreground"> / {WEEKLY_GOAL}</span>
              </strong>
              <span>entrenamientos</span>
            </div>
            <div
              className="bar-chart"
              aria-label={`Minutos entrenados esta semana: ${weekMinutes
                .map((minutes, index) => `${WEEKDAY_LABELS[index]} ${minutes}`)
                .join(", ")}`}
            >
              {weekMinutes.map((minutes, i) => (
                <div key={i}>
                  <span
                    className={`chart-bar ${i === 3 ? "current" : ""}`}
                    style={{
                      height:
                        minutes === 0
                          ? 0
                          : `${Math.max(12, Math.round((minutes / weekMax) * 100))}%`,
                    }}
                  />
                  <small>{WEEKDAY_LABELS[i]}</small>
                </div>
              ))}
            </div>
            <div className="weekly-goal">
              <div>
                <Target />
                <span>
                  <strong>
                    {goalRemaining === 0 ? "Meta semanal completada" : "Tu meta está cerca"}
                  </strong>
                  <small>
                    {goalRemaining === 0
                      ? "Sigue así la próxima semana."
                      : goalRemaining === 1
                        ? "Un entreno más y lo consigues."
                        : `Te faltan ${goalRemaining} entrenos para tu meta.`}
                  </small>
                </span>
              </div>
              <div className="goal-checks">
                {Array.from({ length: WEEKLY_GOAL }, (_, index) =>
                  weekSessions.length > index ? (
                    <span key={index}>
                      <Check />
                    </span>
                  ) : (
                    <span key={index} />
                  ),
                )}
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
                  {relativeDateLabel(s.date, today)} <span>·</span> {s.duration} min <span>·</span>{" "}
                  {s.techniques.length} {s.techniques.length === 1 ? "técnica" : "técnicas"}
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
          {nextEvent ? (
            <div className="event-preview">
              <div className="event-topline">
                <span className="event-date">
                  <small>{nextEvent.month}</small>
                  <strong>{nextEvent.day}</strong>
                </span>
                <div>
                  <h3>{nextEvent.title}</h3>
                  <p>Conecta, practica y comparte.</p>
                </div>
              </div>
              <div className="event-detail">
                <Clock3 size={11} /> {nextEvent.date}
              </div>
              <div className="event-detail">
                <MapPin size={11} /> {nextEvent.location}
              </div>
              <Button
                variant={joined.includes(nextEvent.id) ? "secondary" : "outline"}
                onClick={() => toggleEvent(nextEvent.id)}
              >
                {joined.includes(nextEvent.id) ? (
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
          ) : (
            <div className="event-preview">
              <p className="muted-copy">No hay eventos próximos por ahora.</p>
              <Button variant="outline" asChild>
                <Link to="/events">
                  Ver eventos <ArrowRight size={12} />
                </Link>
              </Button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
