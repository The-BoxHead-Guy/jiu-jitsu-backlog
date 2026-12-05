import { Check, Download, Share, SquarePlus } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useInstallPrompt } from "./use-install-prompt";

export function InstallPrompt() {
  const {
    dialogOpen,
    status,
    canPrompt,
    isDismissed,
    promptInstall,
    closeDialog,
    showIosSteps,
    setShowIosSteps,
    iosManual,
    close,
  } = useInstallPrompt();

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent className="install-prompt">
        <div className="install-prompt__glow" aria-hidden="true" />

        {status === "accepted" ? (
          <div className="install-prompt__success">
            <span className="install-prompt__success-icon" aria-hidden="true">
              <Check />
            </span>
            <DialogHeader className="install-prompt__header">
              <DialogTitle className="install-prompt__title">Listo</DialogTitle>
              <DialogDescription className="install-prompt__lead">
                Ya puedes abrirla desde tu inicio.
              </DialogDescription>
            </DialogHeader>
            <button
              type="button"
              className="install-prompt__primary"
              onClick={() => {
                setShowIosSteps(false);
                closeDialog();
              }}
            >
              Empezar
            </button>
          </div>
        ) : (
          <>
            <div className="install-prompt__phone" aria-hidden="true">
              <div className="install-prompt__screen">
                <img
                  className="install-prompt__icon"
                  src="/icons/icon-192.png"
                  alt=""
                  width={192}
                  height={192}
                />
              </div>
            </div>

            <DialogHeader className="install-prompt__header">
              <span className="install-prompt__eyebrow">Tu tatami, siempre a mano</span>
              <DialogTitle className="install-prompt__title">Lleva tu backlog contigo</DialogTitle>
              <DialogDescription className="install-prompt__lead">
                Instálala en tu teléfono y ábrela como una app, sin barra del navegador.
              </DialogDescription>
            </DialogHeader>

            <ul className="install-prompt__benefits">
              <li>
                <Check aria-hidden="true" />
                Pantalla completa
              </li>
              <li>
                <Check aria-hidden="true" />
                Acceso en un toque
              </li>
              <li>
                <Check aria-hidden="true" />
                Sin tienda de apps
              </li>
            </ul>

            {iosManual && showIosSteps ? (
              <ol className="install-prompt__steps">
                <li>
                  <span className="install-prompt__step-number">1</span>
                  <span>
                    Toca <Share aria-hidden="true" /> Compartir en Safari.
                  </span>
                </li>
                <li>
                  <span className="install-prompt__step-number">2</span>
                  <span>
                    Elige <SquarePlus aria-hidden="true" /> «Añadir a pantalla de inicio».
                  </span>
                </li>
              </ol>
            ) : null}

            {status === "error" ? (
              <p className="install-prompt__error" role="alert">
                Tu navegador no mostró el aviso de instalación. Puedes intentarlo desde su menú, con
                la opción «Instalar app» o «Añadir a pantalla de inicio».
              </p>
            ) : null}
            {status === "dismissed" ? (
              <p className="install-prompt__error" role="status">
                La instalación se canceló. Puedes intentarlo de nuevo desde el menú del navegador.
              </p>
            ) : null}

            <div className="install-prompt__actions">
              {canPrompt ? (
                <button
                  type="button"
                  className="install-prompt__primary"
                  onClick={() => void promptInstall()}
                  disabled={status === "prompting"}
                >
                  <Download aria-hidden="true" />
                  {status === "prompting" ? "Abriendo…" : "Instalar app"}
                </button>
              ) : null}
              {iosManual && !showIosSteps ? (
                <button
                  type="button"
                  className="install-prompt__primary"
                  onClick={() => setShowIosSteps(true)}
                  aria-expanded={showIosSteps}
                >
                  Ver cómo instalar
                </button>
              ) : null}
              <button type="button" className="install-prompt__secondary" onClick={close}>
                Ahora no
              </button>
            </div>

            <p className="install-prompt__footnote">
              {isDismissed
                ? "Puedes instalarla cuando quieras desde el menú del navegador."
                : "Puedes desinstalarla cuando quieras."}
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
