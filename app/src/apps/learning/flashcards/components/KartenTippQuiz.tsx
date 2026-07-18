import { useMemo, useState } from "react";
import type { Flashcard } from "../../../../database/schema";
import {
  bewerteTipp,
  fasseTippSession,
  waehleTippKarten,
  type TippErgebnis,
  type TippKarte,
} from "../services/TippQuiz";
import { KartenText } from "./KartenText";

/* ============================================================
 * ⌨️ Tipp-Antwort-Quiz (additiv, view-intern):
 * Antwort TIPPEN statt nur aufdecken — tolerante Bewertung über
 * TippQuiz (utils/text: editDistance/normAntwort). Reine Selbst-
 * kontrolle: kein neuer Speicher, keine SR-Mutation. Karten werden
 * einmal je Session gemischt; nur tippbare (kurze/Cloze-)Lösungen.
 * Gold-Graphit-Palette, deutsch, Leerzustand, aria-Labels.
 * ============================================================ */

const GOLD = "#c9a76a";
const STAHL = "#8fa5ae";
const ZIEGEL = "#b5675f";
const GRUEN = "#3fb950";
const CHAMPAGNER = "#e2c892";

const MAX_SESSION = 20;

/* Deterministisches Mischen je Runde (xorshift-Seed): Runde 0/1/2 … liefern
 * je eine eigene, reproduzierbare Reihenfolge — ohne globalen Math.random. */
function seedMische<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = (seed * 2654435761) >>> 0 || 1;
  const rand = () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function KartenTippQuiz({ karten }: { karten: Flashcard[] }) {
  const [runde, setRunde] = useState(0);
  // Session-Auswahl (tippbare Karten) je Kartensatz UND je Runde neu mischen.
  // Abhängig von `karten` (Filter/Fach ändert sich in der Elternansicht) und
  // `runde` (▶ Neue Runde → frische Reihenfolge).
  const session = useMemo<TippKarte[]>(
    () => seedMische(waehleTippKarten(karten), runde).slice(0, MAX_SESSION),
    [karten, runde],
  );

  const [idx, setIdx] = useState(0);
  const [eingabe, setEingabe] = useState("");
  const [ergebnis, setErgebnis] = useState<TippErgebnis | null>(null);
  const [verlauf, setVerlauf] = useState<{ korrekt: boolean }[]>([]);

  const aktuell = session[idx];
  const fertig = idx >= session.length;

  function pruefen() {
    if (!aktuell || ergebnis || !eingabe.trim()) return;
    const e = bewerteTipp(eingabe, aktuell.loesung);
    setErgebnis(e);
    setVerlauf((v) => [...v, { korrekt: e.korrekt }]);
  }

  function weiter() {
    setErgebnis(null);
    setEingabe("");
    setIdx((i) => i + 1);
  }

  function neuStarten() {
    setRunde((r) => r + 1);
    setIdx(0);
    setEingabe("");
    setErgebnis(null);
    setVerlauf([]);
  }

  const rahmen = { border: "1px solid var(--wow-stroke, #e5e4e7)", borderRadius: 16, padding: 16 } as const;

  if (session.length === 0) {
    return (
      <div style={{ ...rahmen, textAlign: "center", color: "var(--muted-c)" }} data-e2e="tippquiz-leer">
        ⌨️ Für den Tipp-Modus braucht es Karten mit kurzer Antwort oder einer{" "}
        <code>{"{{Cloze}}"}</code>-Lücke. Lege solche Karten an oder wechsle den Fach-/Tag-Filter.
      </div>
    );
  }

  if (fertig) {
    const s = fasseTippSession(verlauf);
    return (
      <div style={{ ...rahmen, textAlign: "center", display: "flex", flexDirection: "column", gap: 12 }} data-e2e="tippquiz-fertig">
        <div style={{ fontSize: 34 }}>{s.quote >= 80 ? "🏆" : s.quote >= 50 ? "👍" : "💪"}</div>
        <h3 style={{ margin: 0 }}>Session fertig</h3>
        <p style={{ margin: 0 }}>
          <strong style={{ color: GOLD }}>{s.richtig}</strong> von {s.gesamt} richtig getippt
          {" · "}<strong style={{ color: s.quote >= 50 ? GRUEN : ZIEGEL }}>{s.quote}%</strong>
        </p>
        <button onClick={neuStarten} style={{ justifySelf: "center", alignSelf: "center", borderColor: GOLD }}>
          🔁 Neue Runde
        </button>
      </div>
    );
  }

  return (
    <div style={{ ...rahmen, display: "flex", flexDirection: "column", gap: 12 }} data-e2e="tippquiz">
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "var(--muted-c)" }}>
        <span>⌨️ Antwort tippen</span>
        <span style={{ marginLeft: "auto" }} role="status" aria-live="polite">
          Karte {idx + 1} / {session.length}
        </span>
      </div>

      {/* Fortschrittsbalken (rein abgeleitet aus dem Verlauf) */}
      <div
        style={{ height: 6, borderRadius: 999, background: "var(--panel-2)", overflow: "hidden" }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={session.length}
        aria-valuenow={idx}
        aria-label="Fortschritt der Tipp-Session"
      >
        <div style={{ height: "100%", width: `${(idx / session.length) * 100}%`, background: GOLD }} />
      </div>

      {/* Frage — Cloze wird verdeckt gezeigt, sonst die Vorderseite */}
      <div style={{ minHeight: 90, borderRadius: 14, padding: 18, background: "var(--panel-2)", textAlign: "center", fontSize: 17, fontWeight: 700 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.06em", opacity: 0.6, marginBottom: 8 }}>
          {aktuell.cloze ? "LÜCKE FÜLLEN" : "FRAGE"}
        </div>
        {aktuell.karte.emoji && <div style={{ fontSize: 30, marginBottom: 6 }}>{aktuell.karte.emoji}</div>}
        <KartenText text={aktuell.frage} clozeVerdeckt />
      </div>

      <input
        value={eingabe}
        onChange={(e) => setEingabe(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); if (ergebnis) weiter(); else pruefen(); }
        }}
        placeholder="Deine Antwort …"
        aria-label="Deine getippte Antwort"
        data-e2e="tippquiz-eingabe"
        disabled={!!ergebnis}
        autoFocus
        style={{ width: "100%", textAlign: "center", fontSize: 16 }}
      />

      {ergebnis ? (
        <div
          data-e2e="tippquiz-feedback"
          role="status"
          aria-live="polite"
          style={{
            borderRadius: 12,
            padding: 12,
            textAlign: "center",
            border: `1px solid ${ergebnis.korrekt ? GRUEN : ergebnis.fastRichtig ? GOLD : ZIEGEL}`,
            background: "var(--panel-2)",
          }}
        >
          <div style={{ fontWeight: 700, color: ergebnis.korrekt ? GRUEN : ergebnis.fastRichtig ? CHAMPAGNER : ZIEGEL }}>
            {ergebnis.korrekt
              ? "✅ Richtig"
              : ergebnis.fastRichtig
                ? "🟡 Fast! Nur ein kleiner Tippfehler"
                : "✕ Nicht ganz"}
          </div>
          {!ergebnis.korrekt && (
            <div style={{ marginTop: 6, fontSize: 14 }}>
              Lösung: <strong style={{ color: STAHL }}>{aktuell.loesung}</strong>
            </div>
          )}
        </div>
      ) : null}

      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        {ergebnis ? (
          <button onClick={weiter} data-e2e="tippquiz-weiter" style={{ borderColor: GOLD }}>
            {idx + 1 >= session.length ? "Ergebnis ▶" : "Weiter ▶"}
          </button>
        ) : (
          <button onClick={pruefen} data-e2e="tippquiz-pruefen" disabled={!eingabe.trim()} style={{ borderColor: GOLD }}>
            Prüfen
          </button>
        )}
      </div>
    </div>
  );
}
