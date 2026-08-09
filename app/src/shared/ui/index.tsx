import type React from "react";
import { useEffect } from "react";
import { RedButton, RedIconButton, RedPanel, RedBadge, RedSearchInput, RedTabs } from "../../components/red-os/RedOsUi";
import { CountUp } from "../../components/CountUp";
import { useFocusTrap } from "../../hooks/useFocusTrap";
export { BottomSheet } from "./BottomSheet";

/* ============================================================
 * 🎨 shared/ui — die EINE Quelle für wiederverwendbare UI-Primitive.
 * Bestehende Primitive aus components/red-os/RedOsUi.tsx werden hier unter
 * neutralen Namen re-exportiert; ergänzt um Card/Modal/EmptyState/StatCard.
 * Ziel: alle Bereiche greifen auf denselben Baukasten zu (einheitlicher Look).
 * Neue Views importieren aus "shared/ui", nicht aus Ad-hoc-Styles.
 * ============================================================ */

// Re-Exports (neutraler Name → bestehende Implementierung)
export {
  RedButton as Button,
  RedIconButton as IconButton,
  RedPanel as Panel,
  RedBadge as Badge,
  RedSearchInput as SearchInput,
  RedTabs as Tabs,
} from "../../components/red-os/RedOsUi";

/** Karte im RED-Look (wow-card). Standard-Container für Panels/Inhalte. */
export function Card({ children, className = "", style, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`wow-card ${className}`} style={{ padding: 16, ...style }} {...props}>
      {children}
    </div>
  );
}

/** Leerzustand: Icon + Titel + Text + optionale Aktion. */
export function EmptyState({ icon = "✨", titel, text, aktion }: {
  icon?: string;
  titel: string;
  text?: string;
  aktion?: { label: string; onClick: () => void };
}) {
  return (
    <div className="wow-card red-empty-state" role="status" style={{ padding: 28, textAlign: "center" }}>
      {/* 500er #486: einheitliche CSS-Illustration (kein Asset) — Icon im Orbit-Ring */}
      <div aria-hidden="true" style={{
        width: 84, height: 84, margin: "0 auto", borderRadius: "50%",
        display: "grid", placeItems: "center", fontSize: 36,
        background: "radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--wow-accent, #7dd3fc) 22%, transparent), transparent 72%)",
        border: "1.5px dashed color-mix(in srgb, var(--wow-accent, #7dd3fc) 45%, transparent)",
      }}>{icon}</div>
      <h2 style={{ marginTop: 12, fontSize: 18 }}>{titel}</h2>
      {text && <p style={{ opacity: 0.7, fontSize: 14, maxWidth: 420, margin: "6px auto 0" }}>{text}</p>}
      {aktion && (
        <button className="wow-btn" style={{ fontWeight: 600, marginTop: 12 }} onClick={aktion.onClick}>
          {aktion.label}
        </button>
      )}
    </div>
  );
}

/** Kennzahl-Kachel: Wert groß, Label klein, optionaler Hinweis. */
export function StatCard({ label, wert, hinweis, akzent = "var(--wow-accent, #7dd3fc)" }: {
  label: string;
  wert: React.ReactNode;
  hinweis?: string;
  akzent?: string;
}) {
  return (
    <div className="wow-card count-up" style={{ padding: 14, textAlign: "center" }}>
      {/* 500er #492: reine Zahlen zählen dezent hoch (reduced-motion-safe) */}
      <div style={{ fontSize: 26, fontWeight: 800, color: akzent, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>
        {typeof wert === "number" ? <CountUp value={wert} /> : wert}
      </div>
      <div style={{ fontSize: 12, opacity: 0.8, fontWeight: 600, marginTop: 4 }}>{label}</div>
      {hinweis && <div style={{ fontSize: 11, opacity: 0.55, marginTop: 2 }}>{hinweis}</div>}
    </div>
  );
}

/** Sichtbarer Formularfehler; wird von Screenreadern sofort angekündigt. */
export function ErrorMessage({ id, children }: { id?: string; children: React.ReactNode }) {
  return <p id={id} className="red-form-error" role="alert">{children}</p>;
}

/** Einheitliche Statusmeldung für Speichern, Laden und abgeschlossene Aktionen. */
export function StatusMessage({ children, busy = false }: { children: React.ReactNode; busy?: boolean }) {
  return <p className="red-status-message" role="status" aria-live="polite" aria-busy={busy}>{children}</p>;
}

/** Technischer Begriff mit kurzer, zugänglicher Erklärung. */
export function HelpTerm({ term, explanation }: { term: string; explanation: string }) {
  return <abbr className="red-help-term" title={explanation}>{term}</abbr>;
}

/** Modal-Overlay mit Panel + Schließen. Rendert nichts, wenn `offen` false ist. */
export function Modal({ offen, titel, onClose, children }: {
  offen: boolean;
  titel?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  // ♿ Fokus-Falle + Esc-zum-Schließen (Dialog-Pflicht). Hooks laufen
  // unbedingt vor dem frühen return; useFocusTrap ist inaktiv, wenn !offen.
  const trapRef = useFocusTrap<HTMLDivElement>(offen);
  useEffect(() => {
    if (!offen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [offen, onClose]);
  if (!offen) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={titel} onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(4,4,10,0.6)", display: "grid", placeItems: "center", zIndex: 1000, padding: 16 }}>
      <div ref={trapRef} className="wow-card" onClick={(e) => e.stopPropagation()}
        style={{ padding: 20, maxWidth: 560, width: "100%", maxHeight: "85vh", overflow: "auto" }}>
        {titel && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>{titel}</h2>
            <button className="wow-chip" style={{ marginLeft: "auto", fontSize: 12 }} onClick={onClose}>schließen</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// Sammel-Zugriff, falls jemand `import * as UI` möchte.
export const UI = { Button: RedButton, IconButton: RedIconButton, Panel: RedPanel, Badge: RedBadge, SearchInput: RedSearchInput, Tabs: RedTabs, Card, EmptyState, StatCard, ErrorMessage, StatusMessage, HelpTerm, Modal };
