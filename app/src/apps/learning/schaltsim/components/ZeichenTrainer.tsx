import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { BauteilTyp } from "../services/SchaltSimEngine";
import { leseSchaltSim, merkeBestwert } from "../services/SchaltSimService";
import { Symbol as BauteilSymbol } from "./SchaltSymbole";

/* ============================================================
 * 🔤 Schalt-Sim — SCHALTZEICHEN-QUIZ + ADERFARBEN-TRAINER (Block 4).
 * Zeichen → Name (die eigenen SVG-Symbole sind der Fragenpool) und
 * Leiter ↔ Farbe (neue CH-Kennzeichnung). Bestwerte in redOs.schaltsim.
 * ============================================================ */

const ZEICHEN_POOL: { typ: BauteilTyp; name: string }[] = [
  { typ: "lampe", name: "Leuchte / Lampe" },
  { typ: "schalter", name: "Ausschalter (Schema 1)" },
  { typ: "taster", name: "Taster (Schliesser)" },
  { typ: "wechsler", name: "Wechselschalter (Schema 3)" },
  { typ: "kreuz", name: "Kreuzschalter (Schema 6)" },
  { typ: "serienschalter", name: "Serienschalter (Schema 2)" },
  { typ: "stromstoss", name: "Stromstossrelais" },
  { typ: "schuetz", name: "Schütz mit Hilfskontakten" },
  { typ: "fi", name: "FI-Schutzschalter (RCD)" },
  { typ: "ls", name: "Leitungsschutzschalter (LS)" },
  { typ: "sicherung", name: "Schmelzsicherung" },
  { typ: "motor", name: "Motor (einphasig)" },
  { typ: "drehstrommotor", name: "Drehstrommotor M3~" },
  { typ: "trafo", name: "Transformator" },
  { typ: "steckdose", name: "Steckdose" },
  { typ: "klingel", name: "Sonnerie / Klingel" },
  { typ: "erdschluss", name: "Erdungs-/Fehlerstelle (PE)" },
  { typ: "dimmer", name: "Dimmer" },
];

const FARBEN_POOL: { leiter: string; farbe: string; css: string }[] = [
  { leiter: "L1 (Aussenleiter 1)", farbe: "Braun", css: "#92400e" },
  { leiter: "L2 (Aussenleiter 2)", farbe: "Schwarz", css: "#1f2937" },
  { leiter: "L3 (Aussenleiter 3)", farbe: "Grau", css: "#9ca3af" },
  { leiter: "N (Neutralleiter)", farbe: "Hellblau", css: "#60a5fa" },
  { leiter: "PE (Schutzleiter)", farbe: "Grün-gelb", css: "linear-gradient(90deg,#16a34a 50%,#facc15 50%)" },
];

const RUNDEN = 10;

function mischen<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Modus = "menue" | "zeichen" | "farben";

export function ZeichenTrainer({ onZurueck, showToast }: { onZurueck: () => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [modus, setModus] = useState<Modus>("menue");
  const s = leseSchaltSim(db);

  if (modus === "zeichen") {
    return (
      <QuizRunde
        titel="🔤 Schaltzeichen-Quiz"
        onZurueck={() => setModus("menue")}
        fragen={mischen(ZEICHEN_POOL).slice(0, RUNDEN).map((z) => ({
          render: (
            <svg viewBox="-45 -35 90 85" style={{ width: 130, height: 120, display: "block", margin: "0 auto" }}>
              <BauteilSymbol b={{ id: "q", typ: z.typ, x: 0, y: 0, label: " " }} z={{}} erg={null} />
            </svg>
          ),
          richtig: z.name,
          optionen: mischen([z.name, ...mischen(ZEICHEN_POOL.filter((o) => o.name !== z.name)).slice(0, 3).map((o) => o.name)]),
        }))}
        onFertig={(score) => {
          update(merkeBestwert("zeichenBest", score));
          showToast(`🔤 ${score}/${RUNDEN} Schaltzeichen erkannt.`);
        }}
      />
    );
  }

  if (modus === "farben") {
    return (
      <QuizRunde
        titel="🎨 Aderfarben-Trainer"
        onZurueck={() => setModus("menue")}
        fragen={Array.from({ length: RUNDEN }, (_, i) => {
          const f = FARBEN_POOL[i % FARBEN_POOL.length];
          const richtungFarbe = i % 2 === 0;
          if (richtungFarbe) {
            // Farbe zeigen → Leiter nennen
            return {
              render: (
                <div style={{ width: 130, height: 34, borderRadius: 8, margin: "0 auto", background: f.css, border: "1px solid var(--border-c)" }} />
              ),
              richtig: f.leiter,
              optionen: mischen([f.leiter, ...mischen(FARBEN_POOL.filter((o) => o.leiter !== f.leiter)).slice(0, 3).map((o) => o.leiter)]),
            };
          }
          // Leiter nennen → Farbe wählen
          return {
            render: <div style={{ textAlign: "center", fontSize: 18, fontWeight: 700 }}>{f.leiter}</div>,
            richtig: f.farbe,
            optionen: mischen([f.farbe, ...mischen(FARBEN_POOL.filter((o) => o.farbe !== f.farbe)).slice(0, 3).map((o) => o.farbe)]),
          };
        })}
        onFertig={(score) => {
          update(merkeBestwert("farbenBest", score));
          showToast(`🎨 ${score}/${RUNDEN} Aderfarben richtig.`);
        }}
      />
    );
  }

  return (
    <div>
      <button onClick={onZurueck}>← Alle Schaltungen</button>
      <h2 style={{ margin: "10px 0 8px" }}>🔤 Schaltzeichen & Aderfarben</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 8 }}>
        <button onClick={() => setModus("zeichen")} style={{ textAlign: "left", padding: 12 }} data-e2e="quiz-zeichen">
          <div style={{ fontWeight: 600 }}>🔤 Schaltzeichen-Quiz</div>
          <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 3 }}>
            Zeichen → Name · {RUNDEN} Runden {s.zeichenBest != null ? `· Bestwert ${s.zeichenBest}/${RUNDEN}` : ""}
          </div>
        </button>
        <button onClick={() => setModus("farben")} style={{ textAlign: "left", padding: 12 }} data-e2e="quiz-farben">
          <div style={{ fontWeight: 600 }}>🎨 Aderfarben-Trainer</div>
          <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 3 }}>
            L1/L2/L3/N/PE ↔ Farbe · {RUNDEN} Runden {s.farbenBest != null ? `· Bestwert ${s.farbenBest}/${RUNDEN}` : ""}
          </div>
        </button>
      </div>
      <div style={{ marginTop: 12, padding: 10, border: "1px solid var(--border-c)", borderRadius: 10, fontSize: 13.5 }}>
        📋 Neue Kennzeichnung (CH/NIN): L1 = braun · L2 = schwarz · L3 = grau · N = hellblau · PE = grün-gelb.
        Achtung Altbau (vor ~2003): Phase auch rot/schwarz, N teils grau — immer messen!
      </div>
    </div>
  );
}

interface Frage {
  render: ReactNode;
  richtig: string;
  optionen: string[];
}

function QuizRunde({ titel, fragen, onFertig, onZurueck }: {
  titel: string;
  fragen: Frage[];
  onFertig: (score: number) => void;
  onZurueck: () => void;
}) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);
  const [fertig, setFertig] = useState(false);
  const alle = useMemo(() => fragen, [fragen]);
  const f = alle[i];

  const weiter = () => {
    if (i + 1 >= alle.length) {
      setFertig(true);
      onFertig(score);
    } else {
      setI(i + 1);
      setGewaehlt(null);
    }
  };

  if (fertig) {
    return (
      <div>
        <button onClick={onZurueck}>← Zurück</button>
        <h2 style={{ margin: "10px 0" }}>{titel}</h2>
        <div style={{ padding: 14, borderRadius: 10, background: score >= alle.length * 0.7 ? "rgba(63,185,80,.16)" : "rgba(245,158,11,.14)" }} data-e2e="quiz-ergebnis">
          <strong>{score >= alle.length * 0.7 ? "🎉 Stark!" : "💪 Dranbleiben!"}</strong> {score}/{alle.length} richtig.
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2 style={{ margin: "10px 0 4px" }}>{titel}</h2>
      <div style={{ color: "var(--muted-c)", fontSize: 13, marginBottom: 10 }}>Frage {i + 1}/{alle.length} · {score} richtig</div>
      <div style={{ padding: 16, border: "1px solid var(--border-c)", borderRadius: 10, marginBottom: 10 }}>
        {f.render}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
        {f.optionen.map((o) => {
          const istWahl = gewaehlt === o;
          const zeigeErgebnis = gewaehlt != null;
          const stil: CSSProperties = { textAlign: "left", padding: 10 };
          if (zeigeErgebnis && o === f.richtig) { stil.borderColor = "#3fb950"; stil.fontWeight = 700; }
          if (zeigeErgebnis && istWahl && o !== f.richtig) stil.borderColor = "#ef4444";
          return (
            <button key={o} disabled={gewaehlt != null} style={stil} onClick={() => {
              setGewaehlt(o);
              if (o === f.richtig) setScore((sc) => sc + 1);
            }}>
              {o}
            </button>
          );
        })}
      </div>
      {gewaehlt != null && (
        <button onClick={weiter} style={{ marginTop: 10, fontWeight: 600 }} data-e2e="quiz-weiter">
          {i + 1 >= alle.length ? "🏁 Auswertung" : "→ Nächste Frage"}
        </button>
      )}
    </div>
  );
}
