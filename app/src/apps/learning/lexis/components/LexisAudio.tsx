import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisWort } from "../../../../database/schema";
import { leseLexis, lexisBonusXp } from "../services/LexisService";
import { verbucheItemAntwort } from "../services/LernItemService";
import { hatStimme, ladeStimmen, sprich, stummSchalten, ttsVerfuegbar } from "../services/AudioService";

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  sprache: string;
}

type Modus = "hoeren" | "diktat";

const zufallsWort = (pool: LexisWort[], letzteId?: string): LexisWort | null => {
  if (!pool.length) return null;
  if (pool.length === 1) return pool[0];
  let w: LexisWort;
  do { w = pool[Math.floor(Math.random() * pool.length)]; } while (w.id === letzteId);
  return w;
};

/** 🎧 Audio-/Aussprache-Training (Bereich 6/7 der Nutzer-Vision): Hörverstehen
 * + Diktat über die Browser-native SpeechSynthesis-API — bewusst ohne
 * Podcasts/Musik (keine Inhaltsquelle vorhanden, nicht vorgetäuscht). */
export function LexisAudio({ showToast, sprache }: Props) {
  const [db, update] = useDB();
  const woerter = leseLexis(db).sprachen[sprache]?.woerter ?? [];
  const [modus, setModus] = useState<Modus>("hoeren");
  const [tempo, setTempo] = useState(1);
  const [stimmen, setStimmen] = useState<SpeechSynthesisVoice[]>([]);
  const [wort, setWort] = useState<LexisWort | null>(null);
  const [eingabe, setEingabe] = useState("");
  const [aufgedeckt, setAufgedeckt] = useState(false);
  const [session, setSession] = useState({ richtig: 0, versuche: 0 });
  const letzteIdRef = useRef<string | undefined>(undefined);

  useEffect(() => { void ladeStimmen().then(setStimmen); }, []);
  // TQ-W5-Bugfix: laufende Ansage beim Verlassen stoppen (TTS sprach sonst weiter)
  useEffect(() => () => stummSchalten(), []);
  useEffect(() => { naechstesWort(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sprache]);

  const naechstesWort = () => {
    const w = zufallsWort(woerter, letzteIdRef.current);
    letzteIdRef.current = w?.id;
    setWort(w);
    setEingabe("");
    setAufgedeckt(false);
  };

  const stimmeDa = hatStimme(sprache, stimmen);

  const vorlesen = (satz = false) => {
    if (!wort) return;
    sprich(satz && wort.bsp ? wort.bsp : wort.wort, sprache, tempo);
  };

  const pruefen = () => {
    if (!wort) return;
    const norm = (s: string) => s.trim().toLowerCase().normalize("NFC");
    const richtig = norm(eingabe) === norm(wort.wort);
    setSession((s) => ({ richtig: s.richtig + (richtig ? 1 : 0), versuche: s.versuche + 1 }));
    // P1 (Auftrag §10-Befund): Diktat aktualisiert jetzt die fertigkeits-
    // spezifischen Lernzustände — gehört UND geschrieben, nicht nur XP.
    update(verbucheItemAntwort(wort.id, "listening", "nur-ziel", richtig ? 2 : 0, "diktat", sprache));
    update(verbucheItemAntwort(wort.id, "spelling", "nur-ziel", richtig ? 2 : 0, "diktat", sprache));
    if (richtig) { update(lexisBonusXp(1)); showToast("✅ richtig gehört!"); naechstesWort(); }
    else { setAufgedeckt(true); showToast(`❌ war „${wort.wort}"`); }
  };

  if (!ttsVerfuegbar()) {
    return <p style={{ opacity: 0.7, padding: 20, textAlign: "center" }}>
      Dieser Browser unterstützt keine Sprachausgabe (SpeechSynthesis API fehlt).
    </p>;
  }
  if (!woerter.length) {
    return <p style={{ opacity: 0.7, padding: 20, textAlign: "center" }}>Noch keine Wörter — erst im Wörterbuch anlegen oder Starter importieren.</p>;
  }

  return (
    <div style={{ display: "grid", gap: 14, maxWidth: "var(--red-b-schmal)", margin: "0 auto" }}>
      {!stimmeDa && (
        <div className="wow-card" style={{ padding: "10px 14px", fontSize: 12.5, opacity: 0.85 }}>
          ⚠️ Für diese Sprache ist auf deinem Gerät keine Sprachstimme installiert — die Aussprache
          klingt dann falsch oder bleibt stumm. Podcasts/Musik gibt es hier bewusst nicht (keine
          Audioquelle) — das ist reines Text-to-Speech-Training.
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        {([["hoeren", "🔊 Hörverstehen"], ["diktat", "✍️ Diktat"]] as [Modus, string][]).map(([m, label]) => (
          <button key={m} aria-pressed={modus === m} onClick={() => { setModus(m); naechstesWort(); }}
            style={modus === m ? { outline: "2px solid #f59e0b", fontWeight: 600 } : undefined}>
            {label}
          </button>
        ))}
      </div>

      <div className="wow-card" style={{ padding: 20, display: "grid", gap: 14, textAlign: "center" }}>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          <button onClick={() => vorlesen(false)} style={{ fontSize: 22 }} aria-label="Wort vorlesen" title="Wort vorlesen">🔊</button>
          {wort?.bsp && <button onClick={() => vorlesen(true)} style={{ fontSize: 13 }}>📜 Satz vorlesen</button>}
        </div>
        <label style={{ fontSize: 12, opacity: 0.75 }}>
          Tempo {tempo.toFixed(1)}×
          <input type="range" min={0.6} max={1.2} step={0.1} value={tempo}
            onChange={(e) => setTempo(Number(e.target.value))} style={{ width: "100%" }} />
        </label>

        {modus === "hoeren" ? (
          wort && (
            <div style={{ display: "grid", gap: 8 }}>
              {aufgedeckt ? <strong style={{ fontSize: 20 }}>{wort.wort} — {wort.uebers}</strong>
                : <button onClick={() => setAufgedeckt(true)} style={{ fontSize: 13 }}>👁 Wort zeigen</button>}
              <button style={{ fontWeight: 600 }} onClick={naechstesWort}>Weiter →</button>
            </div>
          )
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            <input value={eingabe} onChange={(e) => setEingabe(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && eingabe.trim()) pruefen(); }}
              placeholder="Was hast du gehört?" aria-label="Diktat-Eingabe" autoFocus />
            {aufgedeckt
              ? <button style={{ fontWeight: 600 }} onClick={naechstesWort}>Weiter →</button>
              : <button disabled={!eingabe.trim()} style={{ fontWeight: 600 }} onClick={pruefen}>Prüfen</button>}
            <span style={{ fontSize: 12, opacity: 0.65 }}>{session.richtig}/{session.versuche} richtig in dieser Sitzung</span>
          </div>
        )}
      </div>
    </div>
  );
}
