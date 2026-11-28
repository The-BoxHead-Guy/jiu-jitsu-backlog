import { Play, Layers } from "lucide-react";
import photo from "@/assets/dojo-training.asset.json";
import type { Technique } from "./data";
export function StatusBadge({ status }: { status: Technique["status"] }) {
  return (
    <span
      className={`badge ${status === "Dominada" ? "mastered" : status === "Por aprender" ? "waiting" : ""}`}
    >
      <span>●</span> {status}
    </span>
  );
}
export function TechniqueCard({
  technique: t,
  onClick,
  index = 0,
}: {
  technique: Technique;
  onClick: () => void;
  index?: number;
}) {
  return (
    <button type="button" className="technique-card" onClick={onClick}>
      <div className={`technique-photo ${index % 2 === 0 ? "photo-one" : "photo-two"}`}>
        <img src={photo.url} alt="Atletas practicando jiu-jitsu en el tatami" />
        <span className="photo-tag">{t.category}</span>
        <span className="photo-play">
          <Play size={10} fill="currentColor" />
        </span>
      </div>
      <div className="technique-card-body">
        <StatusBadge status={t.status} />
        <h3>{t.name}</h3>
        <div className="technique-meta">
          <Layers size={10} />
          {t.position}
          <span>·</span>
          {t.sessions} sesiones
        </div>
        <div className="progress-label">
          <span>Tu dominio</span>
          <strong>{t.progress}%</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${t.progress}%` }} />
        </div>
      </div>
    </button>
  );
}
