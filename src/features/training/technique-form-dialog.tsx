import { useEffect, useState, type SubmitEvent } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseYouTubeVideoId } from "@/lib/youtube";
import type { Technique, TechniqueDraft, TechniqueVideo } from "./data";
import { useTraining } from "./store";
import { fetchVideoTitle } from "./video-fns";
import { VideoThumbnail } from "./video-thumbnail";

const STATUS_OPTIONS: Technique["status"][] = ["Por aprender", "En práctica", "Dominada"];
const GENERIC_TITLE = "Video de YouTube";
const MAX_VIDEOS = 10;

export function TechniqueFormDialog({
  open,
  onOpenChange,
  technique,
  initial,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  technique?: Technique | null;
  initial?: Partial<TechniqueDraft>;
}) {
  const { techniques, createTechnique, updateTechnique, deleteTechnique } = useTraining();
  const isEdit = Boolean(technique);

  const [tab, setTab] = useState("datos");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState<Technique["status"]>("Por aprender");
  const [description, setDescription] = useState("");
  const [stepText, setStepText] = useState("");
  const [videos, setVideos] = useState<TechniqueVideo[]>([]);
  const [videoInput, setVideoInput] = useState("");
  const [videoError, setVideoError] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    const preset = technique ? undefined : initial;
    setName(technique?.name ?? preset?.name ?? "");
    setCategory(technique?.category ?? preset?.category ?? "");
    setPosition(technique?.position ?? preset?.position ?? "");
    setStatus(technique?.status ?? preset?.status ?? "Por aprender");
    setDescription(technique?.description ?? preset?.description ?? "");
    setStepText(technique?.steps.join("\n") ?? preset?.steps?.join("\n") ?? "");
    setVideos(technique?.videos.map((video) => ({ ...video })) ?? preset?.videos ?? []);
    setVideoInput("");
    setVideoError("");
    setError("");
    setPending(false);
    setConfirmingDelete(false);
    setTab("datos");
  }, [open, technique, initial]);

  const categories = [...new Set(techniques.map((item) => item.category))];
  const positions = [...new Set(techniques.map((item) => item.position))];

  function addVideo() {
    const id = parseYouTubeVideoId(videoInput);
    if (!id) {
      setVideoError("Enlace de YouTube no válido");
      return;
    }
    if (videos.some((video) => video.id === id)) {
      setVideoError("Ese video ya está vinculado");
      return;
    }
    if (videos.length >= MAX_VIDEOS) {
      setVideoError(`Máximo ${MAX_VIDEOS} videos por técnica`);
      return;
    }
    setVideos((current) => [...current, { id, title: "" }]);
    setVideoInput("");
    setVideoError("");
  }

  function removeVideo(id: string) {
    setVideos((current) => current.filter((video) => video.id !== id));
  }

  async function enrich(video: TechniqueVideo): Promise<TechniqueVideo> {
    if (video.title && video.title !== GENERIC_TITLE) return video;
    try {
      const result = await fetchVideoTitle({ data: { videoId: video.id } });
      return result.ok ? { ...video, title: result.title } : video;
    } catch {
      return video;
    }
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    let nextVideos = videos;
    if (videoInput.trim()) {
      const id = parseYouTubeVideoId(videoInput);
      if (!id) {
        setVideoError("Enlace de YouTube no válido");
        setTab("videos");
        return;
      }
      if (nextVideos.some((video) => video.id === id)) {
        setVideoError("Ese video ya está vinculado");
        setTab("videos");
        return;
      }
      if (nextVideos.length >= MAX_VIDEOS) {
        setVideoError(`Máximo ${MAX_VIDEOS} videos por técnica`);
        setTab("videos");
        return;
      }
      nextVideos = [...nextVideos, { id, title: "" }];
    }

    if (!name.trim() || !category.trim() || !position.trim()) {
      setError("Completa el nombre, la categoría y la posición.");
      setTab("datos");
      return;
    }

    setPending(true);
    const results = await Promise.allSettled(nextVideos.map(enrich));
    const enrichedVideos = nextVideos.map((video, index) => {
      const result = results[index];
      return result?.status === "fulfilled" ? result.value : video;
    });

    const draft = {
      name: name.trim(),
      category: category.trim(),
      position: position.trim(),
      description: description.trim(),
      steps: stepText
        .split("\n")
        .map((step) => step.trim())
        .filter(Boolean)
        .slice(0, 20),
      videos: enrichedVideos,
    };

    try {
      if (technique) updateTechnique(technique.id, draft);
      else createTechnique({ ...draft, status });
      onOpenChange(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="technique-dialog">
        <DialogHeader>
          <DialogTitle>
            {confirmingDelete ? "Eliminar técnica" : isEdit ? "Editar técnica" : "Nueva técnica"}
          </DialogTitle>
          <DialogDescription>
            {confirmingDelete
              ? "Esta acción no se puede deshacer."
              : isEdit
                ? "Actualiza los datos o los videos vinculados."
                : "Añade los datos y vincula sus videos de YouTube."}
          </DialogDescription>
        </DialogHeader>

        {confirmingDelete && technique ? (
          <div className="delete-confirm">
            <p>¿Eliminar «{technique.name}»? Se perderán sus videos.</p>
            <div className="form-actions">
              <span className="form-actions-spacer" />
              <Button type="button" variant="outline" onClick={() => setConfirmingDelete(false)}>
                Cancelar
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  deleteTechnique(technique.id);
                  onOpenChange(false);
                }}
              >
                Eliminar
              </Button>
            </div>
          </div>
        ) : (
          <form className="technique-form" noValidate onSubmit={submit}>
            <Tabs value={tab} onValueChange={setTab} className="technique-form-tabs">
              <TabsList className="tabs-list">
                <TabsTrigger value="datos">Datos</TabsTrigger>
                <TabsTrigger value="videos">
                  Videos{videos.length > 0 ? ` (${videos.length})` : ""}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="datos">
                <div className="form-grid">
                  <label className="form-full">
                    Nombre de la técnica
                    <input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      maxLength={120}
                      placeholder="Ej. Triángulo desde guardia"
                    />
                  </label>
                  <label>
                    Categoría
                    <input
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      maxLength={60}
                      list="technique-categories"
                      placeholder="Ej. Sumisión"
                    />
                  </label>
                  <label>
                    Posición
                    <input
                      value={position}
                      onChange={(event) => setPosition(event.target.value)}
                      maxLength={60}
                      list="technique-positions"
                      placeholder="Ej. Guardia cerrada"
                    />
                  </label>
                  {!isEdit && (
                    <label>
                      Estado
                      <select
                        value={status}
                        onChange={(event) => setStatus(event.target.value as Technique["status"])}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="form-full">
                    Descripción
                    <textarea
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      maxLength={2_000}
                      rows={3}
                      placeholder="¿Qué hace funcionar esta técnica?"
                    />
                  </label>
                  <label className="form-full">
                    Pasos (uno por línea)
                    <textarea
                      value={stepText}
                      onChange={(event) => setStepText(event.target.value)}
                      rows={5}
                      placeholder={"Rompe la postura.\nControla el brazo.\nAjusta el ángulo."}
                    />
                  </label>
                </div>
                <datalist id="technique-categories">
                  {categories.map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
                <datalist id="technique-positions">
                  {positions.map((value) => (
                    <option key={value} value={value} />
                  ))}
                </datalist>
              </TabsContent>

              <TabsContent value="videos">
                <div className="form-grid">
                  <label className="form-full">
                    Enlace de YouTube
                    <input
                      value={videoInput}
                      onChange={(event) => {
                        setVideoInput(event.target.value);
                        setVideoError("");
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          addVideo();
                        }
                      }}
                      placeholder="https://www.youtube.com/watch?v=..."
                    />
                  </label>
                  <Button type="button" variant="outline" className="form-full" onClick={addVideo}>
                    <Plus /> Añadir video
                  </Button>
                </div>
                {videoError ? (
                  <p className="form-error" role="alert">
                    {videoError}
                  </p>
                ) : null}

                {videos.length === 0 ? (
                  <p className="video-empty">
                    El primer video que añadas será la portada de la técnica.
                  </p>
                ) : (
                  <ul className="video-manage-list">
                    {videos.map((video, index) => (
                      <li key={video.id} className="video-manage-item">
                        <span className="video-manage-thumb">
                          <VideoThumbnail videoId={video.id} alt="" />
                        </span>
                        <span className="video-manage-copy">
                          <strong>{video.title || "El título se obtendrá al guardar"}</strong>
                          <small>{index === 0 ? "Portada" : `Video ${index + 1}`}</small>
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVideo(video.id)}
                        >
                          <Trash2 /> Quitar
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </TabsContent>
            </Tabs>

            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="form-actions">
              {isEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  className="destructive-ghost"
                  onClick={() => setConfirmingDelete(true)}
                >
                  <Trash2 /> Eliminar técnica
                </Button>
              )}
              <span className="form-actions-spacer" />
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear técnica"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
