import type { CSSProperties, ReactNode } from "react";
import "./RedPage.css";

/* ============================================================
 * 📐 RED Page — die gemeinsamen Seiten-Grundtypen
 *
 * Über 200 Module sollen keine 200 Designsprachen sprechen. Es gibt
 * fünf Grundtypen; jedes Modul wählt einen davon und bekommt damit
 * Breite, Abstände, Kopfzeile und Abschnittslogik geschenkt.
 *
 *   overview   Einstieg eines Bereichs: Status, Kennzahlen, Einstiege
 *   workspace  tägliche Arbeitsfläche: breit, dicht, mehrspaltig
 *   detail     ein einzelnes Objekt oder Formular, ruhige Lesebreite
 *   data       Tabellen und Listen über die volle Breite
 *   immersive  Karte, Graph, 3D — randlos, ohne Container-Rahmen
 *
 * Die Bausteine setzen ausschliesslich Tokens; Farben und Akzent
 * kommen aus der aktiven Bereichs-Welt.
 * ============================================================ */

export type RedPageVariant = "overview" | "workspace" | "detail" | "data" | "immersive";

interface RedPageProps {
  variant: RedPageVariant;
  /** Opt-in Redion surface – existing pages remain unchanged by default. */
  appearance?: "standard" | "premium";
  /** Kleine Einordnung über dem Titel, z. B. der Bereichsname. */
  kicker?: string;
  title: string;
  /** Ein Satz, der die Aufgabe der Seite erklärt. */
  lead?: string;
  /** Primäre Aktionen rechts in der Kopfzeile. */
  actions?: ReactNode;
  children: ReactNode;
}

export function RedPage({ variant, appearance = "standard", kicker, title, lead, actions, children }: RedPageProps) {
  return (
    <div className="red-page" data-variant={variant} data-appearance={appearance}>
      <header className="red-page-head">
        <div>
          {kicker && <p className="red-page-kicker">{kicker}</p>}
          <h1>{title}</h1>
          {lead && <p className="red-page-lead">{lead}</p>}
        </div>
        {actions && <div className="red-page-actions">{actions}</div>}
      </header>
      {children}
    </div>
  );
}

interface RedPageSectionProps {
  title: string;
  /** Eine Aktion rechts neben der Überschrift, z. B. „Alle anzeigen". */
  action?: ReactNode;
  children: ReactNode;
}

/** Ein Abschnitt: Überschrift, Linie, Inhalt. Kein Rahmen, keine Karte. */
export function RedPageSection({ title, action, children }: RedPageSectionProps) {
  const id = `red-section-${title.toLowerCase().replace(/[^a-z0-9]+/gu, "-")}`;
  return (
    <section className="red-page-section" aria-labelledby={id}>
      <header>
        <h2 id={id}>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

interface RedPageGridProps {
  /** Mindestbreite einer Spalte; darunter wird umgebrochen. */
  min?: string;
  children: ReactNode;
}

/** Raster für gleichartige Objekte (Karten, Kacheln, Kennzahlen). */
export function RedPageGrid({ min = "260px", children }: RedPageGridProps) {
  return (
    <div className="red-page-grid" style={{ "--red-grid-min": min } as CSSProperties}>
      {children}
    </div>
  );
}

interface RedPagePanelProps {
  title?: string;
  /** Klickbare Panels bekommen automatisch Button-Semantik. */
  onClick?: () => void;
  children: ReactNode;
}

/** Eine Fläche für genau EIN Objekt. Panels werden nie geschachtelt. */
export function RedPagePanel({ title, onClick, children }: RedPagePanelProps) {
  if (onClick) {
    return (
      <button type="button" className="red-page-panel" onClick={onClick}>
        {title && <p className="red-page-panel-title">{title}</p>}
        {children}
      </button>
    );
  }
  return (
    <div className="red-page-panel">
      {title && <p className="red-page-panel-title">{title}</p>}
      {children}
    </div>
  );
}

interface RedPageMetricProps {
  label: string;
  value: string;
  /** Zusatz unter dem Wert — Vergleich, Ziel oder Zeitraum. */
  hint?: string;
  onClick?: () => void;
}

/** Eine Kennzahl: Wert gross, Bezeichnung klein, Ziffern tabellarisch. */
export function RedPageMetric({ label, value, hint, onClick }: RedPageMetricProps) {
  const inhalt = (
    <>
      <strong>{value}</strong>
      <span>{label}</span>
      {hint && <small>{hint}</small>}
    </>
  );
  return onClick
    ? <button type="button" className="red-page-metric" onClick={onClick}>{inhalt}</button>
    : <div className="red-page-metric">{inhalt}</div>;
}
