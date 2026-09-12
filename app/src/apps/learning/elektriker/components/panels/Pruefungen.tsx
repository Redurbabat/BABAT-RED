import { useEffect, useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { EL_THEMEN } from "../../data/elektrikerData";
import { elDB, fragenPool, buildPruefung, buildSchwachstellenPruefung, schwachThemen, merkeFehler, pruefungAbschliessen, type ElPruefungFrage } from "../../services/ElektrikerService";

export function Pruefungen({ onZurueck }: { onZurueck: () => void }) {
  const [db] = useDB();
  const d = elDB(db);
  const [aktiv, setAktiv] = useState<{ fragen: ElPruefungFrage[]; typ: string; sekProFrage?: number } | null>(null);

  if (aktiv) {
    return <PruefungAktiv fragen={aktiv.fragen} typ={aktiv.typ} sekProFrage={aktiv.sekProFrage} onFertig={() => setAktiv(null)} onAbbruch={() => setAktiv(null)} />;
  }

  const letzteP = (d.pruefungen || []).slice(-5).reverse();
  const pool = fragenPool().length;
  const start = (count: number, typ: string, sekProFrage?: number) => setAktiv({ fragen: buildPruefung(count), typ, sekProFrage });

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📝 Prüfungen</h2>
      <p style={{ color: "var(--muted-c)", fontSize: 13 }}>Fragenpool: {pool} Fragen aus {EL_THEMEN.length} Themen.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
        <button onClick={() => start(5, "mini")}>⚡ Mini-Quiz — 5 Fragen</button>
        <button onClick={() => start(10, "theorie")}>📚 Theorieprüfung — 10 Fragen</button>
        <button onClick={() => start(10, "blitz", 20)}>⏱️ Blitz-Prüfung — 10 Fragen · 20 s pro Frage</button>
        <button onClick={() => start(20, "gross")}>🏆 Grosse Prüfung — 20 Fragen quer durch alle Themen</button>
        <button
          onClick={() => setAktiv({ fragen: buildSchwachstellenPruefung(d, 10), typ: "schwachstellen" })}
          disabled={!(d.fehler || []).length}
        >
          🎯 Schwachstellen-Training — 10 Fragen aus deinen Fehler-Themen
        </button>
        {(d.fehler || []).length
          ? <p style={{ color: "var(--muted-c)", fontSize: 12, margin: 0 }}>
              Deine Fehler-Themen: {schwachThemen(d).slice(0, 3).map(([t, n]) => `${t} (${n}×)`).join(" · ")}
            </p>
          : <p style={{ color: "var(--muted-c)", fontSize: 12, margin: 0 }}>
              🎯 Schwachstellen-Training schaltet sich frei, sobald erste falsche Antworten protokolliert sind.
            </p>}
      </div>
      {letzteP.length > 0 && (
        <div>
          <h4>📊 Letzte Prüfungen</h4>
          {letzteP.map((p, i) => {
            const pct = Math.round((p.richtig / p.total) * 100);
            return (
              <div key={i}>
                {pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖"} {p.typ} — {p.datum}: {p.richtig}/{p.total} ({pct}%)
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PruefungAktiv({ fragen, typ, sekProFrage, onFertig, onAbbruch }: { fragen: ElPruefungFrage[]; typ: string; sekProFrage?: number; onFertig: () => void; onAbbruch: () => void }) {
  const [, update] = useDB();
  const [current, setCurrent] = useState(0);
  const [richtig, setRichtig] = useState(0);
  // -1 = Zeit abgelaufen (zählt als falsch, keine Antwort markiert)
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [fertig, setFertig] = useState(false);
  const [restSek, setRestSek] = useState(sekProFrage ?? 0);

  const f = fragen[current];

  const antworten = (idx: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(idx);
    const korrekt = idx === f.richtig;
    const neuRichtig = korrekt ? richtig + 1 : richtig;
    if (korrekt) setRichtig(neuRichtig);
    else update(merkeFehler(f.thema, f.frage)); // speist das Schwachstellen-Training
    setTimeout(() => {
      if (current + 1 >= fragen.length) {
        update(pruefungAbschliessen(typ, neuRichtig, fragen.length));
        setFertig(true);
      } else {
        setCurrent((c) => c + 1);
        setGewaehlt(null);
        setRestSek(sekProFrage ?? 0); // sofort zurücksetzen — sonst wertet der Ablauf-Effect die neue Frage als abgelaufen
      }
    }, 1200);
  };

  useEffect(() => {
    if (!sekProFrage || fertig || gewaehlt !== null) return;
    setRestSek(sekProFrage);
    const timer = setInterval(() => {
      setRestSek((s) => (s <= 1 ? 0 : s - 1)); // Updater bleibt pure (StrictMode-fest)
    }, 1000);
    return () => clearInterval(timer);
    // Neustart nur pro Frage / nach Antwort — antworten() ist stabil genug dafür.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, gewaehlt, fertig, sekProFrage]);

  // Zeit abgelaufen → AUSSERHALB des Updaters antworten (Seiteneffekte gehören nicht hinein).
  useEffect(() => {
    if (sekProFrage && restSek === 0 && !fertig && gewaehlt === null) antworten(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restSek, sekProFrage, fertig, gewaehlt]);

  if (fertig) {
    const pct = Math.round((richtig / fragen.length) * 100);
    return (
      <div style={{ textAlign: "center", padding: 30 }}>
        <div style={{ fontSize: 48 }}>{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖"}</div>
        <div style={{ fontSize: 28, fontWeight: 800 }}>{pct}%</div>
        <div>{richtig} von {fragen.length} richtig</div>
        <div style={{ marginTop: 20 }}>
          <button onClick={onFertig}>Fertig</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onAbbruch}>✕ Abbrechen</button>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ color: "var(--muted-c)" }}>{current + 1} / {fragen.length}</div>
        {sekProFrage ? (
          <div style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums", color: restSek <= 5 ? "var(--red-ink-schlecht)" : "var(--muted-c)" }}>
            ⏱️ {restSek} s
          </div>
        ) : null}
      </div>
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 8 }}>{f.ico} {f.thema}</div>
      <div style={{ fontWeight: 700, margin: "8px 0" }}>{f.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {f.antworten.map((a, i) => {
          const istRichtig = i === f.richtig;
          const istGewaehlt = i === gewaehlt;
          return (
            <button
              key={i}
              onClick={() => antworten(i)}
              disabled={gewaehlt !== null}
              style={{
                textAlign: "left",
                background: gewaehlt !== null ? (istRichtig ? "rgba(63,185,80,.18)" : istGewaehlt ? "rgba(229,83,75,.18)" : undefined) : undefined,
              }}
            >
              {String.fromCharCode(65 + i)}) {a}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && (
        <div style={{ marginTop: 10, color: gewaehlt === f.richtig ? "#16a34a" : "#dc2626" }}>
          {gewaehlt === f.richtig ? "✅ Richtig! " : gewaehlt === -1 ? "⏱️ Zeit abgelaufen. " : "❌ Falsch. "}{f.erkl}
        </div>
      )}
    </div>
  );
}
