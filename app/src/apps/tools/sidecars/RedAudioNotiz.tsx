import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { sidecarConfig } from "./services/SidecarService";
import { transkribiere } from "./services/AudioNotizService";
import { neueNotiz } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🎙 RED Audio-Notiz (Blueprint BRN-009) — Sprachnotiz aufnehmen
 * oder Audio-Datei laden → Whisper-Sidecar transkribiert →
 * Vorschau → als Notiz speichern. Audio geht NUR an den eigenen
 * Server; ohne Sidecar ehrlicher Hinweis (Muster RedCrawl).
 * ============================================================ */

export function RedAudioNotiz({ showToast, onNavigate }: {
  showToast: (m: string) => void;
  onNavigate: (t: TabId) => void;
}) {
  const [db, update] = useDB();
  const [laeuft, setLaeuft] = useState(false);      // Aufnahme aktiv
  const [beschaeftigt, setBeschaeftigt] = useState(false);
  const [transkript, setTranskript] = useState("");
  const [quelle, setQuelle] = useState("");
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Unmount-Wächter: laufende Aufnahme stoppen, sonst bleibt das Mikrofon heiß.
  useEffect(() => () => {
    const r = recRef.current;
    if (r && r.state !== "inactive") {
      r.ondataavailable = null;
      r.onstop = null; // kein verarbeite()/setState nach Unmount
      r.stream.getTracks().forEach((t) => t.stop());
      try { r.stop(); } catch { /* schon gestoppt */ }
    }
  }, []);
  const verbunden = !!sidecarConfig(db, "whisper").url;
  // 🌍 500er #413: Sprachwahl (auto/ku/de/tr), geräte-lokal gemerkt.
  const [sprache, setSprache] = useState(() => localStorage.getItem("redOs.whisperSprache") ?? "auto");

  const verarbeite = async (blob: Blob, name: string) => {
    setBeschaeftigt(true);
    try {
      const text = await transkribiere(db, blob, name, sprache);
      setTranskript(text);
      setQuelle(name);
      showToast("Transkription fertig 🎙");
    } catch (e) {
      showToast(String(e instanceof Error ? e.message : e).slice(0, 120));
    } finally {
      setBeschaeftigt(false);
    }
  };

  const starteAufnahme = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void verarbeite(new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" }), "aufnahme.webm");
      };
      rec.start();
      recRef.current = rec;
      setLaeuft(true);
    } catch {
      showToast("Mikrofon-Zugriff verweigert oder nicht verfügbar.");
    }
  };

  const speichern = () => {
    const datum = new Date().toISOString().slice(0, 10);
    const { mutator } = neueNotiz(`Audio-Notiz ${datum}`, "inbox", `#audio (${quelle})\n\n${transkript}`);
    update(mutator);
    showToast("Als Notiz gespeichert 🧠");
    setTranskript(""); setQuelle("");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#e0404d" />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="🎙 RED Audio-Notiz"
          untertitel="Sprechen oder Audio laden → Text → Notiz. Audio geht NUR an deinen eigenen Whisper-Server."
          hilfe="Nimm eine Sprachnotiz direkt im Browser auf oder lade eine Audio-Datei. Dein selbst gehosteter Whisper-Sidecar wandelt sie in Text um — nichts davon geht an eine Cloud-KI. Das Transkript kannst du prüfen und als Wissens-Notiz speichern." />

        {!verbunden ? (
          <div className="wow-card" style={{ padding: 16, fontSize: 13 }}>
            🎙 Whisper ist nicht verbunden. Richte den Sidecar zuerst ein:{" "}
            <code style={{ fontSize: 11.5 }}>docker run -d -p 9000:9000 -e ASR_MODEL=small onerahmet/openai-whisper-asr-webservice:latest</code>
            <div style={{ marginTop: 10 }}>
              <button className="wow-btn" onClick={() => onNavigate("sidecars")}>🔌 Zum Sidecars-Panel</button>
            </div>
          </div>
        ) : (
          <>
            <div className="wow-card" style={{ padding: 16, marginBottom: 12, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {!laeuft ? (
                <button className="wow-btn" onClick={starteAufnahme} disabled={beschaeftigt}>🔴 Aufnahme starten</button>
              ) : (
                <button className="wow-btn" style={{ borderColor: "#f87171", color: "var(--red-ink-schlecht)" }}
                  onClick={() => { recRef.current?.stop(); setLaeuft(false); }}>⏹ Stopp &amp; transkribieren</button>
              )}
              <label className="wow-btn" style={{ cursor: "pointer" }}>
                📂 Audio-Datei
                <input type="file" accept="audio/*" style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f) void verarbeite(f, f.name);
                  }} />
              </label>
              {/* 🌍 500er #413: Sprachwahl fürs Transkribieren */}
              <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                🌍
                <select value={sprache} aria-label="Transkriptions-Sprache"
                  onChange={(e) => {
                    setSprache(e.target.value);
                    try { localStorage.setItem("redOs.whisperSprache", e.target.value); } catch { /* egal */ }
                  }}
                  style={{ width: "auto", fontSize: 12 }}>
                  <option value="auto">Auto-Erkennung</option>
                  <option value="ku">Kurdî (ku)</option>
                  <option value="de">Deutsch (de)</option>
                  <option value="tr">Türkçe (tr)</option>
                </select>
              </label>
              {beschaeftigt && <span style={{ fontSize: 12.5, opacity: 0.7 }}>⏳ Whisper transkribiert …</span>}
              {laeuft && <span style={{ fontSize: 12.5, color: "var(--red-ink-schlecht)" }}>● Aufnahme läuft …</span>}
            </div>

            {transkript && (
              <div className="wow-card" style={{ padding: 14 }}>
                <b style={{ fontSize: 12.5 }}>📝 Transkript ({quelle})</b>
                <textarea rows={8} value={transkript} onChange={(e) => setTranskript(e.target.value)}
                  aria-label="Transkript" style={{ width: "100%", marginTop: 8 }} />
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <button className="wow-btn" onClick={speichern}>🧠 Als Notiz speichern</button>
                  <button className="wow-btn" onClick={() => { setTranskript(""); setQuelle(""); }}>Verwerfen</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
