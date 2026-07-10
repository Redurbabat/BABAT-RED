import { useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import type { LexisWort } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseLexis, lexisBonusXp } from "../lexis/services/LexisService";
import { sprich, ttsVerfuegbar } from "../lexis/services/AudioService";
import { regexEscape } from "../../../utils/text";

/* ============================================================
 * 🎧 RED Sprachlabor — Hörquiz + Satz-Trainer über deine LEXIS-Wörter.
 * Hörquiz: RED spricht das Wort, du wählst die Bedeutung. Satz-Trainer:
 * Lücke im Beispielsatz füllen. Reuse: LexisService + AudioService
 * (sprachbewusstes TTS — Kurmancî nicht mit deutscher Stimme vorlesen).
 * ============================================================ */

const AKZENT = "#2dd4bf";
type Modus = "hoeren" | "satz";

/* Seed-abhängiger Fisher-Yates (deterministisch → test-stabil, aber die
 * Position der richtigen Antwort rotiert mit dem Seed = Rundennummer). */
function mische<T>(a: T[], seed = 1): T[] {
  const b = [...a];
  let s = (seed * 2654435761 + 1) >>> 0;
  for (let i = b.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) >>> 0;
    const j = s % (i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export function RedSprachlabor({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db] = useDB();
  const [modus, setModus] = useState<Modus>("hoeren");
  const sprache = leseLexis(db).aktiv;
  const woerter = useMemo(() => {
    const l = leseLexis(db);
    return (l.sprachen[l.aktiv]?.woerter ?? []).filter((w) => w.wort && w.uebers);
  }, [db]);

  if (woerter.length < 4) {
    return (
      <div style={{ position: "relative", minHeight: "60vh" }}>
        <AuroraBackground accent={AKZENT} />
        <div style={{ position: "relative", maxWidth: 620, margin: "0 auto", padding: "24px 8px", textAlign: "center" }}>
          <h1 style={{ fontSize: 24 }}>🎧 RED Sprachlabor</h1>
          <p style={{ opacity: 0.7 }}>Noch zu wenige Wörter. Lege in RED Lexis Vokabeln an, dann kannst du hier hören & üben.</p>
          <button className="wow-btn" onClick={() => onNavigate("lexis")}>Zu RED Lexis →</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 680, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🎧 RED Sprachlabor</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Hören & Sätze üben mit deinen {woerter.length} Wörtern.</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {([["hoeren", "🔊 Hörquiz"], ["satz", "✍️ Satz-Trainer"]] as [Modus, string][]).map(([m, l]) => (
            <button key={m} className={modus === m ? "wow-btn" : "wow-chip"} onClick={() => setModus(m)} style={modus === m ? { fontWeight: 700 } : undefined}>{l}</button>
          ))}
        </div>
        {modus === "hoeren" ? <Hoerquiz woerter={woerter} sprache={sprache} showToast={showToast} /> : <SatzTrainer woerter={woerter} showToast={showToast} onNavigate={onNavigate} />}
      </div>
    </div>
  );
}

function Hoerquiz({ woerter, sprache, showToast }: { woerter: LexisWort[]; sprache: string; showToast: (m: string) => void }) {
  const [, update] = useDB();
  const [n, setN] = useState(0);
  const runde = useMemo(() => {
    const ziel = woerter[Math.abs(n * 17 + 3) % woerter.length];
    const falsche = mische(woerter.filter((w) => w.uebers !== ziel.uebers), n + 1).slice(0, 3).map((w) => w.uebers);
    const optionen = mische([ziel.uebers, ...falsche], n + 3);
    return { ziel, optionen };
  }, [woerter, n]);
  const [gewaehlt, setGewaehlt] = useState<string | null>(null);

  const waehle = (o: string) => {
    if (gewaehlt) return;
    setGewaehlt(o);
    if (o === runde.ziel.uebers) { update(lexisBonusXp(2)); showToast("Richtig 🎉"); }
  };

  return (
    <div className="wow-card" style={{ padding: 18, textAlign: "center" }}>
      <div style={{ fontSize: 12, opacity: 0.6 }}>Was bedeutet dieses Wort?</div>
      <button className="wow-btn" style={{ fontSize: 22, margin: "12px 0", fontWeight: 700 }}
        onClick={() => sprich(runde.ziel.wort, sprache)} disabled={!ttsVerfuegbar()} aria-label="Wort anhören">
        🔊 {runde.ziel.wort}
      </button>
      {!ttsVerfuegbar() && <div style={{ fontSize: 11.5, opacity: 0.6 }}>(Sprachausgabe in diesem Browser nicht verfügbar — Wort steht oben.)</div>}
      <div style={{ display: "grid", gap: 8, maxWidth: 380, margin: "12px auto 0" }}>
        {runde.optionen.map((o) => {
          const richtig = gewaehlt && o === runde.ziel.uebers;
          const falsch = gewaehlt === o && o !== runde.ziel.uebers;
          return (
            <button key={o} onClick={() => waehle(o)} disabled={!!gewaehlt}
              style={{ borderColor: richtig ? "#4ade80" : falsch ? "#f87171" : undefined, background: richtig ? "#4ade8022" : falsch ? "#f8717122" : undefined }}>
              {richtig ? "✓ " : falsch ? "✗ " : ""}{o}
            </button>
          );
        })}
      </div>
      {gewaehlt && <button className="wow-btn" style={{ marginTop: 12, fontWeight: 600 }} onClick={() => { setGewaehlt(null); setN(n + 1); }}>Weiter →</button>}
    </div>
  );
}

function SatzTrainer({ woerter, showToast, onNavigate }: { woerter: LexisWort[]; showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [, update] = useDB();
  const mitSatz = useMemo(() => woerter.filter((w) => w.bsp && w.bsp.toLowerCase().includes(w.wort.toLowerCase())), [woerter]);
  const [n, setN] = useState(0);
  const [eingabe, setEingabe] = useState("");
  const [geprueft, setGeprueft] = useState(false);

  if (mitSatz.length === 0) {
    return (
      <div className="wow-card" style={{ padding: 18, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <span style={{ opacity: 0.8, flex: 1, minWidth: 200 }}>Keine Beispielsätze vorhanden. Ergänze in RED Lexis Beispielsätze, um hier Lücken zu üben.</span>
        <button className="wow-btn" data-e2e="satz-leer-cta" onClick={() => onNavigate("lexis")}>Zu RED Lexis →</button>
      </div>
    );
  }
  const wort = mitSatz[n % mitSatz.length];
  const luecke = wort.bsp.replace(new RegExp(regexEscape(wort.wort), "i"), "_____");
  const korrekt = eingabe.trim().toLowerCase() === wort.wort.toLowerCase();

  const pruefen = () => {
    setGeprueft(true);
    if (eingabe.trim().toLowerCase() === wort.wort.toLowerCase()) { update(lexisBonusXp(2)); showToast("Richtig 🎉"); }
  };

  return (
    <div className="wow-card" style={{ padding: 18 }}>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 6 }}>Fülle die Lücke (Bedeutung: {wort.uebers})</div>
      <div style={{ fontSize: 17, marginBottom: 12 }}>{luecke}</div>
      <input value={eingabe} onChange={(e) => setEingabe(e.target.value)} aria-label="Lücken-Eingabe"
        placeholder="Das fehlende Wort…" style={{ width: "100%", fontSize: 15, padding: "10px 12px" }} />
      {!geprueft ? (
        <button className="wow-btn" style={{ fontWeight: 600, marginTop: 10 }} onClick={pruefen} disabled={!eingabe.trim()}>Prüfen</button>
      ) : (
        <div style={{ marginTop: 10 }}>
          <div style={{ color: korrekt ? "#4ade80" : "#f87171", fontWeight: 600 }}>
            {korrekt ? "✓ Richtig!" : `✗ Richtig wäre: ${wort.wort}`}
          </div>
          <button className="wow-btn" style={{ marginTop: 8, fontWeight: 600 }} onClick={() => { setGeprueft(false); setEingabe(""); setN(n + 1); }}>Weiter →</button>
        </div>
      )}
    </div>
  );
}
