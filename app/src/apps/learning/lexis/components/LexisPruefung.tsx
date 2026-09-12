import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisNiveau } from "../../../../database/schema";
import { leseLexis } from "../services/LexisService";
import {
  antwortRichtig, generierePruefung, pruefungMoeglich, pruefungsVerlauf, speicherePruefungsErgebnis,
} from "../services/PruefungService";
import type { PruefungsFrage } from "../services/PruefungService";

const NIVEAUS: LexisNiveau[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  sprache: string;
}

type Phase = "start" | "laufend" | "ergebnis";

export function LexisPruefung({ showToast, sprache }: Props) {
  const [db, update] = useDB();
  const lexis = leseLexis(db);
  const woerter = lexis.sprachen[sprache]?.woerter ?? [];
  const verlauf = pruefungsVerlauf(db, sprache);

  const [niveau, setNiveau] = useState<LexisNiveau>("A1");
  const [phase, setPhase] = useState<Phase>("start");
  const [fragen, setFragen] = useState<PruefungsFrage[]>([]);
  const [idx, setIdx] = useState(0);
  const [eingabe, setEingabe] = useState("");
  const [richtigAnzahl, setRichtigAnzahl] = useState(0);
  const [start, setStart] = useState(0);
  const [sekunden, setSekunden] = useState(0);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (phase !== "laufend") { if (timerRef.current) window.clearInterval(timerRef.current); return; }
    timerRef.current = window.setInterval(() => setSekunden(Math.round((Date.now() - start) / 1000)), 1000);
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [phase, start]);

  const starten = () => {
    const f = generierePruefung(woerter, niveau, 15);
    setFragen(f);
    setIdx(0);
    setRichtigAnzahl(0);
    setEingabe("");
    setStart(Date.now());
    setSekunden(0);
    setPhase("laufend");
  };

  const beenden = (finalRichtig: number) => {
    const dauer = Math.round((Date.now() - start) / 1000);
    update(speicherePruefungsErgebnis(sprache, niveau, finalRichtig, fragen.length, dauer));
    setPhase("ergebnis");
  };

  const antworten = (wert: string) => {
    const frage = fragen[idx];
    const richtig = antwortRichtig(frage, wert);
    const neuRichtig = richtigAnzahl + (richtig ? 1 : 0);
    setRichtigAnzahl(neuRichtig);
    showToast(richtig ? "✅ richtig" : `❌ richtig wäre: ${frage.korrekt}`);
    setEingabe("");
    if (idx + 1 >= fragen.length) beenden(neuRichtig);
    else setIdx(idx + 1);
  };

  const frage = fragen[idx];
  const bereit = pruefungMoeglich(woerter, niveau);

  if (phase === "start") {
    return (
      <div style={{ display: "grid", gap: 14 }}>
        <div className="wow-card" style={{ padding: 16, display: "grid", gap: 10 }}>
          <strong>🎓 Wortschatz-Check</strong>
          <p style={{ fontSize: 12.5, opacity: 0.75, margin: 0 }}>
            Eigener Check aus deinem Wörterbuch (15 Fragen, Multiple-Choice + Lückentext,
            70% zum Bestehen) — <strong>keine offizielle Goethe-/telc-Zertifizierung</strong> und
            noch kein volles Sprachniveau (Hören/Schreiben/Sprechen kommen mit dem Kurs-Umbau):
            ein ehrlicher Realitäts-Check zu deinem Wortschatz.
          </p>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {NIVEAUS.map((n) => (
              <button key={n} aria-pressed={niveau === n} onClick={() => setNiveau(n)}
                style={niveau === n ? { outline: "2px solid #f59e0b", fontWeight: 600 } : undefined}>
                {n} ({woerter.filter((w) => w.niveau === n).length})
              </button>
            ))}
          </div>
          <button disabled={!bereit} style={{ fontWeight: 600, justifySelf: "start" }} onClick={starten}>
            {bereit ? `▶ ${niveau}-Wortschatz-Check starten` : `Mindestens 8 Wörter auf ${niveau} nötig (${woerter.filter((w) => w.niveau === niveau).length} vorhanden)`}
          </button>
        </div>

        {verlauf.length > 0 && (
          <div className="wow-card" style={{ padding: 16 }}>
            <strong style={{ fontSize: 14 }}>📜 Verlauf</strong>
            <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
              {verlauf.slice(0, 10).map((p) => (
                <div key={p.id} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 13 }}>
                  <span>{p.bestanden ? "✅" : "❌"}</span>
                  <strong style={{ width: 30 }}>{p.niveau}</strong>
                  <span>{p.richtig}/{p.gesamt}</span>
                  <span style={{ opacity: 0.6 }}>{p.dauerSek}s</span>
                  <span style={{ opacity: 0.5, marginLeft: "auto" }}>{new Date(p.datum).toLocaleDateString("de-CH")}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === "ergebnis") {
    const prozent = Math.round((richtigAnzahl / fragen.length) * 100);
    const bestanden = prozent >= 70;
    return (
      <div className="wow-card" style={{ padding: 24, textAlign: "center", display: "grid", gap: 10, maxWidth: "var(--red-b-schmal)", margin: "0 auto" }}>
        <span style={{ fontSize: 40 }}>{bestanden ? "🎉" : "📘"}</span>
        <strong style={{ fontSize: 20 }}>{bestanden ? "Bestanden!" : "Noch nicht bestanden"}</strong>
        <p style={{ margin: 0 }}>{richtigAnzahl}/{fragen.length} richtig ({prozent}%) · {sekunden}s · Niveau {niveau}</p>
        <button style={{ fontWeight: 600, justifySelf: "center" }} onClick={() => setPhase("start")}>Zurück</button>
      </div>
    );
  }

  if (!frage) return null;
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: "var(--red-b-schmal)", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, opacity: 0.7 }}>
        <span>Frage {idx + 1}/{fragen.length} · {niveau}</span>
        <span>⏱ {sekunden}s</span>
      </div>
      <div className="wow-card" style={{ padding: 20, display: "grid", gap: 14 }}>
        {frage.typ === "wahl" ? (
          <>
            <strong style={{ fontSize: 18 }}>{frage.wort.wort}</strong>
            <div style={{ display: "grid", gap: 8 }}>
              {frage.optionen.map((o) => (
                <button key={o} onClick={() => antworten(o)} style={{ padding: "10px 14px", textAlign: "left" }}>{o}</button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p style={{ fontSize: 16, margin: 0 }}>{frage.satz}</p>
            <div style={{ display: "flex", gap: 8 }}>
              <input value={eingabe} onChange={(e) => setEingabe(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && eingabe.trim()) antworten(eingabe); }}
                placeholder="Fehlendes Wort" aria-label="Antwort" style={{ flex: 1 }} autoFocus />
              <button disabled={!eingabe.trim()} onClick={() => antworten(eingabe)}>Antworten</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
