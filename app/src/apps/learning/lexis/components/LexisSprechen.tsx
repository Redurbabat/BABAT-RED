import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { useToast } from "../../../../hooks/useToast";
import type { LexisWort } from "../../../../database/schema";
import { leseLexis } from "../services/LexisService";
import { sprich, ttsVerfuegbar } from "../services/AudioService";
import {
  aufnahmeVerfuegbar, ladeAufnahme, leseAufnahmen, loescheAufnahme,
  merkeAufnahme, neueAufnahmeId, speichereAufnahme, starteAufnahme,
  type Rekorder,
} from "../services/RecordingService";

interface Props {
  showToast: ReturnType<typeof useToast>["showToast"];
  sprache: string;
}

const zufallsWort = (pool: LexisWort[], letzteId?: string): LexisWort | null => {
  if (!pool.length) return null;
  if (pool.length === 1) return pool[0];
  let w: LexisWort;
  do { w = pool[Math.floor(Math.random() * pool.length)]; } while (w.id === letzteId);
  return w;
};

/** 🎙 Sprechtrainer: eigene Aufnahme gegen die TTS-Referenz zum Selbst-
 * Vergleich. WICHTIG (Ehrlichkeit): es gibt HIER KEINE automatische
 * Aussprache-Bewertung/Score — das bräuchte ein Server-Sprachmodell, das
 * lokal/browser-only nicht existiert. Das UI sagt das offen, statt eine
 * Bewertung vorzutäuschen. */
export function LexisSprechen({ showToast, sprache }: Props) {
  const [db, update] = useDB();
  const woerter = leseLexis(db).sprachen[sprache]?.woerter ?? [];
  const [wort, setWort] = useState<LexisWort | null>(null);
  const [freitext, setFreitext] = useState("");
  const [nimmtAuf, setNimmtAuf] = useState(false);
  const [aktuelleUrl, setAktuelleUrl] = useState<string | null>(null);
  const [aktuelleId, setAktuelleId] = useState<string | null>(null);
  const [mikroFehler, setMikroFehler] = useState<string | null>(null);
  const rekorderRef = useRef<Rekorder | null>(null);
  const letzteIdRef = useRef<string | undefined>(undefined);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    const w = zufallsWort(woerter, letzteIdRef.current);
    letzteIdRef.current = w?.id;
    setWort(w);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sprache]);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    rekorderRef.current?.abbrechen(); // Unmount während Aufnahme: Mikro nicht heiß lassen
    rekorderRef.current = null;
  }, []);

  const bezug = wort ? wort.wort : freitext.trim();
  const aufnahmen = leseAufnahmen(db).filter((a) => a.bezug === bezug);

  const naechstesWort = () => {
    const w = zufallsWort(woerter, letzteIdRef.current);
    letzteIdRef.current = w?.id;
    setWort(w);
    setAktuelleUrl(null);
    setAktuelleId(null);
  };

  const vorlesen = () => {
    if (!bezug) return;
    sprich(bezug, sprache);
  };

  const aufnahmeStarten = async () => {
    if (!bezug) { showToast("Erst ein Wort wählen oder Text eingeben."); return; }
    setMikroFehler(null);
    try {
      rekorderRef.current = await starteAufnahme();
      setNimmtAuf(true);
    } catch (err) {
      const abgelehnt = err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError");
      setMikroFehler(abgelehnt
        ? "Mikrofon-Zugriff wurde verweigert. Bitte in den Browser-Einstellungen erlauben, um aufzunehmen."
        : "Mikrofon konnte nicht gestartet werden (evtl. schon in Benutzung oder nicht vorhanden).");
    }
  };

  const aufnahmeStoppen = async () => {
    const rek = rekorderRef.current;
    if (!rek) return;
    setNimmtAuf(false);
    const blob = await rek.stop();
    rekorderRef.current = null;
    if (blob.size === 0) { showToast("Aufnahme war leer."); return; }
    try {
      const id = neueAufnahmeId();
      await speichereAufnahme(id, blob);
      update(merkeAufnahme(id, bezug));
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setAktuelleUrl(url);
      setAktuelleId(id);
      showToast("🎙 Aufnahme gespeichert — jetzt abspielen und vergleichen.");
    } catch {
      showToast("⚠️ Aufnahme konnte nicht gespeichert werden (Speicher voll?).");
    }
  };

  const aufnahmeAbbrechen = () => {
    rekorderRef.current?.abbrechen();
    rekorderRef.current = null;
    setNimmtAuf(false);
  };

  const abspielen = async (id: string) => {
    const blob = await ladeAufnahme(id);
    if (!blob) { showToast("Aufnahme nicht mehr gefunden."); return; }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(blob);
    urlRef.current = url;
    setAktuelleUrl(url);
    setAktuelleId(id);
    void new Audio(url).play();
  };

  const loeschen = (id: string) => {
    update(loescheAufnahme(id));
    if (aktuelleId === id) { setAktuelleUrl(null); setAktuelleId(null); }
    showToast("Aufnahme gelöscht.");
  };

  if (!aufnahmeVerfuegbar()) {
    return <p style={{ opacity: 0.7, padding: 20, textAlign: "center" }}>
      Dieser Browser unterstützt keine Mikrofonaufnahme (MediaRecorder-API fehlt).
    </p>;
  }

  return (
    <div style={{ display: "grid", gap: 14, maxWidth: "var(--red-b-schmal)", margin: "0 auto" }}>
      <div className="wow-card" style={{ padding: "10px 14px", fontSize: 12.5, opacity: 0.85 }}>
        ℹ️ Das ist ein reines Selbst-Vergleichs-Werkzeug: du hörst die TTS-Aussprache, nimmst
        dich selbst auf und vergleichst per Ohr. Es gibt <strong>keine automatische
        Aussprache-Bewertung</strong> — das würde ein Sprachmodell auf einem Server brauchen,
        das es hier bewusst nicht gibt (local-first, kein Server).
      </div>

      {woerter.length > 0 && wort && (
        <div className="wow-card" style={{ padding: 16, display: "grid", gap: 8, textAlign: "center" }}>
          <strong style={{ fontSize: 20 }}>{wort.wort}</strong>
          <span style={{ fontSize: 13, opacity: 0.75 }}>{wort.uebers}</span>
          <button onClick={naechstesWort} style={{ fontSize: 12 }}>🔀 Anderes Wort</button>
        </div>
      )}

      <label style={{ fontSize: 12, opacity: 0.75, display: "grid", gap: 4 }}>
        Oder eigenen Satz/Text üben:
        <input value={freitext} onChange={(e) => setFreitext(e.target.value)}
          placeholder="z. B. ein eigener Satz" aria-label="Eigener Übungstext" />
      </label>

      {!bezug ? (
        <p style={{ opacity: 0.7, fontSize: 13, textAlign: "center" }}>
          {woerter.length ? "Wähle oben ein Wort oder trag einen Text ein." : "Noch keine Wörter im Wörterbuch — trag zuerst welche an oder gib hier einen Text ein."}
        </p>
      ) : (
        <div className="wow-card" style={{ padding: 20, display: "grid", gap: 12, textAlign: "center" }}>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button onClick={vorlesen} disabled={!ttsVerfuegbar()} style={{ fontSize: 22 }} aria-label="TTS-Referenz anhören" title="TTS-Referenz anhören">
              🔊
            </button>
            {!nimmtAuf ? (
              <button onClick={() => void aufnahmeStarten()} style={{ fontSize: 22 }} aria-label="Aufnahme starten" title="Aufnahme starten">🎙</button>
            ) : (
              <>
                <button onClick={() => void aufnahmeStoppen()} style={{ fontSize: 22, color: "var(--red-ink-schlecht)" }} aria-label="Aufnahme stoppen" title="Aufnahme stoppen">⏹</button>
                <button onClick={aufnahmeAbbrechen} style={{ fontSize: 13 }}>Abbrechen</button>
              </>
            )}
          </div>
          {!ttsVerfuegbar() && (
            <span style={{ fontSize: 12, opacity: 0.65 }}>Sprachausgabe in diesem Browser nicht verfügbar.</span>
          )}
          {nimmtAuf && <span style={{ fontSize: 13, color: "var(--red-ink-schlecht)" }}>● nimmt auf …</span>}
          {mikroFehler && <span style={{ fontSize: 12.5, color: "var(--red-ink-schlecht)" }}>{mikroFehler}</span>}

          {aktuelleUrl && (
            <div style={{ display: "grid", gap: 6 }}>
              <span style={{ fontSize: 12, opacity: 0.75 }}>Deine letzte Aufnahme:</span>
              <audio controls src={aktuelleUrl} style={{ width: "100%" }} />
            </div>
          )}

          {aufnahmen.length > 0 && (
            <div style={{ display: "grid", gap: 6, textAlign: "left" }}>
              <span style={{ fontSize: 12, opacity: 0.75 }}>Frühere Aufnahmen zu „{bezug}":</span>
              {aufnahmen.map((a) => (
                <div key={a.id} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5 }}>
                  <span style={{ opacity: 0.7, flex: 1 }}>{new Date(a.erstellt).toLocaleString("de-CH")}</span>
                  <button onClick={() => void abspielen(a.id)} aria-label="Abspielen" title="Abspielen">▶</button>
                  <button onClick={() => loeschen(a.id)} aria-label="Löschen" title="Löschen">🗑</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
