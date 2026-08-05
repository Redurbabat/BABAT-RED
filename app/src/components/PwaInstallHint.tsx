import { useEffect, useState } from "react";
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

export function PwaInstallHint() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const visits = nextPwaVisit(localStorage.getItem(PWA_VISIT_KEY));
    localStorage.setItem(PWA_VISIT_KEY, String(visits));
    const dismissed = localStorage.getItem(PWA_DISMISSED_KEY) === "true";

    const onPrompt = (event: Event) => {
      event.preventDefault();
      const installEvent = event as InstallPromptEvent;
      setPromptEvent(installEvent);
      setVisible(mayOfferPwaInstall(visits, dismissed, isStandalone()));
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const dismiss = () => {
    localStorage.setItem(PWA_DISMISSED_KEY, "true");
    setVisible(false);
  };

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "dismissed") localStorage.setItem(PWA_DISMISSED_KEY, "true");
    setPromptEvent(null);
    setVisible(false);
  };

  if (!visible || !promptEvent) return null;
  return (
    <aside className="red-pwa-install" aria-labelledby="red-pwa-title">
      <span className="red-pwa-install-icon" aria-hidden="true">R</span>
      <div>
        <strong id="red-pwa-title">RED als App verwenden</strong>
        <span>Schneller starten und auch offline auf lokale Inhalte zugreifen.</span>
      </div>
      <button type="button" className="red-pwa-install-primary" onClick={() => void install()}>App installieren</button>
      <button type="button" className="red-pwa-install-dismiss" onClick={dismiss} aria-label="Installationshinweis schließen">×</button>
    </aside>
  );
}
