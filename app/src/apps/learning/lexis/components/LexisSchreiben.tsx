import { useEffect, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import { editDistance, normAntwort, regexEscape } from "../../../../utils/text";
import { leseLexis, lexisBonusXp, wortAntwort } from "../services/LexisService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";

/* ✍️ Schreiben & Sätze (LX-020/021/030/032):
 * SchreibDiktat — Übersetzung sehen (+ anhören), Zielwort TIPPEN;
 * Tippfehler-Toleranz: Editierdistanz ≤ 1 zählt als „fast richtig".
 * SatzTraining — Lückensätze aus den eigenen Beispielsätzen.
 * HawarLeiste — Sonderzeichen-Tasten für Mobile (auch im ➕-Tab nutzbar). */

export const HAWAR_ZEICHEN = ["ê", "î", "û", "ş", "ç"];

export function HawarLeiste({ onZeichen }: { onZeichen: (z: string) => void }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="hawar-leiste">
      {HAWAR_ZEICHEN.map((z) => (
        <button key={z} type="button" onClick={() => onZeichen(z)} aria-label={`Zeichen ${z} einfügen`}
          style={{ minWidth: 40, padding: "8px 0", fontSize: 16, fontWeight: 600 }}>
          {z}
        </button>
      ))}
    </div>
  );
}

function mische<T>(liste: T[]): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- ✍️ Schreib-Diktat (LX-032 + LX-021) ---------- */

export function SchreibDiktat({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter: LexisWort[] = l.sprachen[l.aktiv]?.woerter ?? [];
  const [reihe] = useState(() => mische(woerter).slice(0, 10).map((w) => w.id));
  const [idx, setIdx] = useState(0);
  const [eingabe, setEingabe] = useState("");
  const [ergebnis, setErgebnis] = useState<"richtig" | "fast" | "falsch" | null>(null);
  const [nurGross, setNurGross] = useState(false); // 500er #81: nur Groß/Klein abweichend
  const [punkte, setPunkte] = useState(0);

  const aktuelles = woerter.find((w) => w.id === reihe[idx]);
  if (reihe.length === 0) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Noch keine Wörter — importiere das Starter-Lexikon oder leg eigene an.</p>;
  }
  if (idx >= reihe.length || !aktuelles) {
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="diktat-fertig">
        <h3 style={{ margin: 0 }}>✍️ Diktat fertig!</h3>
        <p style={{ margin: "8px 0 0" }}>{punkte} von {reihe.length} richtig geschrieben.</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const pruefe = () => {
    if (ergebnis) return;
    const dist = editDistance(normAntwort(eingabe), normAntwort(aktuelles.wort));
    const r = dist === 0 ? "richtig" : dist === 1 ? "fast" : "falsch";
    // 500er #81: Groß/Kleinschreibung nur als Hinweis werten — richtig, aber Merker
    setNurGross(dist === 0 && eingabe.trim() !== aktuelles.wort);
    setErgebnis(r);
    // LX-021: exakt = Gut · 1 Tippfehler = Schwer (zählt, aber kürzeres Intervall) · falsch = Nochmal
    update(wortAntwort(aktuelles.id, r === "richtig" ? 2 : r === "fast" ? 1 : 0));
    if (r !== "falsch") setPunkte((p) => p + (r === "richtig" ? 1 : 0));
  };
  const weiter = () => { setErgebnis(null); setEingabe(""); setNurGross(false); setIdx((i) => i + 1); };

  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="diktat">
      <div style={{ fontSize: 12, opacity: 0.65 }}>Wort {idx + 1} / {reihe.length} · Schreib das Wort auf {l.aktiv === "de" ? "Deutsch" : "Kurmancî"}</div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>{aktuelles.uebers}</div>
        <div style={{ marginTop: 8 }}>
          <SpeakButton text={aktuelles.wort} label="Vorsprechen" className="wow-chip" />
        </div>
      </div>
      <input value={eingabe} onChange={(e) => setEingabe(e.target.value)} data-e2e="diktat-eingabe"
        onKeyDown={(e) => { if (e.key === "Enter") (ergebnis ? weiter() : pruefe()); }}
        placeholder="Hier tippen …" aria-label="Antwort eingeben" autoComplete="off"
        style={{ padding: "12px 14px", borderRadius: 12, fontSize: 16 }} />
      <HawarLeiste onZeichen={(z) => setEingabe((v) => v + z)} />
      {!ergebnis ? (
        <button onClick={pruefe} data-e2e="diktat-pruefen" style={{ fontWeight: 600 }} disabled={!eingabe.trim()}>Prüfen</button>
      ) : (
        <div className="wow-card" style={{ padding: 12, textAlign: "center" }} data-e2e="diktat-ergebnis">
          {ergebnis === "richtig" && <div style={{ color: "#34d399", fontWeight: 600 }}>✅ Richtig!{nurGross && <span style={{ color: "#fbbf24", fontWeight: 400, display: "block", fontSize: 12.5 }} data-e2e="gross-hinweis">💡 Achte auf Groß-/Kleinschreibung: „{aktuelles.wort}"</span>}</div>}
          {ergebnis === "fast" && <div style={{ color: "#fbbf24", fontWeight: 600 }}>🟡 Fast — richtig ist: {aktuelles.wort}</div>}
          {ergebnis === "falsch" && <div style={{ color: "#f87171", fontWeight: 600 }}>❌ Richtig wäre: {aktuelles.wort}</div>}
          <button onClick={weiter} data-e2e="diktat-weiter" style={{ marginTop: 8, fontWeight: 600 }}>Weiter →</button>
        </div>
      )}
    </div>
  );
}

/* ---------- 📝 Satz-Training (LX-030): Lückensätze aus Beispielsätzen ---------- */

type SatzFrage = { wort: LexisWort; satz: string; optionen: string[] };

function baueSatzFragen(woerter: LexisWort[], anzahl = 8): SatzFrage[] {
  const mitSatz = woerter.filter((w) => w.bsp && w.bsp.toLowerCase().includes(w.wort.toLowerCase()));
  if (mitSatz.length === 0 || woerter.length < 4) return [];
  return mische(mitSatz).slice(0, anzahl).map((w) => {
    const luecke = w.bsp!.replace(new RegExp(regexEscape(w.wort), "i"), "____");
    const falsch = mische(woerter.filter((x) => x.id !== w.id)).slice(0, 3).map((x) => x.wort);
    return { wort: w, satz: luecke, optionen: mische([w.wort, ...falsch]) };
  });
}

export function SatzTraining({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter: LexisWort[] = l.sprachen[l.aktiv]?.woerter ?? [];
  const [fragen] = useState(() => baueSatzFragen(woerter));
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [belohnt, setBelohnt] = useState(false);

  if (fragen.length === 0) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Keine Beispielsätze gefunden — Wörter mit Beispielsatz (📦 Starter-Lexikon) machen dieses Training möglich.</p>;
  }
  if (idx >= fragen.length) {
    if (!belohnt) { setBelohnt(true); update(lexisBonusXp(richtig)); }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="satz-fertig">
        <h3 style={{ margin: 0 }}>📝 Satz-Training fertig!</h3>
        <p style={{ margin: "8px 0 0" }}>{richtig} / {fragen.length} Lücken richtig · +{richtig} XP</p>
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const f = fragen[idx];
  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="satztraining">
      <div style={{ fontSize: 12, opacity: 0.65 }}>Satz {idx + 1} / {fragen.length} · Welches Wort fehlt?</div>
      <div className="wow-card" style={{ padding: 18, textAlign: "center", fontSize: 17, fontStyle: "italic" }}>„{f.satz}“</div>
      <div style={{ fontSize: 12.5, opacity: 0.6, textAlign: "center" }}>{f.wort.bspUebers ?? f.wort.uebers}</div>
      <div style={{ display: "grid", gap: 6, gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))" }}>
        {f.optionen.map((o) => {
          const stil = gewaehlt === null ? {}
            : o === f.wort.wort ? { borderColor: "#34d399", color: "#34d399" }
              : o === gewaehlt ? { borderColor: "#f87171", color: "#f87171" } : { opacity: 0.5 };
          return (
            <button key={o} disabled={gewaehlt !== null} data-e2e="satz-option" style={{ padding: "10px 6px", fontWeight: 600, ...stil }}
              onClick={() => { setGewaehlt(o); if (o === f.wort.wort) setRichtig((r) => r + 1); }}>
              {o}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && (
        <button onClick={() => { setGewaehlt(null); setIdx((i) => i + 1); }} data-e2e="satz-weiter" style={{ fontWeight: 600, justifySelf: "center" }}>Weiter →</button>
      )}
    </div>
  );
}

/* ---------- 🧩 Satzbau-Puzzle (LX-069): Wörter in SOV-Reihenfolge tippen ---------- */

export function SatzbauPuzzle({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter: LexisWort[] = l.sprachen[l.aktiv]?.woerter ?? [];
  const [saetze] = useState(() =>
    mische(woerter.filter((w) => w.bsp && w.bsp.split(/\s+/).length >= 3 && w.bsp.split(/\s+/).length <= 8))
      .slice(0, 6)
      .map((w) => ({ wort: w, teile: w.bsp!.replace(/[.!?]$/, "").split(/\s+/) })));
  const [idx, setIdx] = useState(0);
  const [gelegt, setGelegt] = useState<number[]>([]);
  const [richtig, setRichtig] = useState(0);
  const [belohnt, setBelohnt] = useState(false);
  // 500er #82: optionaler Timer-Modus (Gesamtzeit der Runde)
  const [timerAn, setTimerAn] = useState(false);
  const [start, setStart] = useState(() => Date.now());
  const [, tick] = useState(0);
  useEffect(() => {
    if (!timerAn) return;
    const id = setInterval(() => tick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [timerAn]);
  const sekunden = Math.round((Date.now() - start) / 1000);

  if (saetze.length === 0) {
    return <p style={{ opacity: 0.7, textAlign: "center", padding: 20 }}>Keine passenden Beispielsätze (3–8 Wörter) — das 📦 Starter-Lexikon bringt welche mit.</p>;
  }
  if (idx >= saetze.length) {
    if (!belohnt) { setBelohnt(true); update(lexisBonusXp(richtig)); }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="puzzle-fertig">
        <h3 style={{ margin: 0 }}>🧩 Puzzle fertig: {richtig}/{saetze.length}</h3>
        {timerAn && <p style={{ margin: "6px 0 0", fontSize: 13, opacity: 0.75 }}>⏱ {sekunden}s gebraucht</p>}
        <button onClick={onFertig} style={{ marginTop: 12, fontWeight: 600 }}>Zurück</button>
      </div>
    );
  }

  const s = saetze[idx];
  // Angebots-Reihenfolge deterministisch pro Satz gemischt (Index-Paare)
  const angebot = s.teile.map((t, i) => ({ t, i })).sort((a, b) => ((a.t + a.i).charCodeAt(0) * 31 + a.i * 7) % 97 - ((b.t + b.i).charCodeAt(0) * 31 + b.i * 7) % 97);
  const fertigGelegt = gelegt.length === s.teile.length;
  const korrekt = fertigGelegt && gelegt.every((orig, pos) => s.teile[orig] === s.teile[pos]);

  return (
    <div style={{ display: "grid", gap: 10 }} data-e2e="puzzle">
      <div style={{ fontSize: 12, opacity: 0.65, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span>Satz {idx + 1}/{saetze.length} · Tippe die Wörter in der richtigen Reihenfolge · „{s.wort.bspUebers ?? s.wort.uebers}“</span>
        {/* 500er #82: Timer-Modus */}
        <button className="wow-chip" data-e2e="puzzle-timer" aria-pressed={timerAn} style={{ fontSize: 11, cursor: "pointer" }}
          onClick={() => { setTimerAn((v) => !v); setStart(Date.now()); }}>
          {timerAn ? `⏱ ${sekunden}s` : "⏱ Timer"}
        </button>
      </div>
      <div className="wow-card" style={{ padding: 14, minHeight: 46, fontSize: 16, textAlign: "center" }} data-e2e="puzzle-satz">
        {gelegt.length === 0 ? <span style={{ opacity: 0.4 }}>…</span> : gelegt.map((i) => s.teile[i]).join(" ")}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
        {angebot.map(({ t, i }) => (
          <button key={i} disabled={gelegt.includes(i)} data-e2e="puzzle-teil"
            onClick={() => setGelegt((g) => [...g, i])}
            style={{ fontSize: 14, fontWeight: 600, opacity: gelegt.includes(i) ? 0.3 : 1 }}>
            {t}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
        <button onClick={() => setGelegt([])} style={{ fontSize: 12, opacity: 0.6 }}>↺ Neu legen</button>
        {fertigGelegt && (
          <button className="wow-btn" data-e2e="puzzle-weiter" style={{ fontWeight: 600 }}
            onClick={() => { if (korrekt) setRichtig((r) => r + 1); setGelegt([]); setIdx((i) => i + 1); }}>
            {korrekt ? "✅ Richtig — weiter" : `❌ Richtig wäre: „${s.teile.join(" ")}“ — weiter`}
          </button>
        )}
      </div>
    </div>
  );
}
