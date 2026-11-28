import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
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
  Menu,
  ArrowUpRight,
  Check,
  Command,
  CircleHelp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useTraining } from "./store";
const navigation = [
  { to: "/", label: "Mi dashboard", icon: LayoutDashboard },
  { to: "/tecnicas", label: "Mis técnicas", icon: BookOpen },
  { to: "/progreso", label: "Árbol de habilidades", icon: GitBranch },
  { to: "/historial", label: "Historial de entrenos", icon: History },
  { to: "/plan-de-juego", label: "Plan de juego", icon: Swords },
] as const;
const community = [
  { to: "/academia", label: "Mi academia", icon: Users },
  { to: "/eventos", label: "Eventos", icon: CalendarDays },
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
  const [mobile, setMobile] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [help, setHelp] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const { techniques } = useTraining();
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "sidebar-open" : ""}`}>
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
              <Link
                to={n.to}
                className={`nav-link ${path === n.to ? "is-active" : ""}`}
                onClick={() => setMobile(false)}
              >
                <n.icon size={18} />
                <span>{n.label}</span>
                {n.to === "/tecnicas" && <small>24</small>}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="nav-label community-label">COMUNIDAD</div>
        <nav>
          {community.map((n) => (
            <Button variant="ghost" asChild key={n.to}>
              <Link
                to={n.to}
                className={`nav-link ${path === n.to ? "is-active" : ""}`}
                onClick={() => setMobile(false)}
              >
                <n.icon size={18} />
                <span>{n.label}</span>
                {n.to === "/eventos" && <i className="nav-dot" />}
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
      {mobile && <div className="mobile-scrim" onClick={() => setMobile(false)} />}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <Button
              variant="ghost"
              size="icon"
              className="mobile-menu"
              aria-label="Abrir menú"
              onClick={() => setMobile(!mobile)}
            >
              <Menu />
            </Button>
            <span>Mi espacio</span>
            <ChevronRight size={13} />
            <strong>
              {[...navigation, ...community].find((n) => n.to === path)?.label ??
                (path === "/estudio" ? "Estudio 3D" : "Mi dashboard")}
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
                        to="/tecnicas"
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
                  <Link to="/eventos" onClick={() => setNotifications(false)}>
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
        <footer className="page-footer">
          <span>El progreso se construye en el tatami.</span>
          <span>
            THE JIU-JITSU BACKLOG <span className="footer-dot">•</span>{" "}
            <span>Demo · Datos ficticios</span>
          </span>
        </footer>
      </div>
      <SessionDialog />
      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tu siguiente versión empieza aquí.</DialogTitle>
            <DialogDescription>
              Esta es una demo de validación con información ficticia. Los cambios permanecen
              durante esta visita; no hay cuentas reales ni datos compartidos.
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
  function submit(e: FormEvent<HTMLFormElement>) {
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
              <input type="date" name="date" defaultValue="2026-11-27" max="2026-11-27" required />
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
