import { ArrowRight, X } from "lucide-react";

import { useInstall } from "./install-context";

export function InstallNudge() {
  const { canOfferInstall, nudgeDismissed, dismissNudge, openDialog } = useInstall();

  if (!canOfferInstall || nudgeDismissed) return null;

  return (
    <aside className="install-nudge" aria-label="Instalar la app">
      <span className="install-nudge__icon" aria-hidden="true">
        <img src="/icons/icon-192.png" alt="" width={192} height={192} />
      </span>
      <div className="install-nudge__copy">
        <strong>Entrena sin distracciones</strong>
        <p>Ábrela como una app, sin barra del navegador.</p>
      </div>
      <div className="install-nudge__actions">
        <button type="button" className="install-nudge__action" onClick={openDialog}>
          Instalar <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <button
        type="button"
        className="install-nudge__dismiss"
        aria-label="Cerrar"
        onClick={dismissNudge}
      >
        <X aria-hidden="true" />
      </button>
    </aside>
  );
}
