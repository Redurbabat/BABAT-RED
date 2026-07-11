import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { ladeJsonHerunter, ladeHerunter } from "../../../utils/portabel";
import type { TabId } from "../../../app/redOsSpaces";
import {
  leseFehlerLog, leereFehlerLog, konsolenFangAn, setzeKonsolenFang, type FehlerEintrag,
} from "../fehlerlog/services/FehlerLogService";
import { leseZuletztTabs, tabNutzungDieseWoche } from "../../../app/zuletztTabs";
import { leseTabPerf } from "../../../app/tabPerf";
import { warAbsturz, quittiereAbsturz } from "../../../app/crashWacht";
import { logEreignis, leseEreignisse, leereEreignisse, type SystemEreignis } from "./services/systemEreignisse";
import { alleTabsMitMeta, DOMAINS } from "../../../registry/navigationRegistry";
import { soundStatus, subscribe as subscribeSound, type SoundStatus } from "../../home/music/services/SoundEngine";
import { fpsOverlayAn, setzeFpsOverlay } from "./services/fpsOverlay";
import {
  sicherheitsCheck, datenschutzStatus, apiEndpunkte, testeErreichbar,
  type Erreichbar,
} from "./services/SicherheitService";
import {
  leseSpeicher, leseLadeZeiten, leseNetz, leseAkku, leseGeraet, leseCaches, leereCaches,
  modulAmpeln, pruefeIntegritaet, repariereIntegritaet, systemCheck, baueReport,
  merkeCheck, leseCheckVerlauf, probeSpeicher, wachstumKB, reportUebersicht,
  type SpeicherInfo, type AkkuInfo, type NetzInfo, type Ampel, type SystemBericht,
  type CheckVerlaufEintrag, type SpeicherProbe,
} from "./services/SystemDiagnose";

/* ============================================================
 * 📊 RED System (Team Control — Seite B) — Live-Diagnose-Cockpit.
 * FPS, Speicher, Ladezeiten, Netz, Akku · Modul-Ampeln · Fehler-Log ·
 * „Was läuft gerade" · Ein-Klick-Systemcheck · Report-Export · Werkzeuge.
 * Alles LOKAL gemessen, kein externer Dienst, keine KI, kein neuer State.
 * ============================================================ */

const AMPEL_FARBE: Record<Ampel, string> = { gruen: "#34d399", gelb: "#fbbf24", rot: "#f87171" };
const AMPEL_ICO: Record<Ampel, string> = { gruen: "🟢", gelb: "🟡", rot: "🔴" };
const mb = (b: number) => (b / 1048576).toFixed(2) + " MB";

/** Misst die Bildrate live über requestAnimationFrame (1 Wert/Sekunde, 60er-Ring). */
function useFps() {
  const [fps, setFps] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [jank, setJank] = useState(0);
  useEffect(() => {
    let raf = 0, frames = 0, last = performance.now(), lastFrame = last, jankCount = 0, stop = false;
    const loop = (t: number) => {
      frames++;
      if (t - lastFrame > 50) jankCount++; // Frame >50 ms = spürbarer Ruckler
      lastFrame = t;
      if (t - last >= 1000) {
        const f = Math.round((frames * 1000) / (t - last));
        setFps(f);
        setHistory((h) => [...h, f].slice(-60));
        setJank(jankCount);
        frames = 0; last = t;
      }
      if (!stop) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { stop = true; cancelAnimationFrame(raf); };
  }, []);
  return { fps, history, jank };
}

export function RedSystem({ showToast, navigate }: { showToast: (m: string) => void; navigate?: (t: TabId) => void }) {
  const [db, update] = useDB();
  const { fps, history, jank } = useFps();
  const [repArm, setRepArm] = useState(false); // #54: 2-Klick-Bestätigung für Reparatur

  const [speicher, setSpeicher] = useState<SpeicherInfo | null>(null);
  const [akku, setAkku] = useState<AkkuInfo | null>(null);
  const [netz, setNetz] = useState<NetzInfo>(() => leseNetz());
  const [caches, setCaches] = useState<{ namen: string[]; sw: boolean } | null>(null);
  const [bericht, setBericht] = useState<SystemBericht | null>(null);
  const [pruefe, setPruefe] = useState(false);
  const [sound, setSound] = useState<SoundStatus>(() => soundStatus());
  const [konsole, setKonsole] = useState(() => konsolenFangAn());
  const [fehler, setFehler] = useState<FehlerEintrag[]>(() => leseFehlerLog());
  const [bench, setBench] = useState<number | null>(null);
  const [verlauf, setVerlauf] = useState<CheckVerlaufEintrag[]>(() => leseCheckVerlauf());
  const [overlay, setOverlay] = useState(() => fpsOverlayAn());
  const [wachstum, setWachstum] = useState<SpeicherProbe[]>([]);
  const [apiStatus, setApiStatus] = useState<Record<string, Erreichbar>>({});
  const [hilfeOffen, setHilfeOffen] = useState(() => { try { return localStorage.getItem("redOs.systemHilfe") !== "0"; } catch { return true; } });
  const [wartungWeg, setWartungWeg] = useState(() => { try { return sessionStorage.getItem("redOs.wartungWeg") === "1"; } catch { return false; } });
  const [absturz, setAbsturz] = useState<string | null>(() => warAbsturz()); // #53
  const [ereignisse, setEreignisse] = useState<SystemEreignis[]>(() => leseEreignisse()); // #73
  const merkeEreignis = (t: string) => { logEreignis(t); setEreignisse(leseEreignisse()); };

  const geraet = useMemo(() => leseGeraet(), []);
  const ladezeit = useMemo(() => leseLadeZeiten(), []);
  const ampeln = useMemo(() => modulAmpeln(db), [db]);
  const integritaet = useMemo(() => pruefeIntegritaet(db), [db]);
  const sicherheit = useMemo(() => sicherheitsCheck(db), [db]);
  const datenschutz = useMemo(() => datenschutzStatus(), []);
  const endpunkte = useMemo(() => apiEndpunkte(db), [db]);

  // Deeplink in eine Settings-Kategorie (#16): Sprungmarke setzen, dann navigieren.
  const springeZu = (tab: TabId, jumpKat?: string) => {
    if (jumpKat) { try { sessionStorage.setItem("redSettings.jumpKat", jumpKat); } catch { /* egal */ } }
    navigate?.(tab);
  };
  async function testeApi() {
    const start: Record<string, Erreichbar> = {};
    for (const e of endpunkte) start[e.id] = "test";
    setApiStatus(start);
    for (const e of endpunkte) {
      const r = await testeErreichbar(e.url);
      setApiStatus((s) => ({ ...s, [e.id]: r }));
    }
  }

  // Speicher/Akku/Caches laden + Netz-/Sound-Abos + 5-s-Refresh für Live-Zahlen.
  useEffect(() => {
    let aktiv = true;
    leseSpeicher().then((s) => aktiv && setSpeicher(s));
    leseAkku().then((a) => aktiv && setAkku(a));
    leseCaches().then((c) => aktiv && setCaches(c));
    setWachstum(probeSpeicher()); // #63: heutige DB-Größe als Tagesprobe festhalten
    // #73: unerwartetes Ende einmalig als Ereignis vermerken (Session-Guard)
    try {
      if (warAbsturz() && sessionStorage.getItem("redOs.crashLogged") !== "1") {
        sessionStorage.setItem("redOs.crashLogged", "1");
        merkeEreignis("🛟 Unerwartetes Ende der vorigen Sitzung erkannt");
      }
    } catch { /* egal */ }
    const onNetz = () => setNetz(leseNetz());
    window.addEventListener("online", onNetz);
    window.addEventListener("offline", onNetz);
    const unsub = subscribeSound(setSound);
    const iv = window.setInterval(() => {
      if (!aktiv) return;
      leseSpeicher().then((s) => aktiv && setSpeicher(s));
      setFehler(leseFehlerLog());
    }, 5000);
    return () => { aktiv = false; window.removeEventListener("online", onNetz); window.removeEventListener("offline", onNetz); unsub(); clearInterval(iv); };
  }, []);

  async function runCheck(still = false) {
    setPruefe(true);
    const b = await systemCheck(db, fps);
    setBericht(b);
    setVerlauf(merkeCheck(b));
    setPruefe(false);
    if (!still) { merkeEreignis(`Systemcheck: ${b.kurz} (Score ${b.score})`); showToast(`✅ Systemcheck: ${b.kurz}`); }
  }

  // #55: beim Öffnen einmal still prüfen, damit der Health-Score sofort steht.
  useEffect(() => {
    const id = window.setTimeout(() => void runCheck(true), 1300); // FPS erst messen lassen
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function exportReport() {
    const r = await baueReport(db, fps);
    ladeJsonHerunter("red-system-report.json", r);
    showToast("📄 Report exportiert");
  }
  function benchmark() {
    // Kleiner Render-Benchmark: wie viele einfache Canvas-Operationen in 120 ms?
    const c = document.createElement("canvas"); c.width = 300; c.height = 200;
    const ctx = c.getContext("2d"); if (!ctx) { showToast("Canvas nicht verfügbar"); return; }
    const start = performance.now(); let ops = 0;
    while (performance.now() - start < 120) {
      ctx.clearRect(0, 0, 300, 200);
      ctx.beginPath();
      ctx.arc(150 + (ops % 30), 100, 40, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${ops % 360},70%,60%)`;
      ctx.fill();
      ops++;
    }
    const proMs = Math.round(ops / (performance.now() - start));
    setBench(proMs);
    showToast(`⚡ Benchmark: ${proMs} Zeichnungen/ms`);
  }
  async function cacheLeeren() {
    const n = await leereCaches();
    setCaches(await leseCaches());
    merkeEreignis(`Cache geleert (${n})`);
    showToast(n ? `🧹 ${n} Cache(s) geleert — Seite neu laden` : "Kein Cache zu leeren");
  }

  const dbMB = speicher ? speicher.dbBytes / 1048576 : 0;
  const dbAmpel: Ampel = dbMB > 3.5 ? "rot" : dbMB > 2 ? "gelb" : "gruen";
  const fpsFarbe = fps >= 50 ? "#34d399" : fps >= 30 ? "#fbbf24" : "#f87171";
  const letzteTabs = leseZuletztTabs().slice(0, 6); // via 5-s-Refresh aktuell gehalten
  const ops = db.redOs?.ops;
  const conductor = db.redOs?.conductor;
  const letzterTick = conductor?.ticks?.[0];

  // #56 Trend: aktueller Score vs. vorheriger Check
  const trend = bericht && verlauf.length >= 2 ? bericht.score - verlauf[1].score : null;
  // #78 Modul-Nutzung diese Woche (Top 5) — via 5-s-Refresh aktuell gehalten
  const meta = alleTabsMitMeta();
  const nutzung = Object.entries(tabNutzungDieseWoche())
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([tab, n]) => ({ tab, n, label: meta[tab as TabId]?.label ?? tab, ico: meta[tab as TabId]?.icon ?? "•" }));
  const scoreFarbe = (v: number) => (v >= 80 ? "#34d399" : v >= 55 ? "#fbbf24" : "#f87171");
  // #64 Sitzungsdauer seit Seitenaufruf (performance.now = ms seit Load) — via 5-s-Refresh live
  const sitzungMin = Math.floor(performance.now() / 60000);
  const sitzungStr = sitzungMin >= 60 ? `${Math.floor(sitzungMin / 60)} h ${sitzungMin % 60} min` : `${sitzungMin} min`;
  // #82 Fehler-Häufigkeit der letzten 7 Tage (lokale Tagesgrenze) aus dem Fehler-Log
  const fehlerTrend = (() => {
    const tage: { tag: string; n: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      tage.push({ tag: key, n: 0 });
    }
    const idx = new Map(tage.map((t, i) => [t.tag, i] as const));
    for (const f of fehler) {
      const d = new Date(f.zeit);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const i = idx.get(key); if (i !== undefined) tage[i].n++;
    }
    return tage;
  })();
  // #79/#80 Tages-/Wochen-Report
  const report = reportUebersicht(verlauf);
  const gewachsen = wachstumKB(wachstum);
  // #52 Leak-Frühwarnung: die letzten 3 Tagesproben streng steigend + spürbares Plus
  const stetigSteigend = wachstum.length >= 3
    && wachstum.slice(-3).every((p, i, a) => i === 0 || p.dbKB > a[i - 1].dbKB)
    && (wachstum[wachstum.length - 1].dbKB - wachstum[wachstum.length - 3].dbKB) > 150;
  // #77 selten genutzte, sichtbare Module (diese Woche 0 Aufrufe) — via 5-s-Refresh aktuell
  const nutzWoche = tabNutzungDieseWoche();
  const inaktiv = DOMAINS.flatMap((d) => d.module.filter((m) => !m.versteckt)).filter((m) => !nutzWoche[m.tab]).slice(0, 8);
  // #48 langsamste Bereiche (Ø Umschaltzeit)
  const langsam = Object.entries(leseTabPerf())
    .map(([tab, p]) => ({ tab, ms: p.ms, max: p.max, n: p.n, label: meta[tab as TabId]?.label ?? tab, ico: meta[tab as TabId]?.icon ?? "•" }))
    .sort((a, b) => b.ms - a.ms).slice(0, 6);
  // #74 Wartungs-Erinnerung (Backup fällig / DB kritisch)
  const lbAlter = db.settings?.lastBackup ? (Date.now() - Date.parse(db.settings.lastBackup)) / 86_400_000 : Infinity;
  const dbKritisch = speicher ? speicher.dbBytes / 1048576 > 3.5 : false;
  const wartungNoetig = !wartungWeg && (!Number.isFinite(lbAlter) || lbAlter >= 7 || dbKritisch);

  async function kopiereSupport() {
    const r = await baueReport(db, fps);
    const g = leseGeraet();
    const txt = [
      "RED System-Report", new Date().toLocaleString("de-CH"),
      `Health-Score: ${bericht?.score ?? "–"}/100 (${bericht?.kurz ?? "kein Check"})`,
      `FPS: ${fps} · Gerät: ${g.browser}/${g.os}${g.kerne ? " · " + g.kerne + " Kerne" : ""}`,
      `DB: ${(((r.speicher as SpeicherInfo).dbBytes) / 1048576).toFixed(2)} MB · Fehler(24h/gesamt): ${(bericht?.zeilen.find((z) => z.text.includes("Fehler")) ? "s. Check" : "0")}/${leseFehlerLog().length}`,
      `Module rot: ${ampeln.filter((m) => m.ampel === "rot").map((m) => m.label).join(", ") || "keine"}`,
      `Integrität: ${integritaet.length ? integritaet.map((f) => f.text + " " + f.anzahl).join("; ") : "sauber"}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(txt);
      showToast("📸 Support-Text in die Zwischenablage kopiert");
    } catch {
      ladeHerunter("red-system-kurzreport.txt", txt, "text/plain");
      showToast("📸 Support-Text als Datei gespeichert");
    }
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#38bdf8" />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 28px" }}>

        {/* Kopf + Ein-Klick-Check */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>📊 System-Diagnose</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>Was läuft, wo hakt's — alles live &amp; lokal gemessen.</div>
          </div>
          <button className="wow-btn primary" data-e2e="system-check" onClick={() => runCheck()} disabled={pruefe}>
            {pruefe ? "⏳ Prüfe…" : "🩺 System prüfen"}
          </button>
        </div>

        {/* #53 Crash-Recovery-Hinweis — ruhig, beruhigend (local-first) */}
        {absturz && (
          <div className="wow-card" data-e2e="crash-hinweis" style={{ padding: "10px 12px", marginBottom: 12, borderLeft: "3px solid #38bdf8", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12.5 }}>
              🛟 Die App wurde zuletzt unerwartet beendet ({new Date(absturz).toLocaleString("de-CH")}). <b>Deine Daten sind sicher</b> — RED speichert lokal nach jeder Änderung.
            </span>
            <button className="wow-chip" data-e2e="crash-quittieren" onClick={() => { quittiereAbsturz(); setAbsturz(null); }}>Alles klar</button>
          </div>
        )}

        {/* #74 Wartungs-Erinnerung */}
        {wartungNoetig && (
          <div className="wow-card" data-e2e="wartung-banner" style={{ padding: "10px 12px", marginBottom: 12, borderLeft: "3px solid #fbbf24", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12.5 }}>
              🛟 <b>Wartung fällig:</b> {dbKritisch ? "Datenbank fast voll." : !Number.isFinite(lbAlter) ? "Noch nie gesichert." : `Letztes Backup vor ${Math.round(lbAlter)} Tagen.`} Jetzt ein Backup machen.
            </span>
            <span style={{ display: "flex", gap: 6 }}>
              <button className="wow-chip" onClick={() => { try { sessionStorage.setItem("redSettings.jumpKat", "daten"); } catch { /* egal */ } navigate?.("kontrolle"); }}>💾 Sichern →</button>
              <button className="wow-chip" onClick={() => { try { sessionStorage.setItem("redOs.wartungWeg", "1"); } catch { /* egal */ } setWartungWeg(true); }}>Später</button>
            </span>
          </div>
        )}

        {/* #99 Onboarding-Legende */}
        <div className="wow-card" style={{ padding: "10px 12px", marginBottom: 12 }} data-e2e="hilfe-legende">
          <button onClick={() => { const v = !hilfeOffen; setHilfeOffen(v); try { localStorage.setItem("redOs.systemHilfe", v ? "1" : "0"); } catch { /* egal */ } }}
            style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 13, fontWeight: 700, padding: 0 }}>
            ❔ So liest du dein System {hilfeOffen ? "▲" : "▼"}
          </button>
          {hilfeOffen && (
            <div style={{ marginTop: 8, fontSize: 12, opacity: 0.82, display: "flex", flexDirection: "column", gap: 4 }}>
              <div>🟢 alles ok · 🟡 kleine Warnung (kein Grund zur Sorge) · 🔴 sollte behoben werden.</div>
              <div><b>Health-Score</b> fasst alle Checks zu einer Zahl 0–100 zusammen — je höher, desto gesünder.</div>
              <div><b>FPS</b> = Bilder pro Sekunde: 50+ ist flüssig, unter 30 ruckelt es → Animation/3D reduzieren.</div>
              <div><b>Modul-Ampel</b> zeigt je Bereich, ob Daten da sind. <b>„System prüfen"</b> macht den Rundum-Check.</div>
            </div>
          )}
        </div>

        {/* Check-Ergebnis + Health-Score */}
        {bericht && (
          <div className="wow-card" data-e2e="check-ergebnis" style={{ padding: 14, marginBottom: 12, borderLeft: `3px solid ${bericht.rot ? "#f87171" : bericht.gelb ? "#fbbf24" : "#34d399"}` }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ position: "relative", flexShrink: 0 }} data-e2e="health-score">
                <GlowRing value={bericht.score} max={100} size={104} color={scoreFarbe(bericht.score)}
                  label="health" sub="Health" />
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                  <b style={{ fontSize: 26, color: scoreFarbe(bericht.score) }}>{bericht.score}</b>
                  <small style={{ fontSize: 10, opacity: 0.6 }}>/ 100</small>
                </div>
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <b style={{ fontSize: 14 }}>{bericht.rot ? "🔴" : bericht.gelb ? "🟡" : "🟢"} {bericht.kurz}</b>
                {trend !== null && (
                  <div style={{ fontSize: 12, marginTop: 2, color: trend > 0 ? "#34d399" : trend < 0 ? "#f87171" : undefined, opacity: trend === 0 ? 0.6 : 1 }}>
                    {trend > 0 ? `↑ +${trend}` : trend < 0 ? `↓ ${trend}` : "→ 0"} Punkte seit letztem Check
                  </div>
                )}
                {verlauf.length >= 2 && <ScoreVerlauf verlauf={verlauf} />}
              </div>
            </div>
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
              {bericht.zeilen.map((z, i) => (
                <div key={i} style={{ fontSize: 12.5, display: "flex", gap: 6 }}>
                  <span>{AMPEL_ICO[z.status]}</span><span style={{ opacity: 0.85 }}>{z.text}</span>
                </div>
              ))}
            </div>
            {/* #96/#95: beruhigender „Alles ok"-Zustand — nur Lob, keine Alarm-Flut */}
            {bericht.rot === 0 && bericht.gelb === 0 && (
              <div data-e2e="alles-ok" style={{ marginTop: 10, padding: "8px 10px", borderRadius: 10, background: "rgba(52,211,153,0.10)", fontSize: 12.5, textAlign: "center" }}>
                ✨ Alles im grünen Bereich — dein System läuft rund. Nichts zu tun.
              </div>
            )}
          </div>
        )}

        {/* B1 — Live-Performance */}
        <Karten>
          <Kachel titel="Bildrate (FPS)" e2e="fps">
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <span style={{ fontSize: 30, fontWeight: 700, color: fpsFarbe }}>{fps || "–"}</span>
              <span style={{ fontSize: 12, opacity: 0.6 }}>FPS · {jank} Ruckler/s</span>
            </div>
            <FpsGraph history={history} />
          </Kachel>

          <Kachel titel="Speicher" e2e="speicher">
            {speicher ? (
              <div style={{ fontSize: 12.5, display: "flex", flexDirection: "column", gap: 4 }}>
                <Zeile label={`${AMPEL_ICO[dbAmpel]} Datenbank`} wert={mb(speicher.dbBytes)} />
                <Balken anteil={Math.min(100, (dbMB / 5) * 100)} farbe={AMPEL_FARBE[dbAmpel]} />
                {speicher.heapMB !== undefined && <Zeile label="JS-Heap" wert={`${speicher.heapMB.toFixed(0)} / ${speicher.heapLimitMB?.toFixed(0)} MB`} />}
                {speicher.quotaUsageMB !== undefined && <Zeile label="Browser gesamt" wert={`${speicher.quotaUsageMB.toFixed(0)} / ${speicher.quotaTotalMB?.toFixed(0)} MB`} />}
                <Zeile label="localStorage" wert={mb(speicher.lsBytes)} />
              </div>
            ) : <Laden />}
          </Kachel>

          <Kachel titel="Ladezeit & Netz" e2e="netz">
            <div style={{ fontSize: 12.5, display: "flex", flexDirection: "column", gap: 4 }}>
              {ladezeit.voll !== undefined && <Zeile label="Seite geladen" wert={`${ladezeit.voll} ms`} />}
              {ladezeit.domReady !== undefined && <Zeile label="DOM bereit" wert={`${ladezeit.domReady} ms`} />}
              <Zeile label="Verbindung" wert={netz.online ? `🟢 online${netz.typ ? " · " + netz.typ : ""}` : "🔴 offline"} />
              {netz.downlink !== undefined && <Zeile label="Downlink" wert={`${netz.downlink} Mbit/s`} />}
              {akku && <Zeile label={akku.laedt ? "🔌 Akku (lädt)" : "🔋 Akku"} wert={`${Math.round(akku.level * 100)} %`} />}
              {akku && akku.level < 0.2 && !akku.laedt && <div style={{ color: "#fbbf24", fontSize: 11.5 }}>⚠️ Unter 20 % — 3D/Animation reduzieren</div>}
            </div>
          </Kachel>

          <Kachel titel="Gerät" e2e="geraet">
            <div style={{ fontSize: 12.5, display: "flex", flexDirection: "column", gap: 4 }}>
              <Zeile label="Browser" wert={geraet.browser} />
              <Zeile label="System" wert={geraet.os} />
              {geraet.kerne !== undefined && <Zeile label="CPU-Kerne" wert={String(geraet.kerne)} />}
              {geraet.ramGB !== undefined && <Zeile label="RAM (ca.)" wert={`${geraet.ramGB} GB`} />}
              {caches && <Zeile label="Service-Worker" wert={caches.sw ? "🟢 aktiv" : "⚪ aus"} />}
            </div>
          </Kachel>
        </Karten>

        {/* B2 — Modul-Ampeln */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="modul-ampel">
          <b style={{ fontSize: 13 }}>🚦 Modul-Status</b>
          <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 8 }}>
            {ampeln.map((m) => (
              <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)", borderLeft: `3px solid ${AMPEL_FARBE[m.ampel]}` }}>
                <span style={{ fontSize: 18 }}>{m.ico}</span>
                <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  <b style={{ fontSize: 12.5 }}>{AMPEL_ICO[m.ampel]} {m.label}</b>
                  <small style={{ fontSize: 11, opacity: 0.65, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.info}</small>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Datenwachstum (#63) + Tages-/Wochen-Report (#79/#80) */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 10, marginBottom: 12 }}>
          <div className="wow-card" style={{ padding: 14 }} data-e2e="datenwachstum">
            <b style={{ fontSize: 13 }}>📈 Datenwachstum</b>
            {wachstum.length < 2 ? (
              <div style={{ fontSize: 12.5, opacity: 0.6, marginTop: 8 }}>
                Ab morgen wächst der Verlauf — 1 Messpunkt pro Tag ({wachstum.length}/2).
              </div>
            ) : (
              <>
                <WachstumGraph proben={wachstum} />
                <div style={{ fontSize: 12.5, marginTop: 8, display: "flex", justifyContent: "space-between" }}>
                  <span style={{ opacity: 0.7 }}>{wachstum.length} Tage · aktuell {wachstum[wachstum.length - 1].dbKB} KB</span>
                  <b style={{ color: gewachsen > 500 ? "#fbbf24" : gewachsen < 0 ? "#34d399" : undefined }}>
                    {gewachsen >= 0 ? "+" : ""}{gewachsen} KB
                  </b>
                </div>
                {gewachsen > 800 && <div style={{ fontSize: 11.5, color: "#fbbf24", marginTop: 4 }}>⚠️ Starkes Wachstum — Backup + große Bereiche prüfen.</div>}
                {stetigSteigend && <div data-e2e="leak-warnung" style={{ fontSize: 11.5, color: "#fbbf24", marginTop: 4 }}>📈 Stetig steigend (3 Tage) — im Blick behalten, evtl. sammelt sich etwas an.</div>}
              </>
            )}
          </div>

          <div className="wow-card" style={{ padding: 14 }} data-e2e="report-uebersicht">
            <b style={{ fontSize: 13 }}>📅 Systemreport</b>
            <div style={{ marginTop: 8, fontSize: 12.5, display: "flex", flexDirection: "column", gap: 4 }}>
              <Zeile label="Heute" wert={report.heuteScore !== null ? `Ø ${report.heuteScore} (${report.heuteN} Checks)` : "noch kein Check heute"} />
              <Zeile label="Diese Woche" wert={report.wocheScore !== null ? `Ø ${report.wocheScore} (${report.wocheN})` : "–"} />
              <Zeile label="Checks gesamt" wert={String(report.gesamtN)} />
              {report.heuteScore !== null && report.wocheScore !== null && (
                <div style={{ fontSize: 11.5, opacity: 0.7, marginTop: 2 }}>
                  {report.heuteScore >= report.wocheScore ? "🟢 Heute so gut oder besser als der Wochenschnitt." : "🟡 Heute unter dem Wochenschnitt."}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* #48 Langsamste Bereiche (Ø Umschaltzeit) */}
        {langsam.length > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="umschaltzeit">
            <b style={{ fontSize: 13 }}>⏱ Umschaltzeit je Bereich <span style={{ opacity: 0.5, fontWeight: 400 }}>(Ø, langsamste zuerst)</span></b>
            {langsam[0] && langsam[0].ms > 180 && (
              <div data-e2e="langsamste-seite" style={{ marginTop: 6, fontSize: 12.5, color: langsam[0].ms > 400 ? "#f87171" : "#fbbf24" }}>
                🐌 Langsamste Seite: <b>{langsam[0].ico} {langsam[0].label}</b> ({Math.round(langsam[0].ms)} ms Ø)
              </div>
            )}
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
              {langsam.map((m) => {
                const farbe = m.ms > 400 ? "#f87171" : m.ms > 180 ? "#fbbf24" : "#34d399";
                return (
                  <div key={m.tab} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5 }}>
                    <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.ico} {m.label}</span>
                    <span style={{ color: farbe, fontWeight: 600 }}>{Math.round(m.ms)} ms</span>
                    <span style={{ opacity: 0.5, width: 54, textAlign: "right" }}>max {Math.round(m.max)}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 11, opacity: 0.5, marginTop: 6 }}>Gemessen beim Bereichs-Wechsel (warme Wechsel exakt, Erstladung optimistisch).</div>
          </div>
        )}

        {/* B3 — Was läuft gerade */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="aktivitaet">
          <b style={{ fontSize: 13 }}>▶️ Was läuft gerade</b>
          <div style={{ marginTop: 10, fontSize: 12.5, display: "flex", flexDirection: "column", gap: 5 }}>
            <Zeile label="🎵 Musik" wert={sound.spielt && sound.klang ? `spielt: ${sound.klang}` : "still"} />
            {sound.zyklus && <Zeile label="🍅 Lern-Zyklus" wert={`${sound.zyklus.phase === "arbeit" ? "Arbeit" : "Pause"} · Runde ${sound.zyklus.runde}/${sound.zyklus.runden}`} />}
            {sound.sleepBis && <Zeile label="⏲ Sleep-Timer" wert="aktiv" />}
            <Zeile label="🤖 KI-Aufrufe (Ops)" wert={ops?.log?.length ? `${ops.log.length} protokolliert` : "keine"} />
            <Zeile label="🔁 Conductor" wert={letzterTick ? `letzter Lauf: ${new Date(letzterTick.zeit).toLocaleString("de-CH")}` : "noch kein Lauf"} />
            {letzterTick && <Zeile label="   ↳ Aufgaben" wert={`${letzterTick.aufgaben.filter((a) => a.ok).length}/${letzterTick.aufgaben.length} ok`} />}
            <Zeile label="🕐 Sitzungsdauer" wert={sitzungStr} />
            <Zeile label="📟 FPS-Overlay" wert={overlay ? "an" : "aus"} />
            <div style={{ marginTop: 4, opacity: 0.75 }}>
              <small>Zuletzt geöffnet: {letzteTabs.length ? letzteTabs.join(" · ") : "–"}</small>
            </div>
          </div>
          {nutzung.length > 0 && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--wow-stroke)" }} data-e2e="modul-nutzung">
              <small style={{ opacity: 0.6, fontSize: 11.5 }}>📈 Meistgenutzt diese Woche</small>
              <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
                {nutzung.map((m) => {
                  const max = nutzung[0].n || 1;
                  return (
                    <div key={m.tab} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
                      <span style={{ width: 118, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.ico} {m.label}</span>
                      <span style={{ flex: 1, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                        <span style={{ display: "block", height: "100%", width: `${(m.n / max) * 100}%`, background: "#38bdf8" }} />
                      </span>
                      <span style={{ opacity: 0.6, width: 22, textAlign: "right" }}>{m.n}×</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {inaktiv.length > 0 && (
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--wow-stroke)" }} data-e2e="inaktiv-module">
              <small style={{ opacity: 0.6, fontSize: 11.5 }}>💤 Diese Woche nicht geöffnet ({inaktiv.length})</small>
              <div style={{ marginTop: 6, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                {inaktiv.map((m) => <span key={m.tab} className="wow-chip" style={{ opacity: 0.7, cursor: "default" }}>{m.icon} {m.label}</span>)}
                <button className="wow-chip" onClick={() => navigate?.("module")}>Ausblenden verwalten →</button>
              </div>
            </div>
          )}
        </div>

        {/* B2 — Fehler-Log */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="fehler-log">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <b style={{ fontSize: 13 }}>🩺 Fehler-Log <span style={{ opacity: 0.55, fontWeight: 400 }}>({fehler.length})</span></b>
            <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button className="wow-chip" onClick={() => { ladeJsonHerunter("red-fehler-log.json", leseFehlerLog()); showToast("Fehler-Log exportiert"); }}>⬇ Export</button>
              <button className="wow-chip" onClick={() => { leereFehlerLog(); setFehler([]); showToast("Fehler-Log geleert"); }}>🧹 Leeren</button>
            </span>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, fontSize: 12, opacity: 0.8, cursor: "pointer" }}>
            <input type="checkbox" checked={konsole} onChange={(e) => { setzeKonsolenFang(e.target.checked); setKonsole(e.target.checked); }} />
            Konsolen-Warnungen (console.error/warn) mitschneiden
          </label>
          {fehler.length > 0 && (
            <div data-e2e="fehler-trend" style={{ marginTop: 10, display: "flex", alignItems: "flex-end", gap: 4, height: 34 }}>
              {fehlerTrend.map((t) => {
                const max = Math.max(1, ...fehlerTrend.map((x) => x.n));
                return (
                  <div key={t.tag} title={`${t.tag}: ${t.n}`} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                    <span style={{ width: "100%", height: `${(t.n / max) * 26}px`, minHeight: t.n ? 2 : 0, background: t.n ? "#f87171" : "transparent", borderRadius: 2 }} />
                    <span style={{ fontSize: 9, opacity: 0.4 }}>{t.tag.slice(8)}</span>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5, maxHeight: 220, overflowY: "auto" }}>
            {fehler.length === 0 && <div style={{ fontSize: 12.5, opacity: 0.6 }}>🟢 Keine Fehler protokolliert — sauber.</div>}
            {fehler.slice(0, 12).map((f, i) => (
              <div key={i} style={{ fontSize: 11.5, fontFamily: "ui-monospace, monospace", padding: "6px 8px", borderRadius: 8, background: "rgba(248,113,113,0.08)" }}>
                <span style={{ opacity: 0.55 }}>{new Date(f.zeit).toLocaleTimeString("de-CH")} · {f.art}</span><br />
                <span>{f.text}</span>{f.quelle && <span style={{ opacity: 0.5 }}> — {f.quelle}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* B4 — Integrität + Werkzeuge */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="integritaet">
          <b style={{ fontSize: 13 }}>🔎 Daten-Integrität</b>
          <div style={{ marginTop: 8, fontSize: 12.5 }}>
            {integritaet.length === 0
              ? <span style={{ opacity: 0.75 }}>🟢 Keine Duplikate oder verwaisten Einträge gefunden.</span>
              : <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  {integritaet.map((f, i) => (
                    <div key={i}>{f.reparierbar ? "🟡" : "🔵"} {f.text}: <b>{f.anzahl}</b>{!f.reparierbar && <span style={{ opacity: 0.5 }}> (manuell prüfen)</span>}</div>
                  ))}
                </div>}
          </div>
          {/* #54 Auto-Reparatur: nur für sicher reparierbare Funde (Doppel-IDs / verwaiste Konto-Refs) */}
          {integritaet.some((f) => f.reparierbar) && (
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <button className="wow-chip" data-e2e="integritaet-reparieren"
                style={repArm ? { borderColor: "#fbbf24", color: "#fbbf24" } : undefined}
                onClick={() => {
                  if (repArm) { update(repariereIntegritaet()); setRepArm(false); merkeEreignis("Auto-Reparatur angewendet"); showToast("🔧 Reparatur angewendet — Doppel-IDs entfernt, verwaiste Buchungen konto-los"); }
                  else { setRepArm(true); setTimeout(() => setRepArm(false), 4000); }
                }}>
                {repArm ? "Wirklich reparieren? Nochmal tippen" : "🔧 Auto-Reparatur anwenden"}
              </button>
              <span style={{ fontSize: 11, opacity: 0.55 }}>Löscht nur echte Duplikate (behält den ersten); Buchungen bleiben erhalten.</span>
            </div>
          )}
        </div>

        {/* #85 Sicherheits-Check */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="sicherheit">
          <b style={{ fontSize: 13 }}>🛡 Sicherheits-Check</b>
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            {sicherheit.map((p) => (
              <div key={p.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, flexWrap: "wrap" }}>
                <span>{AMPEL_ICO[p.ampel]}</span>
                <b style={{ minWidth: 108 }}>{p.label}</b>
                <span style={{ opacity: 0.8, flex: 1, minWidth: 140 }}>{p.tipp}</span>
                {p.tab && p.ampel !== "gruen" && (
                  <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => springeZu(p.tab!, p.jumpKat)}>Beheben →</button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* #84 Datenschutz-Status */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="datenschutz">
          <b style={{ fontSize: 13 }}>🔐 Datenschutz-Status <span style={{ opacity: 0.55, fontWeight: 400 }}>— wo deine Daten liegen</span></b>
          <div style={{ marginTop: 10, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 10 }}>
            {([["📍 Nur lokal", datenschutz.lokal, "#34d399"], ["💾 Im Backup", datenschutz.backup, "#38bdf8"], ["🚫 Immer privat", datenschutz.privat, "#f472b6"]] as const).map(([titel, zeilen, farbe]) => (
              <div key={titel} style={{ borderLeft: `3px solid ${farbe}`, paddingLeft: 10 }}>
                <b style={{ fontSize: 12.5 }}>{titel}</b>
                <ul style={{ margin: "6px 0 0", paddingLeft: 16, fontSize: 11.8, opacity: 0.82, display: "flex", flexDirection: "column", gap: 3 }}>
                  {zeilen.map((z, i) => <li key={i}>{z}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* #58 API-/Dienst-Status */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="api-status">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <b style={{ fontSize: 13 }}>🌐 Externe Dienste</b>
            {endpunkte.length > 0 && <button className="wow-chip" onClick={testeApi}>🔌 Erreichbarkeit testen</button>}
          </div>
          {endpunkte.length === 0 ? (
            <div style={{ fontSize: 12.5, opacity: 0.65, marginTop: 8 }}>Keine externen Dienste konfiguriert — RED läuft rein lokal. 🟢</div>
          ) : (
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 5 }}>
              {endpunkte.map((e) => {
                const st = apiStatus[e.id];
                const ico = st === "ok" ? "🟢" : st === "fehler" ? "🔴" : st === "test" ? "⏳" : "⚪";
                const txt = st === "ok" ? "erreichbar" : st === "fehler" ? "nicht erreichbar" : st === "test" ? "teste…" : "nicht getestet";
                return (
                  <div key={e.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5 }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.label}</span>
                    <span style={{ opacity: 0.75, whiteSpace: "nowrap" }}>{ico} {txt}</span>
                  </div>
                );
              })}
              <div style={{ fontSize: 11, opacity: 0.5, marginTop: 2 }}>Test = Browser-Erreichbarkeit (unterscheidet CORS nicht von Fehler).</div>
            </div>
          )}
        </div>

        {/* #73 System-Meldungen-Verlauf */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="ereignisse">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <b style={{ fontSize: 13 }}>🗒 System-Ereignisse <span style={{ opacity: 0.55, fontWeight: 400 }}>({ereignisse.length})</span></b>
            {ereignisse.length > 0 && <button className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => { leereEreignisse(); setEreignisse([]); }}>🧹 Leeren</button>}
          </div>
          <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 3, maxHeight: 180, overflowY: "auto" }}>
            {ereignisse.length === 0 && <div style={{ fontSize: 12, opacity: 0.55 }}>Noch keine Ereignisse — führe z. B. einen Systemcheck aus.</div>}
            {ereignisse.map((e, i) => (
              <div key={i} style={{ fontSize: 12, display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ opacity: 0.85 }}>{e.text}</span>
                <span style={{ opacity: 0.5, whiteSpace: "nowrap" }}>{new Date(e.zeit).toLocaleString("de-CH", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <b style={{ fontSize: 13 }}>🧰 Werkzeuge</b>
          <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button className="wow-chip" onClick={exportReport}>📄 Report exportieren</button>
            <button className="wow-chip" data-e2e="support-text" onClick={kopiereSupport}>📸 Für Support kopieren</button>
            <button className="wow-chip" onClick={benchmark}>⚡ Performance-Test{bench !== null ? `: ${bench}/ms` : ""}</button>
            <button className="wow-chip" onClick={cacheLeeren}>🧹 Cache leeren</button>
            <button className="wow-chip" onClick={() => location.reload()}>🔄 Neu laden</button>
            <button className={`wow-chip${overlay ? " active" : ""}`} data-e2e="fps-overlay-toggle"
              onClick={() => { const v = !overlay; setzeFpsOverlay(v); setOverlay(v); showToast(v ? "📟 FPS-Overlay an (überall sichtbar)" : "FPS-Overlay aus"); }}>
              📟 FPS-Overlay {overlay ? "an" : "aus"}
            </button>
          </div>
          <div style={{ marginTop: 10, display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button className="wow-chip" onClick={() => navigate?.("leistung")}>📉 Leistung &amp; Speicher</button>
            <button className="wow-chip" onClick={() => navigate?.("module")}>🎚 Module</button>
            <button className="wow-chip" onClick={() => navigate?.("papierkorb")}>🗑 Papierkorb</button>
            <button className="wow-chip" onClick={() => navigate?.("kontrolle")}>⚙️ Einstellungen</button>
          </div>
        </div>

      </div>
    </div>
  );
}

/* ---------- kleine Bausteine ---------- */
function Karten({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 10, marginBottom: 12 }}>{children}</div>;
}
function Kachel({ titel, e2e, children }: { titel: string; e2e?: string; children: React.ReactNode }) {
  return (
    <div className="wow-card" style={{ padding: 14 }} data-e2e={e2e}>
      <div style={{ fontSize: 11.5, textTransform: "uppercase", letterSpacing: 0.4, opacity: 0.55, marginBottom: 8 }}>{titel}</div>
      {children}
    </div>
  );
}
function Zeile({ label, wert }: { label: string; wert: string }) {
  return <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}><span style={{ opacity: 0.7 }}>{label}</span><span style={{ fontWeight: 600, textAlign: "right" }}>{wert}</span></div>;
}
function Balken({ anteil, farbe }: { anteil: number; farbe: string }) {
  return <div style={{ height: 7, borderRadius: 4, background: "rgba(255,255,255,0.09)", overflow: "hidden" }}><div style={{ height: "100%", width: `${anteil}%`, background: farbe, transition: "width .3s" }} /></div>;
}
function Laden() { return <div style={{ fontSize: 12, opacity: 0.5 }}>Messe…</div>; }

/** Datenwachstum-Kurve (KB je Tag, min–max skaliert). */
function WachstumGraph({ proben }: { proben: SpeicherProbe[] }) {
  const werte = proben.map((p) => p.dbKB);
  const min = Math.min(...werte), max = Math.max(...werte), spanne = Math.max(1, max - min);
  const W = 100, H = 34, step = W / Math.max(1, werte.length - 1);
  const y = (v: number) => H - ((v - min) / spanne) * (H - 4) - 2;
  const pts = werte.map((v, i) => `${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: H, marginTop: 8, display: "block" }} aria-hidden="true">
      <polyline points={`0,${H} ${pts} ${W},${H}`} fill="rgba(56,189,248,0.12)" stroke="none" />
      <polyline points={pts} fill="none" stroke="#38bdf8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Mini-Verlauf der Health-Scores (neuester rechts). */
function ScoreVerlauf({ verlauf }: { verlauf: CheckVerlaufEintrag[] }) {
  const werte = verlauf.slice(0, 20).reverse().map((v) => v.score);
  if (werte.length < 2) return null;
  const W = 100, H = 22, step = W / (werte.length - 1);
  const pts = werte.map((s, i) => `${(i * step).toFixed(1)},${(H - (s / 100) * H).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: 140, height: H, marginTop: 6, display: "block", opacity: 0.85 }} aria-hidden="true">
      <polyline points={pts} fill="none" stroke="#38bdf8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** 60-s-FPS-Sparkline als SVG-Polyline (0–120 FPS skaliert). */
function FpsGraph({ history }: { history: number[] }) {
  const W = 100, H = 32, MAX = 120;
  if (history.length < 2) return <div style={{ height: H, marginTop: 8, fontSize: 11, opacity: 0.4 }}>Sammle Werte…</div>;
  const step = W / Math.max(1, history.length - 1);
  const pts = history.map((f, i) => `${(i * step).toFixed(1)},${(H - Math.min(MAX, f) / MAX * H).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height: H, marginTop: 8, display: "block" }} aria-hidden="true">
      <line x1="0" y1={H - 60 / MAX * H} x2={W} y2={H - 60 / MAX * H} stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />
      <polyline points={pts} fill="none" stroke="#38bdf8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
