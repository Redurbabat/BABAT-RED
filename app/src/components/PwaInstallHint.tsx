import { useEffect, useRef, useState } from "react";
import {
  mayOfferPwaInstall,
  nextPwaVisit,
  PWA_DISMISSED_KEY,
  PWA_VISIT_KEY,
} from "../settings/pwaInstall";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function rememberDismissal() {
  try { localStorage.setItem(PWA_DISMISSED_KEY, "true"); } catch {
    // Browser storage restrictions must not prevent navigation.
  }
}

export function PwaInstallHint() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const installing = useRef(false);
  const dismissedHere = useRef(false);
  const installedHere = useRef(false);
  const visitsRef = useRef<number | null>(null);

  useEffect(() => {
    let visits = visitsRef.current ?? 0;
    let dismissed = false;
    try {
      // React StrictMode may replay the effect: count this mount only once.
      if (visitsRef.current === null) {
        visits = nextPwaVisit(localStorage.getItem(PWA_VISIT_KEY));
        localStorage.setItem(PWA_VISIT_KEY, String(visits));
        visitsRef.current = visits;
      }
      dismissed = localStorage.getItem(PWA_DISMISSED_KEY) === "true";
    } catch {
      // Without durable preferences, leave installation to the browser menu.
      visits = 0;
    }

    const onPrompt = (event: Event) => {
      if (installing.current || dismissedHere.current || installedHere.current ||
          !mayOfferPwaInstall(visits, dismissed, isStandalone())) return;
      const installEvent = event as InstallPromptEvent;
      if (typeof installEvent.prompt !== "function") return;
      event.preventDefault();
      setPromptEvent(installEvent);
      setVisible(true);
    };
    const onInstalled = () => {
      installedHere.current = true;
      setPromptEvent(null);
      setVisible(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    if (installing.current) return;
    dismissedHere.current = true;
    rememberDismissal();
    setPromptEvent(null);
    setVisible(false);
  };

  const install = async () => {
    if (!promptEvent || installing.current || installedHere.current) return;
    installing.current = true;
    setBusy(true);
    // A browser install prompt is single-use, even when rejected.
    const event = promptEvent;
    try {
      await event.prompt();
      const choice = await event.userChoice;
      if (choice.outcome === "dismissed") {
        dismissedHere.current = true;
        rememberDismissal();
      }
    } catch {
      // No claim of installation; the browser menu remains available.
    } finally {
      installing.current = false;
      setBusy(false);
      setPromptEvent(null);
      setVisible(false);
    }
  };

  if (!visible || !promptEvent) return null;
  return (
    <aside className="red-pwa-install" aria-labelledby="red-pwa-title" aria-busy={busy}>
      <span className="red-pwa-install-icon" aria-hidden="true">R</span>
      <div>
        <strong id="red-pwa-title">BABAT RED als App</strong>
        <span>Im eigenen Fenster starten und lokal gespeicherte Inhalte nutzen.</span>
      </div>
      <button type="button" className="red-pwa-install-primary" disabled={busy} onClick={() => void install()}>{busy ? "Warte auf Browser …" : "App installieren"}</button>
      <button type="button" className="red-pwa-install-dismiss" disabled={busy} onClick={dismiss} aria-label="Installationshinweis schliessen">×</button>
    </aside>
  );
}
