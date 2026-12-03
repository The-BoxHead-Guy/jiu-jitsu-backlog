import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Box, Check, ExternalLink, Pencil } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { youTubeEmbedUrl, youTubeWatchUrl } from "@/lib/youtube";
import type { Technique } from "./data";
import { StatusBadge } from "./technique-card";
import { useTraining } from "./store";
import { VideoThumbnail } from "./video-thumbnail";

export function TechniqueDetailDialog({
  technique,
  open,
  onOpenChange,
  onEdit,
}: {
  technique: Technique | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (technique: Technique) => void;
}) {
  const { review } = useTraining();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPlayingId(null);
    setReviewed(false);
  }, [open, technique?.id]);

  const playing = technique?.videos.find((video) => video.id === playingId) ?? null;

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value);
        if (!value) setPlayingId(null);
      }}
    >
      <DialogContent className="technique-dialog">
        <DialogHeader>
          <DialogTitle>{technique?.name}</DialogTitle>
          <DialogDescription>
            {technique?.position} · {technique?.category}
          </DialogDescription>
        </DialogHeader>
        {technique && (
          <>
            <StatusBadge status={technique.status} />

            {playingId ? (
              <div className="video-player">
                <div className="video-frame">
                  <iframe
                    src={`${youTubeEmbedUrl(playingId)}?autoplay=1&rel=0`}
                    title={`${technique.name} · ${playing?.title || "Video de YouTube"}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                <div className="video-player-actions">
                  <Button variant="outline" size="sm" onClick={() => setPlayingId(null)}>
                    <ArrowLeft /> Volver a la lista
                  </Button>
                  <Button variant="link" size="sm" asChild>
                    <a href={youTubeWatchUrl(playingId)} target="_blank" rel="noreferrer">
                      Abrir en YouTube <ExternalLink />
                    </a>
                  </Button>
                </div>
              </div>
            ) : technique.videos.length > 0 ? (
              <div className="video-grid">
                {technique.videos.map((video) => (
                  <button
                    key={video.id}
                    type="button"
                    className="video-card"
                    onClick={() => setPlayingId(video.id)}
                  >
                    <span className="video-card-thumb">
                      <VideoThumbnail videoId={video.id} alt="" />
                    </span>
                    <span className="video-card-title">{video.title || "Video de YouTube"}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="video-empty">
                Aún no hay videos vinculados. Usa «Editar técnica» para añadir uno.
              </p>
            )}

            <p className="detail-intro">{technique.description}</p>
            <ol className="step-list">
              {technique.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p className="muted-copy">
              Practica siempre bajo la supervisión de tu instructor. Detén la técnica ante cualquier
              señal de rendición.
            </p>
            <div className="detail-actions">
              <Button variant="outline" asChild>
                <Link to="/study">
                  <Box /> Estudio 3D
                </Link>
              </Button>
              <Button variant="outline" onClick={() => onEdit(technique)}>
                <Pencil /> Editar técnica
              </Button>
              <Button
                disabled={reviewed}
                onClick={() => {
                  review(technique.id);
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
  );
}
