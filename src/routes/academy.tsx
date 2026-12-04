import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Award, CalendarDays } from "lucide-react";
import { PageHeading } from "@/features/training/shell";
import { students } from "@/features/training/data";
import { pageHead } from "@/features/training/meta";
import { Button } from "@/components/ui/button";
import { selectedClass } from "@/lib/utils";

const BELT_TONES: Record<string, string> = {
  Blanco: "white",
  Azul: "blue",
  Morado: "purple",
};

function beltMarkClass(belt: string): string {
  const tone = BELT_TONES[belt];
  return tone ? `belt-mark belt-mark--${tone}` : "belt-mark";
}

export const Route = createFileRoute("/academy")({
  head: () =>
    pageHead(
      "Mi academia",
      "Sigue la asistencia y los cinturones de los alumnos de Academia Arashi.",
    ),
  component: Academy,
});
function Academy() {
  const [belt, setBelt] = useState("Todos");
  const [roster, setRoster] = useState(students);
  const averageAttendance = Math.round(
    students.reduce((sum, student) => sum + student.attendance, 0) / students.length,
  );
  const beltsRepresented = new Set(students.map((student) => student.belt)).size;
  return (
    <>
      <PageHeading
        eyebrow="CRECEMOS JUNTOS"
        title="Mi academia"
        subtitle="El progreso individual también se construye en equipo."
      />
      <div className="academy-banner">
        <span className="academy-avatar">
          A<span>↗</span>
        </span>
        <div>
          <h2>Academia Arashi</h2>
          <p>Madrid, España · Profesor Rafael Santos · Cinturón negro</p>
        </div>
        <span className="badge is-mastered">Academia de demostración</span>
      </div>
      <div className="stats-grid">
        <article className="stat-card">
          <div className="stat-label">
            Alumnos activos
            <Users />
          </div>
          <div className="stat-number">
            <strong>{students.length}</strong>
          </div>
          <p className="stat-detail">Perfiles de muestra</p>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Asistencia media
            <CalendarDays />
          </div>
          <div className="stat-number">
            <strong>
              {averageAttendance}
              <span className="text-muted-foreground">%</span>
            </strong>
          </div>
          <p className="stat-detail is-positive">Compromiso constante</p>
        </article>
        <article className="stat-card">
          <div className="stat-label">
            Cinturones representados
            <Award />
          </div>
          <div className="stat-number">
            <strong>{beltsRepresented}</strong>
          </div>
          <p className="stat-detail">Datos de muestra</p>
        </article>
      </div>
      <div className="toolbar">
        <div className="filter-tabs">
          {["Todos", "Blanco", "Azul", "Morado"].map((b) => (
            <Button
              variant="ghost"
              key={b}
              className={selectedClass(belt, b)}
              onClick={() => setBelt(b)}
            >
              {b}
            </Button>
          ))}
        </div>
        <span className="history-summary">Vista de instructor · demo</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ALUMNO</th>
              <th>CINTURÓN</th>
              <th>ASISTENCIA</th>
              <th>SESIONES</th>
              <th>GRADUACIÓN</th>
            </tr>
          </thead>
          <tbody>
            {roster
              .filter((s) => belt === "Todos" || s.belt === belt)
              .map((s) => (
                <tr key={s.name}>
                  <td>
                    <div className="student-name">
                      <span className="profile-avatar">{s.initials}</span>
                      {s.name}
                    </div>
                  </td>
                  <td>
                    <span className={beltMarkClass(s.belt)} />
                    {s.belt}
                  </td>
                  <td className="attendance">{s.attendance}%</td>
                  <td>{s.sessions}</td>
                  <td>
                    <select
                      aria-label={`Cinturón de ${s.name}`}
                      value={s.belt}
                      onChange={(e) => {
                        const nextBelt = e.currentTarget.value;
                        setRoster((items) =>
                          items.map((item) =>
                            item.name === s.name ? { ...item, belt: nextBelt } : item,
                          ),
                        );
                      }}
                    >
                      {["Blanco", "Azul", "Morado", "Marrón", "Negro"].map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      <p className="prototype-notice">
        Las graduaciones de esta demo son simuladas y se reinician al salir de esta pantalla.
      </p>
    </>
  );
}
