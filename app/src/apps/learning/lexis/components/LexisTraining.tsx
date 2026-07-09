import { useEffect, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import type { SrsBewertung } from "../../lernen/services/LernenService";
import { heutePlan, leseLernConfig, wortAntwort } from "../services/LexisService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";
import { iso } from "../../../../utils/date";

/* 🎯 SM-2-Training: erst fällige Wiederholungen, dann neue Wörter bis zum
 * Tagesziel. Richtung wechselt deterministisch (Kurmancî→Deutsch und
 * zurück), bewertet wird wie bei den Lernkarten (Nochmal/Schwer/Gut/Einfach). */

const BEWERTUNGEN: { b: SrsBewertung; label: string; farbe: string }[] = [
  { b: 0, label: "Nochmal", farbe: "#f87171" },
  { b: 1, label: "Schwer", farbe: "#fbbf24" },
  { b: 2, label: "Gut", farbe: "#4ade80" },
  { b: 3, label: "Einfach", farbe: "#34d399" },
];

export function LexisTraining({ startWortId, onFertig }: {
  /** Optional: mit einem bestimmten Wort starten (aus der Wortseite). */
  startWortId?: string | null;
  onFertig: () => void;
}) {
  const [db, update] = useDB();
  // Session-Plan EINMAL beim Start einfrieren (IDs) — der Store mutiert in
  // place, sonst würde die Warteschlange während der Session springen.
  const [reihe] = useState<string[]>(() => {
    const { neu, wdh } = heutePlan(db);
    const ids = [...wdh, ...neu].map((w) => w.id);
    if (startWortId) {
      const rest = ids.filter((id) => id !== startWortId);
      return [startWortId, ...rest];
    }
    return ids;
  });
  const [idx, setIdx] = useState(0);
  const [offen, setOffen] = useState(false);
  const [richtig, setRichtig] = useState(0);
  const [start] = useState(() => Date.now()); // LX-079: Sitzungs-Timer
  const dauerMin = () => Math.max(1, Math.round((Date.now() - start) / 60_000));

  const l = db.redOs?.lexis;
  const woerter: LexisWort[] = l?.sprachen[l.aktiv]?.woerter ?? [];
  const aktuelles = woerter.find((w) => w.id === reihe[idx]);

  if (!reihe.length) {
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
        <p style={{ margin: 0 }}>🎉 Nichts fällig — importiere das Starter-Lexikon oder komm morgen wieder.</p>
      </div>
    );
  }

  if (idx >= reihe.length || !aktuelles) {
    // LX-023: ehrliche Tages-Zusammenfassung nach der letzten Karte
    const morgen = iso(new Date(Date.now() + 86_400_000));
    const morgenFaellig = woerter.filter((w) => w.srsFaellig && w.srsFaellig <= morgen && !reihe.includes(w.id)).length;
    const quote = reihe.length ? Math.round((richtig / reihe.length) * 100) : 0;
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="abschluss">
        <h3 style={{ margin: 0 }}>✅ Session fertig!</h3>
        <p style={{ margin: "8px 0 0" }}>
          {reihe.length} Wörter geübt · {richtig} gleich gewusst ({quote} %) · ⏱ {dauerMin()} min · +XP gesammelt.
        </p>
        <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.7 }}>
          {morgenFaellig > 0 ? `⏳ Morgen warten ${morgenFaellig} Wiederholungen.` : "🌤 Für morgen ist nichts vorgemerkt."}
        </p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück zur Übersicht</button>
      </div>
    );
  }

  // Richtung: 🎛 Lern-Konfiguration entscheidet (gemischt = alternierend)
  const richtungCfg = leseLernConfig(db).richtung;
  const vorwaerts = richtungCfg === "ku-de" ? true : richtungCfg === "de-ku" ? false : idx % 2 === 0;
  const front = vorwaerts ? aktuelles.wort : aktuelles.uebers;
  const back = vorwaerts ? aktuelles.uebers : aktuelles.wort;

  const antworten = (b: SrsBewertung) => {
    update(wortAntwort(aktuelles.id, b));
    if (b >= 2) setRichtig((r) => r + 1);
    setOffen(false);
    setIdx((i) => i + 1);
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {/* LX-019: Tastatur — Space/Enter deckt auf, 1–4 bewertet (bewusst ohne
       * Dep-Array: Handler sieht so immer den frischen Karten-Zustand). */}
      <TastaturKuerzel offen={offen} aufdecken={() => setOffen((v) => !v)} antworten={antworten} />
      <div style={{ fontSize: 12, opacity: 0.65 }}>
        Karte {idx + 1} / {reihe.length} · {vorwaerts ? "Kurmancî → Deutsch" : "Deutsch → Kurmancî"}
        <span style={{ opacity: 0.7 }}> · ⌨️ Space = aufdecken · 1–4 = bewerten</span>
      </div>
      <button className="wow-card"
        onClick={() => setOffen((v) => !v)}
        style={{ padding: 28, textAlign: "center", cursor: "pointer", minHeight: 150 }}>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{aktuelles.emoji ? aktuelles.emoji + " " : ""}{front}</div>
        {offen ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 20, color: "var(--wow-accent, #f59e0b)" }}>{back}</div>
            {aktuelles.bsp && (
              <div style={{ fontSize: 13, opacity: 0.7, marginTop: 8, fontStyle: "italic" }}>
                „{aktuelles.bsp}“ — {aktuelles.bspUebers}
              </div>
            )}
            {aktuelles.aussprache && (
              <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>🗣 {aktuelles.aussprache}</div>
            )}
          </div>
        ) : (
          <div style={{ fontSize: 12, opacity: 0.5, marginTop: 10 }}>Tippen zum Aufdecken</div>
        )}
      </button>
      {offen && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {BEWERTUNGEN.map((x) => (
            <button key={x.b} onClick={() => antworten(x.b)}
              style={{ padding: "10px 0", fontWeight: 600, borderColor: x.farbe, color: x.farbe }}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center" }}>
        <SpeakButton text={aktuelles.wort + (offen && aktuelles.bsp ? ". " + aktuelles.bsp : "")} label="Anhören" className="wow-chip" />
        <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6 }}>
          Session beenden
        </button>
      </div>
    </div>
  );
}

/** LX-019: globale Tastatur-Kürzel — nur solange das Training gemountet ist,
 * Eingabefelder bleiben unberührt. */
function TastaturKuerzel({ offen, aufdecken, antworten }: {
  offen: boolean;
  aufdecken: () => void;
  antworten: (b: SrsBewertung) => void;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); aufdecken(); return; }
      if (offen && ["1", "2", "3", "4"].includes(e.key)) antworten((Number(e.key) - 1) as SrsBewertung);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return null;
}
