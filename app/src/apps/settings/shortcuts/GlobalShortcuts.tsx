import { useEffect, useRef } from "react";
import type { TabId } from "../../../app/redOsSpaces";

/* ============================================================
 * ⌨️ RED Shortcuts — globale Tastatur-Navigation.
 * Ergänzt die zentrale Shell um historische, nicht kollidierende Ziele.
 * Die eine sichtbare Hilfe lebt in RedShortcutsOverlay der Shell.
 * ============================================================ */

const ZUSATZZIELE: { taste: string; tab: TabId }[] = [
  { taste: "o", tab: "fokus" },
  { taste: "r", tab: "recall" },
  { taste: "w", tab: "wohl" },
  { taste: "x", tab: "wrapped" },
  { taste: "e", tab: "einstellungen" },
];

export function GlobalShortcuts({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const gAktiv = useRef(false);
  const navRef = useRef(onNavigate);
  navRef.current = onNavigate;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el.isContentEditable || el.tagName === "SELECT")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") { gAktiv.current = false; return; }

      if (gAktiv.current) {
        gAktiv.current = false;
        if (timer) clearTimeout(timer);
        const treffer = ZUSATZZIELE.find((m) => m.taste === e.key.toLowerCase());
        if (treffer) { e.preventDefault(); navRef.current(treffer.tab); }
        return;
      }
      if (e.key.toLowerCase() === "g") {
        gAktiv.current = true;
        timer = setTimeout(() => { gAktiv.current = false; }, 1000);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); if (timer) clearTimeout(timer); };
  }, []);
  return null;
}
