import { useEffect, useState } from "react";
import type { WissenNotiz } from "../../../../database/schema";
import { regexEscape } from "../../../../utils/text";
import { Markdown } from "./Markdown";

/* ============================================================
 * 🧩 Notiz-Extras (500er #201/#217/#221) — bewusst eigene Datei,
 * damit WissenView nicht weiter wächst (REGEL 10).
 * - LeseModus: sauber gesetzter Vollbild-Lesemodus (Editor aus)
 * - SuchenErsetzen: in EINER Notiz suchen & alle Treffer ersetzen
 * - VorlagenGalerie: Vorlagen sichtbar als Karten im Leerzustand
 * ============================================================ */

/** 500er #221: Vollbild-Lesemodus — Inhalt sauber gesetzt, Esc/✕ schließt. */
export function LeseModus({ notiz, onClose, onWikilink }: {
  notiz: WissenNotiz;
  onClose: () => void;
  onWikilink: (titel: string) => void;
}) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div
      role="dialog" aria-modal="true" aria-label={`Lesemodus: ${notiz.titel}`} data-e2e="lesemodus"
      style={{ position: "fixed", inset: 0, zIndex: 220, background: "var(--bg-c, #0b0d12)", overflowY: "auto", padding: "clamp(16px, 5vw, 48px) 16px" }}
    >
      <div style={{ maxWidth: 700, margin: "0 auto", fontSize: 15.5, lineHeight: 1.75 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>{notiz.titel}</h1>
          <button onClick={onClose} aria-label="Lesemodus schließen" style={{ fontSize: 14 }}>✕</button>
        </div>
        <Markdown text={notiz.inhalt || "*Leer.*"} onWikilink={(t) => { onClose(); onWikilink(t); }} />
      </div>
    </div>
  );
}

/** 500er #217: Suchen & Ersetzen in einer Notiz (alle Treffer, Groß/Klein egal). */
export function SuchenErsetzen({ inhalt, onErsetze, showToast }: {
  inhalt: string;
  onErsetze: (neu: string) => void;
  showToast: (m: string) => void;
}) {
  const [suchen, setSuchen] = useState("");
  const [ersetzen, setErsetzen] = useState("");
  const treffer = suchen ? (inhalt.match(new RegExp(regexEscape(suchen), "gi")) ?? []).length : 0;

  const los = () => {
    if (!suchen || !treffer) return;
    onErsetze(inhalt.replace(new RegExp(regexEscape(suchen), "gi"), ersetzen));
    showToast(`🔁 ${treffer} Treffer ersetzt.`);
    setSuchen("");
  };

  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }} data-e2e="suchen-ersetzen">
      <input value={suchen} onChange={(e) => setSuchen(e.target.value)} placeholder="Suchen…"
        aria-label="In der Notiz suchen" style={{ fontSize: 12, padding: "3px 8px", width: 130 }} />
      <input value={ersetzen} onChange={(e) => setErsetzen(e.target.value)} placeholder="Ersetzen durch…"
        aria-label="Ersetzen durch" style={{ fontSize: 12, padding: "3px 8px", width: 130 }} />
      <button onClick={los} disabled={!treffer} style={{ fontSize: 12 }}>
        🔁 Ersetzen{suchen ? ` (${treffer})` : ""}
      </button>
    </div>
  );
}

/** 500er #201: Vorlagen-Galerie — bisher versteckt hinter dem Sidebar-Filter. */
export function VorlagenGalerie({ vorlagen, onWaehle }: {
  vorlagen: WissenNotiz[];
  onWaehle: (vorlage: WissenNotiz) => void;
}) {
  if (!vorlagen.length) return null;
  return (
    <div style={{ marginTop: 16 }} data-e2e="vorlagen-galerie">
      <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>📐 Aus Vorlage starten</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
        {vorlagen.slice(0, 8).map((v) => (
          <button key={v.id} onClick={() => onWaehle(v)} style={{ fontSize: 12 }}
            title={v.inhalt.split("\n").slice(0, 3).join(" · ").slice(0, 120)}>
            {v.titel.replace(/^Vorlage:\s*/i, "")}
          </button>
        ))}
      </div>
    </div>
  );
}
