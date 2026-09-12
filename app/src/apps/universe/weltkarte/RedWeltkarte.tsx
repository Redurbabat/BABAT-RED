import { useCallback, useEffect, useRef, useState } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { sprache } from "../../../settings/i18n";
import { lesezeichen, istLesezeichen, toggleLesezeichen, letzteOrte, merkeSprung, leseEbenen, speichereEbenen, exportLesezeichen, importLesezeichen } from "./services/OrteService";
import { ladeHerunter } from "../../../utils/portabel";
import { tippDesTages } from "./services/KartenTipps";

/* ============================================================
 * 🌍 RED Welt-Karte 3D — begehbarer 3D-Globus (Team Integrator).
 *
 * Integration der eigenständigen Vanilla/Three.js-PWA „Welt-karte" (7 Sprachen,
 * Zeitreise-Ebenen, Spaziermodus, Wetter). Methode: iFrame-Kapselung, aber
 * SAME-ORIGIN selbst gehostet — die App liegt als statisches Asset unter
 * `public/welt-karte/` und wird beim Build nach `react/welt-karte/` kopiert.
 * Vorteile ggü. externem iFrame: funktioniert offline (eigener Service-Worker),
 * kein zweites Deployment, keine CORS-Hürden, Sprache/Theme per postMessage
 * (siehe `public/welt-karte/js/red-bridge.js`, nicht-invasiv).
 * ============================================================ */

const AKZENT = "#38bdf8";
// Ebenen, die die Welt-Karte standardmäßig anzeigt (an); beim Wiederherstellen nur Abweichungen senden.
const KARTEN_STANDARD: Record<string, boolean> = { cities: true, borders: true, clouds: true };

/** RED-Sprachcode → Welt-Karte-Sprachcode. */
function karteSprache(): string {
  return sprache() === "ku" ? "kmr" : "de";
}

export function RedWeltkarte({ showToast }: {
  showToast: (msg: string) => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<"laden" | "bereit" | "fehler">("laden");
  const [neuLaden, setNeuLaden] = useState(0);
  const [layerAn, setLayerAn] = useState<Record<string, boolean>>(() => leseEbenen({ clouds: true, cities: true, borders: true }));
  const [suchtext, setSuchtext] = useState("");
  const [dunkler, setDunkler] = useState(false); // Nachtmodus: dimmt den Globus per CSS-Filter (nicht-invasiv)
  const [spaziert, setSpaziert] = useState(false);
  const [wetter, setWetter] = useState(true);   // liveWeatherCb ist per Default an
  const [kontrast, setKontrast] = useState(false);
  const [jahreszeit, setJahreszeit] = useState("auto");
  const [qualitaet, setQualitaet] = useState("high");
  const [ton, setTon] = useState(false);
  const [schrift, setSchrift] = useState(100);
  const [lz, setLz] = useState<string[]>([]);
  const [letzte, setLetzte] = useState<string[]>([]);
  const sucheRef = useRef<HTMLInputElement>(null);
  const [tippNr, setTippNr] = useState(() => Math.floor(Date.now() / 86_400_000));
  useEffect(() => { setLz(lesezeichen()); setLetzte(letzteOrte()); }, []);

  // Basis-Pfad respektiert vite `base` (/react/) → /react/welt-karte/index.html.
  const basis = `${import.meta.env.BASE_URL}welt-karte/index.html`;
  const src = `${basis}#l=${karteSprache()}`;

  const sendeAnKarte = useCallback((msg: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    try { win.postMessage(msg, window.location.origin); }
    catch { /* Frame evtl. noch nicht bereit — Brücke sendet red:ready erneut */ }
  }, []);

  const layerRef = useRef(layerAn);
  layerRef.current = layerAn;
  const sendeSprache = useCallback(() => sendeAnKarte({ type: "red:setLang", lang: karteSprache() }), [sendeAnKarte]);
  function springeZu(q: string) { sendeAnKarte({ type: "red:suche", q }); setLetzte(merkeSprung(q)); }
  function toggleLayer(l: string) { const on = !layerAn[l]; setLayerAn((p) => { const n = { ...p, [l]: on }; speichereEbenen(n); return n; }); sendeAnKarte({ type: "red:layer", layer: l, on }); }
  const aktion = (id: string) => sendeAnKarte({ type: "red:aktion", id });
  const schalter = (id: string, on: boolean) => sendeAnKarte({ type: "red:schalter", id, on });

  // Nachrichten der eingebetteten Karte (red:ready) → Ladezustand + Sprach-/Theme-Sync.
  useEffect(() => {
    function onMessage(ev: MessageEvent) {
      if (ev.origin !== window.location.origin) return;
      const d = ev.data as { source?: string; type?: string } | null;
      if (!d || d.source !== "welt-karte") return;
      if (d.type === "red:ready") {
        setStatus("bereit");
        sendeSprache();
        sendeAnKarte({ type: "red:setTheme", theme: "dark" });
        // Gespeicherten Ebenen-Zustand wiederherstellen (nur Abweichungen vom Standard).
        for (const [l, on] of Object.entries(layerRef.current)) {
          if ((KARTEN_STANDARD[l] ?? false) !== on) sendeAnKarte({ type: "red:layer", layer: l, on });
        }
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [sendeSprache, sendeAnKarte]);

  // RED-Sprachwechsel live an die Karte spiegeln.
  useEffect(() => {
    function onLang() { sendeSprache(); }
    window.addEventListener("red-i18n", onLang);
    return () => window.removeEventListener("red-i18n", onLang);
  }, [sendeSprache]);

  // Tastatur-Kürzel: „/" Suche · t Tour · r Reset · n Nachtmodus (nicht in Feldern).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "/") { e.preventDefault(); sucheRef.current?.focus(); }
      else if (e.key === "t") sendeAnKarte({ type: "red:tour" });
      else if (e.key === "r") sendeAnKarte({ type: "red:aktion", id: "reset" });
      else if (e.key === "n") setDunkler((d) => !d);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sendeAnKarte]);

  // Fallback: wenn nach 18 s kein red:ready kam, Fehlerkarte anbieten.
  useEffect(() => {
    setStatus("laden");
    const t = window.setTimeout(() => {
      setStatus((s) => (s === "bereit" ? s : "fehler"));
    }, 18000);
    return () => window.clearTimeout(t);
  }, [neuLaden]);

  function vollbild() {
    const el = iframeRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => showToast("Vollbild nicht möglich"));
  }

  function nochmal() {
    setNeuLaden((n) => n + 1);
    setStatus("laden");
  }

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", minHeight: "60vh" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 10, padding: "2px 2px 0" }}>
        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 22, display: "flex", alignItems: "center", gap: 8 }}>
            🌍 Welt-Karte 3D
          </h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Begehbarer 3D-Globus · 7 Sprachen · Zeitreise · Spaziermodus · offline-fähig
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={vollbild} className="wow-btn" style={btnStil}>⛶ Vollbild</button>
          <a href={basis} target="_blank" rel="noopener noreferrer" className="wow-btn" style={{ ...btnStil, textDecoration: "none" }}>
            ↗ Neuer Tab
          </a>
        </div>
      </div>

      {status === "bereit" && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8, alignItems: "center" }}>
          <form onSubmit={(e) => { e.preventDefault(); const q = suchtext.trim(); if (q) springeZu(q); }}
            style={{ display: "flex", gap: 6, flex: "1 1 240px", minWidth: 0 }}>
            <input ref={sucheRef} value={suchtext} onChange={(e) => setSuchtext(e.target.value)}
              placeholder='Ort suchen („/" fokussiert) …' aria-label="Ort auf der Karte suchen"
              style={{ flex: 1, minWidth: 0, fontSize: 12.5, padding: "6px 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit" }} />
            <button type="submit" className="wow-btn" aria-label="Suchen" title="Suchen" style={{ fontSize: 12, padding: "6px 12px" }}>🔍</button>
            {suchtext.trim() && (
              <button type="button" onClick={() => setLz(toggleLesezeichen(suchtext))} className="wow-chip"
                style={{ cursor: "pointer", fontSize: 12, color: istLesezeichen(suchtext) ? "#eab308" : undefined }} title="Ort als Lesezeichen" aria-label="Ort als Lesezeichen">{istLesezeichen(suchtext) ? "★" : "☆"}</button>
            )}
          </form>
          <span style={{ fontSize: 11.5, opacity: 0.55, width: "100%" }} />
          {lz.length > 0 && (<>
            <span style={{ fontSize: 11.5, opacity: 0.55 }}>★ Lesezeichen:</span>
            {lz.map((o) => (
              <span key={o} className="wow-chip" style={{ display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12 }}>
                <button onClick={() => springeZu(o)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, font: "inherit" }}>{o}</button>
                <button onClick={() => setLz(toggleLesezeichen(o))} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 0, opacity: 0.5 }} title="Lesezeichen entfernen" aria-label="Lesezeichen entfernen">✕</button>
              </span>
            ))}
            <span style={{ fontSize: 11.5, opacity: 0.55, width: "100%" }} />
          </>)}
          {letzte.length > 0 && (<>
            <span style={{ fontSize: 11.5, opacity: 0.55 }}>🕘 Zuletzt:</span>
            {letzte.map((o) => (
              <button key={o} onClick={() => springeZu(o)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12, opacity: 0.8 }}>{o}</button>
            ))}
            <span style={{ fontSize: 11.5, opacity: 0.55, width: "100%" }} />
          </>)}
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>Sprung zu:</span>
          {["Hewlêr", "Amed", "Silêmanî", "Wan", "Kobanê", "Mahabad", "Zürich"].map((o) => (
            <button key={o} onClick={() => springeZu(o)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }}>{o}</button>
          ))}
          <button onClick={() => { const orte = ["Hewlêr", "Amed", "Silêmanî", "Wan", "Kobanê", "Mahabad", "Zürich", "Tokyo", "Kairo", "Rio", "Reykjavik"]; springeZu(orte[Math.floor(Math.random() * orte.length)]); }}
            className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} title="Zufälliger Ort" aria-label="Zufälliger Ort">🎲</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8 }}>Stätten:</span>
          {["Göbekli Tepe", "Lalisch", "Bisotun", "Shanidar", "Halabdscha"].map((o) => (
            <button key={o} onClick={() => springeZu(o)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }}>{o}</button>
          ))}
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8 }}>Weltstädte:</span>
          {["London", "Tokyo", "Kairo", "New York", "Istanbul", "Rio"].map((o) => (
            <button key={o} onClick={() => springeZu(o)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }}>{o}</button>
          ))}
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8 }}>Sprache:</span>
          {[["de", "DE"], ["kmr", "KMR"], ["ckb", "CKB"], ["en", "EN"], ["tr", "TR"], ["ar", "AR"], ["fa", "FA"]].map(([lc, label]) => (
            <button key={lc} onClick={() => sendeAnKarte({ type: "red:setLang", lang: lc })} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>{label}</button>
          ))}
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8, width: "100%" }} />
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>Ebenen:</span>
          {[["pois", "Stätten"], ["cities", "Städte"], ["languages", "Sprachen"], ["borders", "Grenzen"], ["flights", "Flüge"], ["traderoutes", "Handelsrouten"], ["kurdistanCultural", "Kulturregion"], ["kri", "Autonome Region"], ["clouds", "Wolken"]].map(([l, label]) => (
            <button key={l} onClick={() => toggleLayer(l)} className="wow-chip"
              style={{ cursor: "pointer", fontSize: 11, background: layerAn[l] ? `${AKZENT}33` : undefined }}>{label}</button>
          ))}
          <button onClick={() => { const ids = ["pois", "cities", "languages", "borders", "flights", "traderoutes", "kurdistanCultural", "kri", "clouds"]; for (const l of ids) if (layerAn[l]) toggleLayer(l); }}
            className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Alle Ebenen ausblenden">🚫 alle aus</button>
          <button onClick={() => sendeAnKarte({ type: "red:tour" })} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>🎬 Tour</button>
          <button onClick={() => setDunkler((d) => !d)} className="wow-chip"
            style={{ cursor: "pointer", fontSize: 11, background: dunkler ? `${AKZENT}33` : undefined }} title="Nachtmodus — Globus abdunkeln">{dunkler ? "🌙 Nacht an" : "🌙 Nachtmodus"}</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8, width: "100%" }} />
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>⏳ Zeitreise:</span>
          {[["off", "Aus"], ["medes", "Mederreich"], ["principalities", "Fürstentümer"], ["mahabad", "Mahabad 1946"], ["kri-today", "KRI heute"]].map(([p, label]) => (
            <button key={p} onClick={() => sendeAnKarte({ type: "red:history", periode: p })} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>{label}</button>
          ))}

          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8, width: "100%" }} />
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>Ansicht:</span>
          <button onClick={() => aktion("reset")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Kamera zurücksetzen">⟲ Zurücksetzen</button>
          <button onClick={() => { const on = !spaziert; setSpaziert(on); aktion(on ? "walk" : "exitwalk"); }} className="wow-chip"
            style={{ cursor: "pointer", fontSize: 11, background: spaziert ? `${AKZENT}33` : undefined }} title="Spaziermodus am Boden">🚶 {spaziert ? "Spaziergang beenden" : "Spaziermodus"}</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 6 }}>Reise:</span>
          {[["boat", "🚤 Boot"], ["vehicle", "🚗 Fahrzeug"], ["drone", "🛸 Drohne"]].map(([id, label]) => (
            <button key={id} onClick={() => aktion(id)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>{label}</button>
          ))}

          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8, width: "100%" }} />
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>🕑 Tageszeit:</span>
          {[["Morgen", 7], ["Mittag", 12], ["Abend", 19], ["Nacht", 23]].map(([label, wert]) => (
            <button key={label} onClick={() => sendeAnKarte({ type: "red:regler", id: "time", wert })} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>{label}</button>
          ))}
          <button onClick={() => schalter("timeauto", true)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Automatischer Tag-/Nachtverlauf">⏱ Auto</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 6 }}>🍂 Jahreszeit:</span>
          {[["auto", "Auto"], ["spring", "Frühling"], ["summer", "Sommer"], ["autumn", "Herbst"], ["winter", "Winter"]].map(([id, label]) => (
            <button key={id} onClick={() => { setJahreszeit(id); sendeAnKarte({ type: "red:wahl", id: "season", wert: id }); }} className="wow-chip"
              style={{ cursor: "pointer", fontSize: 11, background: jahreszeit === id ? `${AKZENT}33` : undefined }}>{label}</button>
          ))}

          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8, width: "100%" }} />
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>Extras:</span>
          <button onClick={() => { ladeHerunter("welt-karte-lesezeichen.json", exportLesezeichen(), "application/json"); }} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Lesezeichen als JSON">⤓ Lesez.</button>
          <label className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Lesezeichen importieren">⤒ Import
            <input type="file" accept="application/json" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setLz(importLesezeichen(String(r.result))); showToast("Lesezeichen importiert"); }; r.readAsText(f); e.target.value = ""; }} />
          </label>
          <button onClick={() => aktion("measure")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Entfernung messen">📏 Messen</button>
          <button onClick={() => aktion("readaloud")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Ort-Infos vorlesen">🔊 Vorlesen</button>
          <button onClick={() => aktion("culturequiz")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Kultur-Quiz">🧩 Kultur-Quiz</button>
          <button onClick={() => { const on = !wetter; setWetter(on); schalter("weather", on); }} className="wow-chip"
            style={{ cursor: "pointer", fontSize: 11, background: wetter ? `${AKZENT}33` : undefined }} title="Live-Wetter (braucht Internet)">🌦 Live-Wetter</button>
          <button onClick={() => { const on = !kontrast; setKontrast(on); schalter("contrast", on); }} className="wow-chip"
            style={{ cursor: "pointer", fontSize: 11, background: kontrast ? `${AKZENT}33` : undefined }} title="Hoher Kontrast (Barrierefreiheit)">◐ Kontrast</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 6 }}>Qualität:</span>
          {[["low", "Niedrig"], ["medium", "Mittel"], ["high", "Hoch"]].map(([id, label]) => (
            <button key={id} onClick={() => { setQualitaet(id); sendeAnKarte({ type: "red:wahl", id: "quality", wert: id }); }} className="wow-chip"
              style={{ cursor: "pointer", fontSize: 11, background: qualitaet === id ? `${AKZENT}33` : undefined }}>{label}</button>
          ))}

          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 8, width: "100%" }} />
          <span style={{ fontSize: 11.5, opacity: 0.55 }}>Werkzeuge:</span>
          <button onClick={() => aktion("route")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Route zwischen zwei Orten planen">🧭 Route</button>
          <button onClick={() => aktion("photo")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Foto/Screenshot der Ansicht">📷 Foto</button>
          <button onClick={() => aktion("sources")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Quellen &amp; Daten">📚 Quellen</button>
          <button onClick={() => aktion("third")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Kamera aus der dritten Person">🎥 3. Person</button>
          <button onClick={() => { const on = !ton; setTon(on); schalter("sound", on); }} className="wow-chip"
            style={{ cursor: "pointer", fontSize: 11, background: ton ? `${AKZENT}33` : undefined }} title="Umgebungston an/aus">🔉 Ton</button>
          <span style={{ fontSize: 11.5, opacity: 0.55, marginLeft: 6 }}>🔤 Schrift:</span>
          <button onClick={() => { const w = Math.max(90, schrift - 10); setSchrift(w); sendeAnKarte({ type: "red:regler", id: "font", wert: w }); }} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Kleiner" aria-label="Kleiner">A−</button>
          <button onClick={() => { const w = Math.min(135, schrift + 10); setSchrift(w); sendeAnKarte({ type: "red:regler", id: "font", wert: w }); }} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Größer" aria-label="Größer">A+</button>
        </div>
      )}

      <div style={{
        position: "relative",
        borderRadius: 16,
        overflow: "hidden",
        border: `1px solid ${AKZENT}33`,
        background: "#060a12",
        height: "clamp(440px, calc(100dvh - 168px), 1100px)",
      }}>
        <iframe
          key={neuLaden}
          ref={iframeRef}
          src={src}
          title="Welt-Karte 3D"
          onLoad={() => setStatus((s) => (s === "fehler" ? s : "bereit"))}
          onError={() => setStatus("fehler")}
          allow="fullscreen; microphone; autoplay; clipboard-write; accelerometer; gyroscope"
          style={{ width: "100%", height: "100%", border: 0, display: "block", filter: dunkler ? "brightness(0.62) saturate(0.9)" : undefined, transition: "filter 300ms" }}
        />

        {status === "laden" && (
          <div style={overlayStil}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 30, marginBottom: 8 }}>🌍</div>
              <div style={{ opacity: 0.8 }}>Welt wird geladen …</div>
            </div>
          </div>
        )}

        {status === "fehler" && (
          <div style={overlayStil}>
            <div style={{ textAlign: "center", maxWidth: 380, padding: 16 }}>
              <div style={{ fontSize: 30, marginBottom: 8 }}>🛰</div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Karte lädt langsam oder ist offline</div>
              <div style={{ fontSize: 13, opacity: 0.7, marginBottom: 14 }}>
                Der Globus wird lokal ausgeliefert und funktioniert offline. Falls er hängt,
                lade neu oder öffne ihn in einem eigenen Tab.
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                <button onClick={nochmal} className="wow-btn" style={btnStil}>↻ Erneut versuchen</button>
                <a href={basis} target="_blank" rel="noopener noreferrer" className="wow-btn" style={{ ...btnStil, textDecoration: "none" }}>
                  ↗ Neuer Tab
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, opacity: 0.75, marginTop: 8, padding: "8px 10px", borderRadius: 10, background: `${AKZENT}12`, border: `1px solid ${AKZENT}22` }}>
        <span>💡</span>
        <span style={{ flex: 1 }}>{tippDesTages(tippNr)}</span>
        <button onClick={() => setTippNr((n) => n + 1)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Nächster Tipp" aria-label="Nächster Tipp">🔀</button>
      </div>
      <div style={{ fontSize: 11.5, opacity: 0.5, marginTop: 8, padding: "0 2px" }}>
        Eigenständige App, same-origin eingebettet. Kürzel: „/" Suche · t Tour · r Zurücksetzen · n Nachtmodus.
        Externe Ebenen (Wetter/Gelände) brauchen Internet; der Globus selbst läuft offline.
      </div>
    </div>
  );
}

const btnStil: React.CSSProperties = {
  fontSize: 13, padding: "7px 12px", borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)",
  color: "inherit", cursor: "pointer",
};

const overlayStil: React.CSSProperties = {
  position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
  // Die Auflage über der Karte bleibt bewusst dunkel — die Karte darunter ist
  // es auch. Dann muss die Schrift darauf hell sein, in beiden Themen.
  background: "rgba(6,10,18,0.86)", color: "#eee8dc", backdropFilter: "blur(2px)", zIndex: 2,
};
