import { useEffect, useRef, useState } from "react";
import { listeTitel, holeBlob, type LokalTitel } from "../services/LokalAudio";
import { VOGEL_ARTEN, type VogelArt } from "../services/KlangKlassifikator";
import { playerPause, playerStatus } from "../services/PlayerEngine";

/* ============================================================
 * 🎮 Spiele (MEGA-500 K19 #452/#461) — beides ehrlich aus EIGENEN Daten:
 * 🎵 Intro-Quiz: 3-Sekunden-Ausschnitt aus der EIGENEN Bibliothek raten
 *    (kein Spotify/YouTube-Rippen — nur lokale Dateien).
 * 🐦 Vogel-Quiz: Steckbrief raten (eigene Kurzinfos aus der Arten-Tabelle;
 *    ohne fremde Audio-Samples — ehrlich Text statt vorgetäuschtem Klang).
 * ============================================================ */

/** Optionen: richtige Antwort + 3 zufällige andere, gemischt. */
function baueOptionen<T>(richtig: T, pool: T[], n = 4): T[] {
  const andere = pool.filter((x) => x !== richtig).sort(() => Math.random() - 0.5).slice(0, n - 1);
  return [richtig, ...andere].sort(() => Math.random() - 0.5);
}

export function SpielePanel({ akzent, showToast }: { akzent: string; showToast: (m: string) => void }) {
  return (
    <>
      <IntroQuiz showToast={showToast} />
      <VogelQuiz akzent={akzent} />
    </>
  );
}

/* ===== 🎵 #452 Intro-Quiz (eigene Bibliothek) ===== */
function IntroQuiz({ showToast }: { showToast: (m: string) => void }) {
  const [titel, setTitel] = useState<LokalTitel[]>([]);
  const [runde, setRunde] = useState(0); // 0 = nicht gestartet, 1..5
  const [punkte, setPunkte] = useState(0);
  const [frage, setFrage] = useState<{ richtig: LokalTitel; optionen: LokalTitel[] } | null>(null);
  const [aufgeloest, setAufgeloest] = useState<string | null>(null); // gewählte Antwort
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlRef = useRef<string | null>(null); // Objekt-URL des laufenden Schnipsels

  useEffect(() => { void listeTitel().then(setTitel).catch(() => setTitel([])); }, []);
  // Beim Verlassen: Schnipsel-Audio sicher stoppen
  useEffect(() => () => { audioRef.current?.pause(); if (stopTimer.current) clearTimeout(stopTimer.current); if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const spieleSchnipsel = async (t: LokalTitel) => {
    const blob = await holeBlob(t.id);
    if (!blob) return;
    audioRef.current?.pause();
    if (stopTimer.current) clearTimeout(stopTimer.current);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current); // alten MP3-Blob freigeben (Muster PlayerEngine)
    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    const a = new Audio(url);
    audioRef.current = a;
    try { await a.play(); } catch { /* Autoplay-Politik — Nutzer klickt nochmal */ }
    stopTimer.current = setTimeout(() => a.pause(), 3000); // genau 3 s Intro
  };

  const naechsteFrage = (verbleibend: LokalTitel[]) => {
    const richtig = verbleibend[Math.floor(Math.random() * verbleibend.length)];
    setFrage({ richtig, optionen: baueOptionen(richtig, titel) });
    setAufgeloest(null);
    void spieleSchnipsel(richtig);
  };

  const starte = () => {
    if (playerStatus().spielt) playerPause(); // Quiz braucht Ruhe
    setPunkte(0);
    setRunde(1);
    naechsteFrage(titel);
  };

  const antworte = (t: LokalTitel) => {
    if (!frage || aufgeloest) return;
    setAufgeloest(t.id);
    audioRef.current?.pause();
    if (t.id === frage.richtig.id) setPunkte((p) => p + 1);
  };

  const weiter = () => {
    if (runde >= 5) {
      showToast(`🏁 Intro-Quiz: ${punkte + 0}/5`);
      setRunde(0);
      setFrage(null);
      return;
    }
    setRunde((r) => r + 1);
    naechsteFrage(titel);
  };

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="intro-quiz">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <b style={{ fontSize: 13 }}>🎵 Intro-Quiz</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>3 Sekunden aus deiner EIGENEN Bibliothek — welcher Titel ist es?</span>
        {runde > 0 && <span className="wow-chip" style={{ fontSize: 10.5, marginLeft: "auto" }} data-e2e="quiz-stand">Runde {runde}/5 · {punkte} Punkte</span>}
      </div>
      {titel.length < 4 ? (
        <div style={{ fontSize: 11, opacity: 0.6 }}>Braucht mindestens 4 Titel in der 📚 Bibliothek (eigene MP3s importieren).</div>
      ) : runde === 0 ? (
        <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="quiz-start" onClick={starte}>▶ Los (5 Runden)</button>
      ) : frage && (
        <>
          <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 8 }}>
            <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => void spieleSchnipsel(frage.richtig)}>🔁 Nochmal hören</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 6 }}>
            {frage.optionen.map((t) => {
              const gewaehlt = aufgeloest === t.id;
              const richtig = aufgeloest && t.id === frage.richtig.id;
              return (
                <button key={t.id} className="wow-chip" data-e2e="quiz-option"
                  style={{
                    fontSize: 11.5, padding: "10px 8px", textAlign: "left",
                    background: richtig ? "rgba(34,197,94,.25)" : gewaehlt ? "rgba(239,68,68,.25)" : undefined,
                    border: richtig ? "1px solid rgba(34,197,94,.6)" : undefined,
                  }}
                  onClick={() => antworte(t)}>
                  {t.name}
                </button>
              );
            })}
          </div>
          {aufgeloest && (
            <button className="wow-btn" style={{ fontSize: 11, marginTop: 8 }} data-e2e="quiz-weiter" onClick={weiter}>
              {runde >= 5 ? "🏁 Ergebnis" : "⏭ Nächste Runde"}
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ===== 🐦 #461 Vogel-Quiz (eigene Steckbrief-Tabelle, ohne fremde Samples) ===== */
function VogelQuiz({ akzent }: { akzent: string }) {
  const [frage, setFrage] = useState<{ richtig: VogelArt; optionen: VogelArt[] } | null>(null);
  const [punkte, setPunkte] = useState(0);
  const [runden, setRunden] = useState(0);
  const [aufgeloest, setAufgeloest] = useState<string | null>(null);

  const neu = () => {
    const richtig = VOGEL_ARTEN[Math.floor(Math.random() * VOGEL_ARTEN.length)];
    setFrage({ richtig, optionen: baueOptionen(richtig, VOGEL_ARTEN, 3) });
    setAufgeloest(null);
  };

  const antworte = (a: VogelArt) => {
    if (!frage || aufgeloest) return;
    setAufgeloest(a.name);
    setRunden((r) => r + 1);
    if (a.name === frage.richtig.name) setPunkte((p) => p + 1);
  };

  return (
    <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="vogel-quiz">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
        <b style={{ fontSize: 13 }}>🐦 Vogel-Quiz</b>
        <span style={{ fontSize: 10.5, opacity: 0.55 }}>Steckbrief raten — Wissen für den nächsten Waldspaziergang</span>
        {runden > 0 && <span className="wow-chip" style={{ fontSize: 10.5, marginLeft: "auto" }}>{punkte}/{runden} richtig</span>}
      </div>
      {!frage ? (
        <button className="wow-btn" style={{ fontSize: 11.5 }} data-e2e="vogel-start" onClick={neu}>▶ Frage ziehen</button>
      ) : (
        <>
          <div style={{ fontSize: 12, marginBottom: 8, padding: "8px 10px", borderRadius: 8, background: `${akzent}14` }} data-e2e="vogel-frage">
            Wer ist das? <b>{frage.richtig.muster}</b> bei {frage.richtig.minHz}–{frage.richtig.maxHz} Hz: „{frage.richtig.info}"
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {frage.optionen.map((a) => {
              const richtig = aufgeloest && a.name === frage.richtig.name;
              const gewaehlt = aufgeloest === a.name;
              return (
                <button key={a.name} className="wow-chip" data-e2e="vogel-option"
                  style={{
                    fontSize: 11.5, padding: "8px 12px",
                    background: richtig ? "rgba(34,197,94,.25)" : gewaehlt ? "rgba(239,68,68,.25)" : undefined,
                  }}
                  onClick={() => antworte(a)}>
                  {a.name}
                </button>
              );
            })}
          </div>
          {aufgeloest && (
            <button className="wow-btn" style={{ fontSize: 11, marginTop: 8 }} data-e2e="vogel-weiter" onClick={neu}>⏭ Nächste Frage</button>
          )}
        </>
      )}
    </div>
  );
}
