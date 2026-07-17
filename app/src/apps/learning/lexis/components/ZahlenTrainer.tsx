import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseLexis, lexisBonusXp } from "../services/LexisService";
import { hatStimme, ladeStimmen, sprich, ttsVerfuegbar } from "../services/AudioService";
import { generiereZiffer, naechsteAufgabe, zahlenAusWoerter } from "../services/ZahlenService";
import type { ZahlItem } from "../services/ZahlenService";

/* 🔢 Zahlen-Eingabe-Trainer (500er #92): RED liest eine Zahl in der
 * Zielsprache vor (TTS/SpeechSynthesis über AudioService.sprich) — du tippst
 * die Ziffern. Sofort-Rückmeldung + kleine Serie. Zahlwörter kommen aus dem
 * Wörterbuch (art: "zahl"); sonst werden Ziffern 0–100 erzeugt. Ohne Stimme:
 * das Wort wird als Text angezeigt (ehrlicher Fallback). */

const BEST_KEY = "redOs.zahlenBestserie";
type Modus = "woerter" | "ziffern";

const GOLD = "#c9a76a";
const GRUEN = "#3fb950";
const ROT = "#b5675f";

export function ZahlenTrainer({ onFertig }: { onFertig: () => void }) {
  const [db, update] = useDB();
  const l = leseLexis(db);
  const woerter = l.sprachen[l.aktiv]?.woerter ?? [];
  // Bewusst ohne useMemo (Store mutiert Arrays in place) — Ableitung ist billig.
  const zahlWoerter = zahlenAusWoerter(woerter);
  const hatWoerter = zahlWoerter.length >= 3;

  const [modus, setModus] = useState<Modus>(hatWoerter ? "woerter" : "ziffern");
  const [aufgabe, setAufgabe] = useState<ZahlItem>(() =>
    hatWoerter ? naechsteAufgabe(zahlWoerter) : generiereZiffer());
  const [eingabe, setEingabe] = useState("");
  const [status, setStatus] = useState<"offen" | "richtig" | "falsch">("offen");
  const [zeigen, setZeigen] = useState(false);
  const [serie, setSerie] = useState(0);
  const [best, setBest] = useState(() => {
    try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
  });
  const [richtig, setRichtig] = useState(0);
  const [gesamt, setGesamt] = useState(0);

  // Ist für die aktive Sprache eine TTS-Stimme installiert?
  const [stimmeDa, setStimmeDa] = useState(false);
  useEffect(() => {
    let aktiv = true;
    ladeStimmen().then((st) => { if (aktiv) setStimmeDa(ttsVerfuegbar() && hatStimme(l.aktiv, st)); });
    return () => { aktiv = false; };
  }, [l.aktiv]);

  const timerRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Aufräumen: laufende Ansage + Timer beim Unmount stoppen
  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ttsVerfuegbar()) window.speechSynthesis.cancel();
  }, []);

  const anhoeren = (tempo = 0.9) => sprich(aufgabe.wort, l.aktiv, tempo);

  // Neue Aufgabe automatisch vorlesen (nur wenn eine Stimme vorhanden ist)
  useEffect(() => {
    if (stimmeDa) sprich(aufgabe.wort, l.aktiv, 0.9);
    inputRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aufgabe, stimmeDa]);

  const pool = modus === "woerter" && hatWoerter ? zahlWoerter : null;

  const neueAufgabe = () => {
    if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null; }
    const a = pool ? naechsteAufgabe(pool, aufgabe.zahl) : generiereZiffer();
    setAufgabe(a); setEingabe(""); setStatus("offen"); setZeigen(false);
  };

  const wechsleModus = (m: Modus) => {
    if (m === modus) return;
    setModus(m);
    const a = m === "woerter" && hatWoerter ? naechsteAufgabe(zahlWoerter) : generiereZiffer();
    setAufgabe(a); setEingabe(""); setStatus("offen"); setZeigen(false); setSerie(0);
  };

  const pruefen = () => {
    if (status !== "offen") { neueAufgabe(); return; } // „Weiter"
    const zahl = parseInt(eingabe.trim(), 10);
    if (eingabe.trim() === "" || Number.isNaN(zahl)) return;
    setGesamt((g) => g + 1);
    if (zahl === aufgabe.zahl) {
      setStatus("richtig");
      setRichtig((r) => r + 1);
      setSerie((s) => {
        const neu = s + 1;
        if (neu > best) { setBest(neu); try { localStorage.setItem(BEST_KEY, String(neu)); } catch { /* Speicher gesperrt */ } }
        return neu;
      });
      update(lexisBonusXp(2));
      timerRef.current = window.setTimeout(neueAufgabe, 850);
    } else {
      setStatus("falsch");
      setSerie(0);
    }
  };

  // Wort/Ziffer sichtbar: nach dem Antworten, per „zeigen", oder als
  // Text-Fallback wenn keine Stimme da ist (dann ist Lesen die Aufgabe).
  const textSichtbar = zeigen || status !== "offen" || (!stimmeDa && modus === "woerter");
  const keinTraining = !stimmeDa && modus === "ziffern";

  return (
    <div style={{ display: "grid", gap: 12 }} data-e2e="zahlen-trainer">
      {/* Modus-Wahl + Serie */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <button aria-pressed={modus === "woerter"} disabled={!hatWoerter}
          title={hatWoerter ? "Zahlwörter aus deinem Wörterbuch" : "Starter-Lexikon importieren für Zahlwörter"}
          onClick={() => wechsleModus("woerter")}
          style={{ fontSize: 12.5, opacity: hatWoerter ? 1 : 0.4, ...(modus === "woerter" ? { outline: `2px solid ${GOLD}`, fontWeight: 600 } : {}) }}>
          🔤 Zahlwörter
        </button>
        <button aria-pressed={modus === "ziffern"} onClick={() => wechsleModus("ziffern")}
          style={{ fontSize: 12.5, ...(modus === "ziffern" ? { outline: `2px solid ${GOLD}`, fontWeight: 600 } : {}) }}>
          🔢 Ziffern 0–100
        </button>
        <span style={{ fontSize: 12, opacity: 0.7, marginLeft: "auto" }}>
          🔥 Serie {serie} · 🏅 Best {best} · {richtig}/{gesamt} richtig
        </span>
      </div>

      {keinTraining ? (
        <div className="wow-card" style={{ padding: 18, textAlign: "center", fontSize: 13, opacity: 0.85 }}>
          🔇 Für {l.aktiv} ist keine Vorlese-Stimme installiert — der Ziffern-Modus braucht eine.
          {hatWoerter ? " Wechsle zu 🔤 Zahlwörter (die werden auch als Text gezeigt)." : " Importiere das Starter-Lexikon, dann kannst du Zahlwörter als Text üben."}
        </div>
      ) : (
        <>
          <div className="wow-card" style={{ padding: 20, textAlign: "center", display: "grid", gap: 12 }}>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              {stimmeDa ? "🔊 Höre die Zahl und tippe die Ziffern" : "👁 Lies die Zahl und tippe die Ziffern"}
            </div>

            {textSichtbar
              ? <div style={{ fontSize: 30, fontWeight: 800, color: status === "offen" ? "var(--text)" : status === "richtig" ? GRUEN : ROT }}>
                  {aufgabe.wort}
                </div>
              : <div style={{ fontSize: 40 }} aria-hidden>🔊</div>}

            {status !== "offen" && (
              <div style={{ fontSize: 13, fontWeight: 600, color: status === "richtig" ? GRUEN : ROT }}>
                {status === "richtig" ? "✓ Richtig!" : `✗ Das war ${aufgabe.zahl}`}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              {stimmeDa && (
                <button className="wow-chip" style={{ fontSize: 12, cursor: "pointer" }}
                  onClick={() => anhoeren(0.9)}>🔁 Nochmal hören</button>
              )}
              {stimmeDa && (
                <button className="wow-chip" style={{ fontSize: 12, cursor: "pointer" }}
                  onClick={() => anhoeren(0.6)}
                  title="Langsam vorlesen">🐢 langsam</button>
              )}
              {!textSichtbar && (
                <button className="wow-chip" style={{ fontSize: 12, cursor: "pointer" }}
                  onClick={() => setZeigen(true)} data-e2e="zahlen-zeigen">👁 zeigen</button>
              )}
            </div>

            <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
              <input ref={inputRef} value={eingabe}
                onChange={(e) => setEingabe(e.target.value.replace(/[^\d]/g, ""))}
                onKeyDown={(e) => { if (e.key === "Enter") pruefen(); }}
                inputMode="numeric" pattern="[0-9]*" autoComplete="off"
                disabled={status === "richtig"}
                aria-label="Ziffern eingeben" placeholder="Ziffern…"
                data-e2e="zahlen-eingabe"
                style={{ width: 130, textAlign: "center", fontSize: 20, padding: "8px 10px", borderRadius: 10 }} />
              <button onClick={pruefen} data-e2e="zahlen-pruefen"
                style={{ fontWeight: 600, fontSize: 14, borderColor: GOLD }}>
                {status === "offen" ? "Prüfen" : "Weiter →"}
              </button>
            </div>
          </div>
        </>
      )}

      <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6, justifySelf: "center" }}>Beenden</button>
    </div>
  );
}
