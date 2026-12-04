import { Play, Layers, Video } from "lucide-react";

import type { Technique } from "./data";
import { VideoThumbnail } from "./video-thumbnail";

export function StatusBadge({ status }: { status: Technique["status"] }) {
  return (
    <span
      className={`badge ${status === "Dominada" ? "is-mastered" : status === "Por aprender" ? "is-waiting" : ""}`}
    >
      <span>●</span> {status}
    </span>
  );
}

export function TechniqueCard({
  technique: t,
  onClick,
}: {
  technique: Technique;
  onClick: () => void;
}) {
  const cover = t.videos[0];
  return (
    <button type="button" className="technique-card" onClick={onClick}>
      <div className="technique-photo">
        {cover ? (
          <VideoThumbnail videoId={cover.id} alt="" />
        ) : (
          <span className="technique-media-fallback" aria-hidden="true">
            <Video />
          </span>
        )}
        <span className="photo-tag">{t.category}</span>
        {cover && (
          <span className="photo-play">
            <Play size={10} fill="currentColor" />
          </span>
        )}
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
