import { daysAgoISO, parseLocalDate, todayISO } from "@/lib/dates";

export type TechniqueVideo = {
  id: string;
  title: string;
};

export type Technique = {
  id: number;
  name: string;
  category: string;
  position: string;
  status: "Dominada" | "En práctica" | "Por aprender";
  progress: number;
  sessions: number;
  description: string;
  steps: string[];
  videos: TechniqueVideo[];
};

export type TechniqueDraft = Pick<
  Technique,
  "name" | "category" | "position" | "status" | "description" | "steps" | "videos"
>;

export type TechniqueEdit = Omit<TechniqueDraft, "status">;

export const initialTechniques: Technique[] = [
  {
    id: 1,
    name: "Triángulo desde guardia",
    category: "Sumisión",
    position: "Guardia cerrada",
    status: "En práctica",
    progress: 65,
    sessions: 8,
    description:
      "Controla la postura, aísla un brazo y crea el ángulo antes de cerrar el triángulo.",
    steps: [
      "Rompe la postura y controla una muñeca.",
      "Pasa una pierna sobre el hombro y controla la cabeza.",
      "Ajusta el ángulo, cierra la figura y aplica presión de forma gradual.",
    ],
    videos: [],
  },
  {
    id: 2,
    name: "Pase de guardia con rodilla",
    category: "Pase de guardia",
    position: "Media guardia",
    status: "En práctica",
    progress: 45,
    sessions: 5,
    description:
      "Mantén el control de la parte superior y desliza la rodilla para superar la guardia.",
    steps: [
      "Gana el control interior y el underhook.",
      "Fija el hombro y desliza la rodilla.",
      "Libera el pie y estabiliza el control lateral.",
    ],
    videos: [],
  },
  {
    id: 3,
    name: "Escape de montada",
    category: "Escape",
    position: "Montada",
    status: "Dominada",
    progress: 100,
    sessions: 14,
    description: "Recupera espacio con un puente y una salida de cadera.",
    steps: [
      "Protege el cuello y mantén los codos cerca.",
      "Crea desequilibrio con el puente.",
      "Desplaza la cadera y recupera media guardia.",
    ],
    videos: [],
  },
  {
    id: 4,
    name: "Armbar desde guardia",
    category: "Sumisión",
    position: "Guardia cerrada",
    status: "En práctica",
    progress: 72,
    sessions: 10,
    description: "Aísla el brazo y controla la línea del hombro.",
    steps: [
      "Controla la muñeca y el codo.",
      "Gira la cadera y pasa la pierna sobre la cabeza.",
      "Mantén las rodillas juntas y extiende con cuidado.",
    ],
    videos: [],
  },
  {
    id: 5,
    name: "Raspado de tijera",
    category: "Raspado",
    position: "Guardia cerrada",
    status: "Dominada",
    progress: 100,
    sessions: 12,
    description: "Rompe la base para llegar a montada con control.",
    steps: [
      "Controla manga y solapa.",
      "Abre la guardia y coloca la espinilla en diagonal.",
      "Carga el peso del compañero y ejecuta el barrido.",
    ],
    videos: [],
  },
  {
    id: 6,
    name: "Berimbolo",
    category: "Transición",
    position: "De la Riva",
    status: "Por aprender",
    progress: 0,
    sessions: 0,
    description: "Transición avanzada hacia el control de espalda.",
    steps: [
      "Establece los controles de De la Riva.",
      "Practica la inversión con tu instructor.",
      "Conecta la transición con el control de espalda.",
    ],
    videos: [],
  },
];
export type Session = {
  id: number;
  date: string;
  title: string;
  type: string;
  duration: number;
  techniques: string[];
  note: string;
};
export function buildInitialSessions(today: Date = new Date()): Session[] {
  const date = (daysAgo: number) => daysAgoISO(daysAgo, today);
  return [
    {
      id: 1,
      date: date(1),
      title: "Guardia cerrada y ataques",
      type: "Gi",
      duration: 90,
      techniques: ["Triángulo desde guardia", "Armbar desde guardia"],
      note: "Mejorar el ángulo antes de cerrar el triángulo. Buen control de postura.",
    },
    {
      id: 2,
      date: date(4),
      title: "Pases y control lateral",
      type: "No-Gi",
      duration: 60,
      techniques: ["Pase de guardia con rodilla"],
      note: "Mantener el underhook durante todo el pase.",
    },
    {
      id: 3,
      date: date(7),
      title: "Defensa y recuperación",
      type: "Gi",
      duration: 90,
      techniques: ["Escape de montada", "Raspado de tijera"],
      note: "Practiqué los escapes con compañeros de mayor peso.",
    },
    {
      id: 4,
      date: date(30),
      title: "Fundamentos de guardia",
      type: "Gi",
      duration: 75,
      techniques: ["Raspado de tijera"],
      note: "Trabajar el desequilibrio antes del raspado.",
    },
    {
      id: 5,
      date: date(70),
      title: "Primeros ataques",
      type: "Gi",
      duration: 60,
      techniques: ["Armbar desde guardia"],
      note: "Revisar la posición de la rodilla.",
    },
  ];
}

export const initialSessions: Session[] = buildInitialSessions();

export type ClassNoteType = "Gi" | "No-Gi" | "Open mat";

export type ClassNote = {
  id: number;
  date: string;
  type: ClassNoteType;
  title: string;
  body: string;
};

export type ClassNoteDraft = Omit<ClassNote, "id">;

const closedGuardNote = `Hoy trabajamos la guardia cerrada. La idea es cerrar el triangulo antes de que el rival se levante, controlando la postura desde el primer segundo.

* Romper la postura tirando de la solapa y la manga
* Abrir la guardia y subir la pierna por el hombro
* Controlar la cabeza con la mano libre y cerrar el triangulo
* Ajustar el angulo antes de apretar

Fin del tronco. Si el rival esconde el brazo:

1. Cambiar al armbar desde el mismo angulo
2. Pasar a la omoplata si gira el cuerpo
3. Volver a guardia y reiniciar el ataque`;

export function buildInitialClassNotes(today: Date = new Date()): ClassNote[] {
  const date = (daysAgo: number) => daysAgoISO(daysAgo, today);
  return [
    {
      id: 1,
      date: date(2),
      type: "Gi",
      title: "Guardia cerrada: tronco y bifurcación",
      body: closedGuardNote,
    },
    {
      id: 2,
      date: date(9),
      type: "No-Gi",
      title: "Pases y control lateral",
      body: `Repasamos el pase con rodilla. El detalle que faltaba era mantener el underhook durante todo el movimiento y no soltarlo al cambiar de cadera.

* Ganar el control interior antes de mover la rodilla
* Fijar el hombro y deslizar la rodilla sin levantar el peso
* Liberar el pie y estabilizar el control lateral`,
    },
  ];
}

export const initialClassNotes: ClassNote[] = buildInitialClassNotes();
export const students = [
  { name: "Alejandro Martínez", initials: "AM", belt: "Azul", attendance: 92, sessions: 48 },
  { name: "Lucía Fernández", initials: "LF", belt: "Blanco", attendance: 86, sessions: 24 },
  { name: "Diego Ramírez", initials: "DR", belt: "Morado", attendance: 95, sessions: 126 },
  { name: "Valentina Torres", initials: "VT", belt: "Azul", attendance: 89, sessions: 62 },
  { name: "Mateo García", initials: "MG", belt: "Blanco", attendance: 78, sessions: 18 },
];
export const events = [
  {
    id: 1,
    day: "28",
    month: "NOV",
    dateISO: "2026-11-28",
    title: "Open mat · Sábado de rolls",
    date: "Sábado, 28 noviembre · 10:00",
    location: "Academia Arashi",
    type: "Open mat",
  },
  {
    id: 2,
    day: "05",
    month: "DIC",
    dateISO: "2026-12-05",
    title: "Seminario de guardia y transiciones",
    date: "Sábado, 5 diciembre · 11:00",
    location: "Academia Arashi",
    type: "Seminario",
  },
  {
    id: 3,
    day: "12",
    month: "DIC",
    dateISO: "2026-12-12",
    title: "Copa de Jiu-Jitsu · Invierno",
    date: "Sábado, 12 diciembre · 09:00",
    location: "Polideportivo Central",
    type: "Competición",
  },
];
export function filterSessions(sessions: Session[], months: number, reference = todayISO()) {
  const end = parseLocalDate(reference);
  const start = parseLocalDate(reference);
  start.setMonth(start.getMonth() - months);
  return sessions.filter((session) => {
    const date = parseLocalDate(session.date);
    return date >= start && date <= end;
  });
}
