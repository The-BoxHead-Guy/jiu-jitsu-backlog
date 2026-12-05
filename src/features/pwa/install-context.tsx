import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { detectIOS, detectStandalone, readDismissed, storeDismissed } from "./install-detect";
import { canOfferInstall as deriveCanOfferInstall } from "./install-state";
import type { BeforeInstallPromptEvent } from "./types";

export type InstallStatus = "idle" | "prompting" | "accepted" | "dismissed" | "error";

interface InstallContextValue {
  ready: boolean;
  canOfferInstall: boolean;
  canPrompt: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isDismissed: boolean;
  nudgeDismissed: boolean;
  dialogOpen: boolean;
  status: InstallStatus;
  promptInstall: () => Promise<void>;
  dismissAutoInvite: () => void;
  openDialog: () => void;
  closeDialog: () => void;
  dismissNudge: () => void;
}

const AUTO_OPEN_DELAY = 900;

const InstallContext = createContext<InstallContextValue | null>(null);

export function InstallProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [canPrompt, setCanPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [status, setStatus] = useState<InstallStatus>("idle");
  const autoOpenAttempted = useRef(false);
  const canOfferInstall = deriveCanOfferInstall({ ready, isInstalled, canPrompt, isIOS });

  useEffect(() => {
    const standalone = detectStandalone();
    setIsInstalled(standalone);
    setIsIOS(detectIOS());
    setIsDismissed(readDismissed());

    if (standalone) {
      setCanPrompt(false);
      setReady(true);
      return;
    }

    if (window.__jjbInstallPrompt) setCanPrompt(true);

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      window.__jjbInstallPrompt = event as BeforeInstallPromptEvent;
      setCanPrompt(true);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setCanPrompt(false);
      setDialogOpen(false);
      setStatus("accepted");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    setReady(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!canOfferInstall || isDismissed || autoOpenAttempted.current) return;
    if (window.location.pathname.startsWith("/study")) return;

    let observer: MutationObserver | undefined;
    let safety: ReturnType<typeof setTimeout> | undefined;

    const openWhenNoDialog = () => {
      if (!document.querySelector('[role="dialog"][data-state="open"]')) {
        autoOpenAttempted.current = true;
        setDialogOpen(true);
        return;
      }
      observer = new MutationObserver(() => {
        if (!document.querySelector('[role="dialog"][data-state="open"]')) {
          observer?.disconnect();
          if (safety) clearTimeout(safety);
          autoOpenAttempted.current = true;
          setDialogOpen(true);
        }
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-state"],
      });
      safety = setTimeout(() => observer?.disconnect(), 60000);
    };

    const timer = setTimeout(openWhenNoDialog, AUTO_OPEN_DELAY);

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
      if (safety) clearTimeout(safety);
    };
  }, [canOfferInstall, isDismissed]);

  const promptInstall = useCallback(async () => {
    const deferred = window.__jjbInstallPrompt;
    if (!deferred) {
      setStatus("error");
      return;
    }

    setStatus("prompting");
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      delete window.__jjbInstallPrompt;
      setCanPrompt(false);
      if (choice.outcome === "accepted") {
        setStatus("accepted");
        setIsInstalled(true);
      } else {
        setStatus("dismissed");
      }
    } catch (error) {
      console.error("No se pudo abrir el aviso de instalación", error);
      setStatus("error");
    }
  }, []);

  const dismissAutoInvite = useCallback(() => {
    setIsDismissed(true);
    setDialogOpen(false);
    storeDismissed();
  }, []);

  const openDialog = useCallback(() => {
    setStatus("idle");
    setDialogOpen(true);
  }, []);

  const closeDialog = useCallback(() => {
    setDialogOpen(false);
  }, []);

  const dismissNudge = useCallback(() => {
    setNudgeDismissed(true);
  }, []);

  const value = useMemo<InstallContextValue>(
    () => ({
      ready,
      canOfferInstall,
      canPrompt,
      isInstalled,
      isIOS,
      isDismissed,
      nudgeDismissed,
      dialogOpen,
      status,
      promptInstall,
      dismissAutoInvite,
      openDialog,
      closeDialog,
      dismissNudge,
    }),
    [
      ready,
      canOfferInstall,
      canPrompt,
      isInstalled,
      isIOS,
      isDismissed,
      nudgeDismissed,
      dialogOpen,
      status,
      promptInstall,
      dismissAutoInvite,
      openDialog,
      closeDialog,
      dismissNudge,
    ],
  );

  return <InstallContext.Provider value={value}>{children}</InstallContext.Provider>;
}

export function useInstall() {
  const context = useContext(InstallContext);
  if (!context) {
    throw new Error("useInstall debe usarse dentro de InstallProvider");
  }
  return context;
}
