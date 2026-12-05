import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { InstallProvider, useInstall } from "../install-context";
import type { BeforeInstallPromptEvent } from "../types";

function Probe() {
  const {
    ready,
    canPrompt,
    isInstalled,
    isIOS,
    isDismissed,
    status,
    promptInstall,
    dismissAutoInvite,
  } = useInstall();

  return (
    <>
      <span data-testid="ready">{String(ready)}</span>
      <span data-testid="canPrompt">{String(canPrompt)}</span>
      <span data-testid="isInstalled">{String(isInstalled)}</span>
      <span data-testid="isIOS">{String(isIOS)}</span>
      <span data-testid="isDismissed">{String(isDismissed)}</span>
      <span data-testid="status">{status}</span>
      <button onClick={() => void promptInstall()}>prompt</button>
      <button onClick={dismissAutoInvite}>dismiss</button>
    </>
  );
}

function createPromptEvent(outcome: "accepted" | "dismissed") {
  const event = new Event("beforeinstallprompt", { cancelable: true }) as BeforeInstallPromptEvent;
  event.prompt = vi.fn(async () => {});
  event.userChoice = Promise.resolve({ outcome, platform: "web" });
  return event;
}

function renderProvider() {
  return render(
    <InstallProvider>
      <Probe />
    </InstallProvider>,
  );
}

const originalMatchMedia = window.matchMedia;
const originalUserAgent = window.navigator.userAgent;

function installMemoryStorage() {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key) => store.get(key) ?? null,
    key: (index) => [...store.keys()][index] ?? null,
    removeItem: (key) => store.delete(key),
    setItem: (key, value) => store.set(key, String(value)),
  };
  Object.defineProperty(window, "localStorage", { configurable: true, value: storage });
}

beforeEach(() => {
  installMemoryStorage();
  delete window.__jjbInstallPrompt;
  delete window.__jjbInstallPromptBound;
  window.matchMedia = originalMatchMedia;
});

afterEach(() => {
  Object.defineProperty(window.navigator, "userAgent", {
    configurable: true,
    value: originalUserAgent,
  });
});

describe("InstallProvider", () => {
  it("captures beforeinstallprompt and prevents the browser default", async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));

    const event = new Event("beforeinstallprompt", { cancelable: true });
    const preventDefault = vi.spyOn(event, "preventDefault");
    window.dispatchEvent(event);

    await waitFor(() => expect(screen.getByTestId("canPrompt")).toHaveTextContent("true"));
    expect(preventDefault).toHaveBeenCalled();
  });

  it("marks the app installed when the user accepts the native prompt", async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));

    const event = createPromptEvent("accepted");
    window.dispatchEvent(event);
    await waitFor(() => expect(screen.getByTestId("canPrompt")).toHaveTextContent("true"));

    fireEvent.click(screen.getByRole("button", { name: "prompt" }));

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("accepted"));
    expect(screen.getByTestId("isInstalled")).toHaveTextContent("true");
    expect(screen.getByTestId("canPrompt")).toHaveTextContent("false");
    expect(event.prompt).toHaveBeenCalledTimes(1);
    expect(window.__jjbInstallPrompt).toBeUndefined();
  });

  it("records a dismissed native prompt without installing", async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));

    window.dispatchEvent(createPromptEvent("dismissed"));
    await waitFor(() => expect(screen.getByTestId("canPrompt")).toHaveTextContent("true"));

    fireEvent.click(screen.getByRole("button", { name: "prompt" }));

    await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("dismissed"));
    expect(screen.getByTestId("isInstalled")).toHaveTextContent("false");
    expect(screen.getByTestId("canPrompt")).toHaveTextContent("false");
  });

  it("reacts to appinstalled", async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));

    window.dispatchEvent(new Event("appinstalled"));

    await waitFor(() => expect(screen.getByTestId("isInstalled")).toHaveTextContent("true"));
    expect(screen.getByTestId("status")).toHaveTextContent("accepted");
  });

  it("treats a standalone session as installed", async () => {
    window.matchMedia = (query: string) => ({
      matches: query.includes("standalone"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    });

    renderProvider();

    await waitFor(() => expect(screen.getByTestId("isInstalled")).toHaveTextContent("true"));
    expect(screen.getByTestId("canPrompt")).toHaveTextContent("false");
  });

  it("reads a stored automatic-invite dismissal", async () => {
    window.localStorage.setItem("jjb.install.auto-dismissed", "1");

    renderProvider();

    await waitFor(() => expect(screen.getByTestId("isDismissed")).toHaveTextContent("true"));
  });

  it("persists the automatic-invite dismissal", async () => {
    renderProvider();
    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));

    fireEvent.click(screen.getByRole("button", { name: "dismiss" }));

    await waitFor(() => expect(screen.getByTestId("isDismissed")).toHaveTextContent("true"));
    expect(window.localStorage.getItem("jjb.install.auto-dismissed")).toBe("1");
  });

  it("detects iOS from the user agent", async () => {
    Object.defineProperty(window.navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
    });

    renderProvider();

    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));
    expect(screen.getByTestId("isIOS")).toHaveTextContent("true");
  });

  it("keeps every install affordance off in unsupported browsers", async () => {
    renderProvider();

    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));
    expect(screen.getByTestId("canPrompt")).toHaveTextContent("false");
    expect(screen.getByTestId("isInstalled")).toHaveTextContent("false");
    expect(screen.getByTestId("isIOS")).toHaveTextContent("false");
  });

  it("throws when useInstall is used outside its provider", () => {
    expect(() => render(<Probe />)).toThrow("useInstall debe usarse dentro de InstallProvider");
  });
});
