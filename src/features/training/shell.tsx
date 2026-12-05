import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode, type SubmitEvent } from "react";
import {
  LayoutDashboard,
  BookOpen,
  GitBranch,
  History,
  Swords,
  Users,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  Plus,
  X,
  MoreHorizontal,
  ArrowUpRight,
  Check,
  Command,
  CircleHelp,
  NotebookPen,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInstall } from "@/features/pwa/install-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useTraining } from "./store";
import { submitFeedback } from "@/features/feedback/feedback-fns";
import { todayISO } from "@/lib/dates";
const navigation = [
  { to: "/", label: "Mi dashboard", shortLabel: "Inicio", icon: LayoutDashboard },
  { to: "/techniques", label: "Mis técnicas", shortLabel: "Técnicas", icon: BookOpen },
  { to: "/progress", label: "Árbol de habilidades", shortLabel: "Árbol", icon: GitBranch },
  { to: "/history", label: "Historial de entrenos", shortLabel: "Historial", icon: History },
  { to: "/game-plan", label: "Plan de juego", shortLabel: "Plan", icon: Swords },
] as const;
const community = [
  { to: "/academy", label: "Mi academia", icon: Users },
  { to: "/classes", label: "Bitácora de clases", icon: NotebookPen },
  { to: "/events", label: "Eventos", icon: CalendarDays },
] as const;
export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-symbol">
        <Swords size={26} strokeWidth={2.5} />
      </span>
      <span>
        THE JIU-JITSU
        <strong>
          BACKLOG<span className="brand-period">.</span>
        </strong>
      </span>
    </Link>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { setSessionOpen } = useTraining();
  const [notifications, setNotifications] = useState(false);
  const [help, setHelp] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const { techniques, saveStatus } = useTraining();
  const { canOfferInstall, openDialog: openInstallDialog } = useInstall();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="workspace">
          <span className="academy-avatar">
            A<span>↗</span>
          </span>
          <div>
            <strong>Academia Arashi</strong>
            <small>Tu espacio de entrenamiento</small>
          </div>
          <ChevronDown size={14} />
        </div>
        <div className="nav-label">TU ENTRENAMIENTO</div>
        <nav>
          {navigation.map((n) => (
            <Button variant="ghost" asChild key={n.to}>
              <Link to={n.to} className={`nav-link ${path === n.to ? "is-active" : ""}`}>
                <n.icon size={18} />
                <span>{n.label}</span>
                {n.to === "/techniques" && <small>{techniques.length}</small>}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="nav-label community-label">ACADEMIA</div>
        <nav>
          {community.map((n) => (
            <Button variant="ghost" asChild key={n.to}>
              <Link to={n.to} className={`nav-link ${path === n.to ? "is-active" : ""}`}>
                <n.icon size={18} />
                <span>{n.label}</span>
                {n.to === "/events" && <i className="nav-dot" />}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="journey-note">
            <span className="tiny-eyebrow">MENTALIDAD DE CINTURÓN NEGRO</span>
            <p>
              Un poco mejor.
              <br />
              En cada entrenamiento.
            </p>
            <span className="belt-stripes">
              <i />
              <i />
              <i />
              <i />
            </span>
          </div>
          <Button variant="ghost" className="help-button" onClick={() => setHelp(true)}>
            <CircleHelp /> Ayuda y feedback <ArrowUpRight size={14} />
          </Button>
          {canOfferInstall && (
            <Button variant="ghost" className="install-entry" onClick={openInstallDialog}>
              <Download /> <span>Instalar app</span> <ArrowUpRight size={14} />
            </Button>
          )}
          <div className="user-profile">
            <span className="profile-avatar">AM</span>
            <span>
              <strong>Alejandro Martínez</strong>
              <small>
                <i className="blue-belt" /> Cinturón azul · 2 grados
              </small>
            </span>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Mi espacio</span>
            <ChevronRight size={13} />
            <strong>
              {[...navigation, ...community].find((n) => n.to === path)?.label ??
                (path === "/study" ? "Estudio 3D" : "Mi dashboard")}
            </strong>
          </div>
          <div className="topbar-tools">
            <div className="search-wrap">
              <Search size={16} />
              <input
                aria-label="Buscar técnicas"
                placeholder="Buscar una técnica..."
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
              />
              <span className="search-key">
                <Command size={10} /> K
              </span>
              {searchOpen && (
                <div className="search-results">
                  <div className="flex items-center justify-between">
                    <small>TÉCNICAS</small>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Cerrar búsqueda"
                      onClick={() => setSearchOpen(false)}
                    >
                      <X />
                    </Button>
                  </div>
                  {techniques
                    .filter((t) => t.name.toLowerCase().includes(query.toLowerCase()))
                    .map((t) => (
                      <Link
                        key={t.id}
                        to="/techniques"
                        search={{ q: t.name }}
                        onClick={() => {
                          setSearchOpen(false);
                          setQuery("");
                        }}
                      >
                        {t.name}
                        <ArrowUpRight size={14} />
                      </Link>
                    ))}
                  {techniques.filter((t) => t.name.toLowerCase().includes(query.toLowerCase()))
                    .length === 0 && <p>Sin resultados.</p>}
                </div>
              )}
            </div>
            <div className="notification-wrap">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notificaciones"
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={18} />
                <i className="notification-dot" />
              </Button>
              {notifications && (
                <div className="notification-panel">
                  <strong>Estás al día</strong>
                  <p>El open mat de tu academia es mañana a las 10:00.</p>
                  <Link to="/events" onClick={() => setNotifications(false)}>
                    Ver eventos <ChevronRight size={14} />
                  </Link>
                </div>
              )}
            </div>
            <span className="topbar-divider" />
            <span className="profile-avatar small-avatar">AM</span>
          </div>
        </header>
        <main className="page-content">{children}</main>
        {saveStatus === "error" && (
          <div className="save-error" role="status">
            No se pudo guardar en este navegador. Inténtalo de nuevo.
          </div>
        )}
        <footer className="page-footer">
          <span>
            El progreso se construye en el tatami.{" "}
            <button type="button" className="footer-feedback" onClick={() => setFeedbackOpen(true)}>
              Enviar comentarios
            </button>
          </span>
          <span>
            THE JIU-JITSU BACKLOG <span className="footer-dot">•</span>{" "}
            <span>Demo · Datos ficticios</span>
          </span>
        </footer>
      </div>
      <MobileTabBar path={path} />
      <SessionDialog />
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tu siguiente versión empieza aquí.</DialogTitle>
            <DialogDescription>
              Esta es una demo de validación con información ficticia. Tu perfil se guarda de forma
              anónima en este navegador; no hay cuentas reales ni datos compartidos. Si borras las
              cookies, empezarás de nuevo con los datos de ejemplo.
            </DialogDescription>
          </DialogHeader>
          <p className="muted-copy">
            ¿Qué te gustaría mejorar? Comparte tus comentarios con la persona que te invitó a probar
            The Jiu-Jitsu Backlog.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
function MobileTabBar({ path }: { path: string }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const communityActive = community.some((n) => n.to === path);
  const { canOfferInstall, openDialog: openInstallDialog } = useInstall();
  return (
    <>
      {moreOpen && (
        <>
          <div className="mobile-tabbar__scrim" onClick={() => setMoreOpen(false)} />
          <div className="mobile-tabbar__sheet" role="menu" aria-label="Más secciones">
            {community.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                role="menuitem"
                aria-current={path === n.to ? "page" : undefined}
                onClick={() => setMoreOpen(false)}
              >
                <n.icon size={18} />
                <span>{n.label}</span>
              </Link>
            ))}
            {canOfferInstall && (
              <button
                type="button"
                role="menuitem"
                className="mobile-tabbar__install"
                onClick={() => {
                  setMoreOpen(false);
                  openInstallDialog();
                }}
              >
                <Download size={18} />
                <span>Instalar app</span>
              </button>
            )}
          </div>
        </>
      )}
      <nav className="mobile-tabbar" aria-label="Navegación principal">
        {navigation.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className="mobile-tabbar__item"
            aria-current={path === n.to ? "page" : undefined}
          >
            <n.icon size={20} />
            <span>{n.shortLabel}</span>
          </Link>
        ))}
        <button
          type="button"
          className={`mobile-tabbar__item ${communityActive ? "is-active" : ""}`}
          aria-expanded={moreOpen}
          aria-haspopup="menu"
          onClick={() => setMoreOpen((open) => !open)}
        >
          <MoreHorizontal size={20} />
          <span>Más</span>
        </button>
      </nav>
    </>
  );
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="heading-actions">{children}</div>
    </div>
  );
}
export function SessionDialog() {
  const { sessionOpen, setSessionOpen, addSession, techniques } = useTraining();
  const [saved, setSaved] = useState(false);
  function submit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const technique = String(f.get("technique") || "Práctica libre");
    addSession({
      date: String(f.get("date")),
      title: String(f.get("title")),
      type: String(f.get("type")),
      duration: Number(f.get("duration")),
      techniques: [technique],
      note: String(f.get("note")),
    });
    setSaved(true);
  }
  return (
    <Dialog
      open={sessionOpen}
      onOpenChange={(v) => {
        setSessionOpen(v);
        setSaved(false);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {saved ? "Un entrenamiento más. Un paso adelante." : "Registrar entrenamiento"}
          </DialogTitle>
          <DialogDescription>
            {saved
              ? "Tu sesión ya aparece en el historial de esta demo."
              : "Lo que practicas hoy se convierte en tu juego de mañana."}
          </DialogDescription>
        </DialogHeader>
        {saved ? (
          <div className="success-state">
            <span>
              <Check size={30} />
            </span>
            <p>Entrenamiento registrado</p>
            <Button
              onClick={() => {
                setSessionOpen(false);
                setSaved(false);
              }}
            >
              Seguir entrenando <ChevronRight />
            </Button>
          </div>
        ) : (
          <form className="form-grid" onSubmit={submit}>
            <label className="form-full">
              Nombre del entrenamiento
              <input name="title" required placeholder="Ej. Guardia y transiciones" />
            </label>
            <label>
              Fecha
              <input type="date" name="date" defaultValue={todayISO()} max={todayISO()} required />
            </label>
            <label>
              Modalidad
              <select name="type">
                <option>Gi</option>
                <option>No-Gi</option>
                <option>Open mat</option>
              </select>
            </label>
            <label>
              Duración (minutos)
              <input type="number" min="1" max="360" name="duration" defaultValue="90" required />
            </label>
            <label>
              Técnica principal
              <select name="technique">
                {techniques.map((t) => (
                  <option key={t.id}>{t.name}</option>
                ))}
              </select>
            </label>
            <label className="form-full">
              Notas
              <textarea name="note" rows={3} placeholder="¿Qué funcionó? ¿Qué quieres mejorar?" />
            </label>
            <Button type="submit" className="form-full">
              <Plus /> Guardar entrenamiento
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
function FeedbackDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  function reset() {
    setRating(null);
    setComment("");
    setStatus("idle");
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    const form = new FormData(event.currentTarget);

    try {
      const result = await submitFeedback({
        data: {
          ...(rating === null ? {} : { rating }),
          comment,
          path: window.location.pathname,
          website: String(form.get("website") ?? ""),
        },
      });
      if (!result.ok) throw new Error(result.error);
      setStatus("sent");
    } catch (error) {
      console.error("Failed to submit feedback", error);
      setStatus("error");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) reset();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enviar comentarios</DialogTitle>
          <DialogDescription>
            Tu opinión ayuda a mejorar esta demo. Los comentarios se envían de forma anónima y sin
            seguimiento.
          </DialogDescription>
        </DialogHeader>
        {status === "sent" ? (
          <div className="success-state">
            <span>
              <Check size={30} />
            </span>
            <p>Gracias, lo tendremos en cuenta</p>
            <Button
              onClick={() => {
                onOpenChange(false);
                reset();
              }}
            >
              Cerrar
            </Button>
          </div>
        ) : (
          <form className="form-grid" onSubmit={submit}>
            <fieldset className="form-full feedback-rating">
              <legend>¿Cómo lo valoras? (opcional)</legend>
              <div role="group" aria-label="Valoración de 1 a 5">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    type="button"
                    key={value}
                    className="rating-pill"
                    aria-pressed={rating === value}
                    onClick={() => setRating(rating === value ? null : value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="form-full">
              Comentario (opcional)
              <textarea
                name="comment"
                rows={3}
                maxLength={1000}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="¿Qué te ha funcionado? ¿Qué mejorarías?"
              />
            </label>
            <label className="feedback-honeypot" aria-hidden="true">
              No rellenar
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
            {status === "error" && (
              <p className="feedback-error form-full" role="alert">
                No se pudo enviar. Inténtalo de nuevo.
              </p>
            )}
            <Button type="submit" className="form-full" disabled={status === "sending"}>
              {status === "sending" ? "Enviando…" : "Enviar comentario"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
