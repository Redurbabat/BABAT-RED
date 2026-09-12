import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore, uid } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import type { RedMaxRun } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import {
  leseRedMax,
  aktuellerRun,
  starteRun,
  speicherePlan,
  genehmigePlan,
  verwerfeRun,
  markiereFehler,
  loescheRun,
  speichereResearch,
  setzeSchrittErgebnis,
  zumVerify,
  uebernehmeRun,
  schreibeBericht,
  setzeAutoWeiter,
  redmaxTier,
  leseVorlagen,
  neueVorlage,
  vorlagenVoll,
  loescheVorlage,
  leseQueue,
  addAufgabe,
  setzeAufgabeStatus,
  loescheAufgabe,
  QUEUE_SPALTEN,
  redmaxFakten,
  setzePrUrl,
  setzeRat,
  versteheZiel,
  PHASEN,
  phasenIndex,
  fortschrittProzent,
} from "./services/RedMaxService";
import { holeRat, ratHatBlocker } from "./services/RedCeoService";
import type { RedMaxRatUrteil } from "../../../database/schema";
import { researchMoeglich, fuehreResearch } from "./services/RedMaxResearch";
import { projektOrdner, fuehreSchritt, verifySignale, rollbackRun, type SchrittErgebnis } from "./services/RedMaxBuild";
import { gitKonfiguriert, setzeGit, eroeffnePR, gitConfig, merkeLetztenPr, prStatusPruefen } from "./services/RedGitService";
import { workerVerbunden, starteUndWarte, type WorkerErgebnis } from "./services/RedWorkerService";
import type { ScanBefund } from "../../tools/redcode/services/ScanService";
import type { FsDirHandle } from "../../tools/redcode/services/FsService";
import type { RedMaxSchritt } from "../../../database/schema";

const AKZENT = "#ef4444";
const inp = { background: "rgba(0,0,0,.3)", color: "inherit", border: "1px solid rgba(255,255,255,.12)", borderRadius: 6, padding: "6px 8px", fontSize: 12 } as const;

/* ============================================================
 * 🟥 RED MAX — Autonomous AI Development OS.
 * Ziel eingeben → ▶ Start → RED versteht & plant (Planner) → Plan genehmigen.
 * Bauen/Verify/Bericht folgen additiv. Gate-getrieben, nachvollziehbar,
 * mit Freigaben — der Nutzer behält die Kontrolle. Kein Wall-Clock-Daemon.
 * ============================================================ */
export function RedMax({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const rm = leseRedMax(db);
  const run = aktuellerRun(db);
  const [ziel, setZiel] = useState("");
  const [busy, setBusy] = useState(false);
  const [researchBusy, setResearchBusy] = useState(false);
  const kannResearch = researchMoeglich(db);
  const [root, setRoot] = useState<FsDirHandle | null>(null);
  const [bauBusy, setBauBusy] = useState(false);
  const [scan, setScan] = useState<ScanBefund | null>(null);
  const [gitBusy, setGitBusy] = useState(false);
  const [gitForm, setGitForm] = useState(false);
  const [workerBusy, setWorkerBusy] = useState(false);
  const [workerErg, setWorkerErg] = useState<WorkerErgebnis | null>(null);
  const [zeigeLog, setZeigeLog] = useState(false);
  const [ratBusy, setRatBusy] = useState(false);

  // 🧠 RED CEO — Multi-Agent-Rat: alle Rollen prüfen den Plan GLEICHZEITIG (Promise.all).
  // Rein beratend; bei „rot" hält Auto-Weiter an. Genehmigung bleibt beim Nutzer.
  const ratEinholen = async () => {
    const r = aktuellerRun(dbStore.getSnapshot());
    if (!r || !r.plan || ratBusy) return;
    setRatBusy(true);
    try {
      const urteile = await holeRat(dbStore.getSnapshot(), r.plan);
      update(setzeRat(r.id, urteile));
      const rot = urteile.filter((u) => u.ampel === "rot").length;
      showToast(rot ? `🧠 RED CEO: ${rot} Blocker — bitte prüfen` : "🧠 RED CEO: Rat eingeholt");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Rat konnte nicht eingeholt werden");
    } finally {
      setRatBusy(false);
    }
  };

  const laufeTests = async () => {
    if (workerBusy) return;
    setWorkerBusy(true);
    setWorkerErg(null);
    try {
      const erg = await starteUndWarte(dbStore.getSnapshot(), "tests");
      setWorkerErg(erg);
      showToast(erg.status === "done" ? "🧪 Worker fertig" : "🧪 Worker meldet Fehler");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Worker-Aufruf fehlgeschlagen");
    } finally {
      setWorkerBusy(false);
    }
  };

  const exportiereRun = () => {
    if (!run) return;
    // Run als JSON exportieren — enthält keine Keys (redOs.git/Keys liegen ausserhalb).
    const daten = JSON.stringify(run, null, 2);
    const url = URL.createObjectURL(new Blob([daten], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `red-max-run-${run.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("⬇ Run exportiert");
  };

  const gitPR = async () => {
    if (!run || gitBusy) return;
    let handle = root;
    if (!handle) { handle = await projektOrdner(false); setRoot(handle); }
    if (!handle) { showToast("Projektordner nötig, um die Datei-Inhalte zu committen."); return; }
    if (!window.confirm(`RED Git: die geänderten Dateien werden mit deinem Token an ${gitConfig(db).owner}/${gitConfig(db).repo} gepusht und ein Pull Request geöffnet. Fortfahren?`)) return;
    setGitBusy(true);
    try {
      const erg = await eroeffnePR(dbStore.getSnapshot(), handle, run);
      update(setzePrUrl(run.id, erg.prUrl));
      update(merkeLetztenPr(erg.prUrl)); // #416: überlebt auch verworfene Runs
      showToast(`🔀 PR erstellt (${erg.dateien} Datei[en])`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "RED Git fehlgeschlagen");
    } finally {
      setGitBusy(false);
    }
  };

  const oeffneOrdner = async () => {
    try {
      const h = await projektOrdner(true);
      if (h) { setRoot(h); showToast("📂 Projektordner verbunden"); }
      else showToast("Kein Zugriff auf den Ordner.");
    } catch {
      /* Abbruch */
    }
  };

  const ausfuehren = async () => {
    const start = aktuellerRun(dbStore.getSnapshot());
    if (!start || bauBusy) return;
    let handle = root;
    if (!handle) { handle = await projektOrdner(false); setRoot(handle); }
    if (!handle) { showToast("Bitte zuerst einen Projektordner öffnen."); return; }
    setBauBusy(true);
    const runId = start.id;
    const schritte: RedMaxSchritt[] = start.schritte;
    let fehler = 0;
    try {
      for (let i = 0; i < schritte.length; i++) {
        if (schritte[i].status !== "offen") continue;
        let erg: SchrittErgebnis;
        const schrittStart = Date.now(); // ⏱ 500er #401
        try {
          erg = await fuehreSchritt(handle, dbStore.getSnapshot(), schritte[i]);
        } catch (e) {
          erg = { status: "fehler", detail: e instanceof Error ? e.message : "Fehler" };
        }
        if (erg.status === "fehler") fehler++;
        update(setzeSchrittErgebnis(runId, i, { ...erg, dauerMs: Date.now() - schrittStart }));
      }
      const sig = await verifySignale(handle).catch(() => null);
      setScan(sig);
      update(zumVerify(runId));
      // Auto-Weiter: nur automatisch übernehmen, wenn kein Fehler UND Trust-Tier = auto.
      const snap = dbStore.getSnapshot();
      if (leseRedMax(snap).autoWeiter && fehler === 0 && redmaxTier(snap) === "auto") {
        update(uebernehmeRun(runId));
        update(schreibeBericht(runId));
        showToast("🤖 Auto-Weiter: übernommen & berichtet");
      } else {
        showToast("🛡 Verify — bitte prüfen & übernehmen");
      }
    } finally {
      setBauBusy(false);
    }
  };

  const uebernehmen = () => {
    if (!run) return;
    update(uebernehmeRun(run.id));
    update(schreibeBericht(run.id));
    showToast("✅ Übernommen & Bericht geschrieben");
  };

  const verwerfen = async () => {
    if (!run) return;
    // Nach einem Seiten-Reload ist root null — Handle nachladen (Muster ausfuehren/gitPR),
    // sonst würde still verworfen, OHNE die geschriebenen Dateien zurückzusetzen.
    let handle = root;
    if (!handle) { handle = await projektOrdner(false); if (handle) setRoot(handle); }
    if (handle) {
      const erg = await rollbackRun(handle, run.schritte);
      if (erg.fehlgeschlagen.length) {
        showToast(`⚠️ ${erg.zurueckgesetzt} zurückgesetzt, Rollback fehlgeschlagen bei: ${erg.fehlgeschlagen.join(", ")}`);
      } else {
        showToast(erg.zurueckgesetzt ? `↩️ ${erg.zurueckgesetzt} Datei(en) zurückgesetzt` : "Verworfen");
      }
    } else {
      showToast("⚠️ Kein Projektordner — geschriebene Dateien wurden NICHT zurückgesetzt.");
    }
    update(verwerfeRun(run.id));
  };

  const startZiel = async (z: string) => {
    if (!z.trim() || busy) return;
    const id = uid();
    update(starteRun(id, z.trim()));
    setBusy(true);
    try {
      const plan = await versteheZiel(dbStore.getSnapshot(), z.trim());
      update(speicherePlan(id, plan));
      showToast("🗺 Plan bereit — bitte prüfen & genehmigen");
    } catch (e) {
      update(markiereFehler(id, e instanceof Error ? e.message : "Planer-Fehler"));
      showToast(e instanceof Error ? e.message : "Planer-Fehler");
    } finally {
      setBusy(false);
    }
  };

  const starteAusQueue = async (aufgabeId: string, aufgabeZiel: string) => {
    update(setzeAufgabeStatus(aufgabeId, "review"));
    await startZiel(aufgabeZiel);
  };

  const starten = async () => {
    const z = ziel.trim();
    if (!z || busy) return;
    setZiel("");
    try {
      await startZiel(z);
    } finally {
    }
  };

  const research = async () => {
    if (!run || researchBusy) return;
    setResearchBusy(true);
    try {
      const quellen = await fuehreResearch(dbStore.getSnapshot(), run.ziel);
      update(speichereResearch(run.id, quellen));
      showToast("🌍 Research hinzugefügt");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Research fehlgeschlagen");
    } finally {
      setResearchBusy(false);
    }
  };

  const pct = fortschrittProzent(run);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🟥 RED MAX</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Autonomes AI-Development-OS: Ziel eingeben, RED versteht · plant · baut · verifiziert · berichtet —
            mit Freigaben, damit du die Kontrolle behältst. Kein Server, kein Dauer-Daemon.
          </div>
        </div>

        {/* Ziel-Eingabe + Start */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          {/* 🧩 Skills — wiederverwendbare Vorlagen (Klick füllt das Ziel) */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontSize: 11, opacity: 0.55 }}>Skills:</span>
            {leseVorlagen(db).map((v) => (
              <span key={v.id} className="wow-chip" style={{ fontSize: 11.5, display: "inline-flex", alignItems: "center", gap: 4 }}>
                <button onClick={() => setZiel(v.ziel)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", font: "inherit", padding: 0 }} title={v.ziel}>{v.icon} {v.name}</button>
                {v.eigen && <button onClick={() => update(loescheVorlage(v.id))} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", opacity: 0.5, padding: 0 }} title="Vorlage löschen" aria-label="Vorlage löschen">✕</button>}
              </span>
            ))}
          </div>
          {/* 🕘 500er #402: letzte Run-Ziele als Wieder-ausführen-Chips */}
          {rm.runs.length > 0 && (
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }} data-e2e="letzte-ziele">
              <span style={{ fontSize: 11, opacity: 0.55 }}>🕘 Zuletzt:</span>
              {[...new Set(rm.runs.map((r) => r.ziel))].slice(0, 3).map((z) => (
                <button key={z} className="wow-chip" style={{ fontSize: 11 }} title={z} onClick={() => setZiel(z)}>
                  {z.slice(0, 44)}{z.length > 44 ? "…" : ""}
                </button>
              ))}
            </div>
          )}
          <textarea
            value={ziel}
            onChange={(e) => setZiel(e.target.value)}
            aria-label="Ziel"
            placeholder="Ziel eingeben — z. B. Mach RED Lexis zur besten Sprachlern-App / Verbessere das gesamte Projekt"
            rows={2}
            style={{ width: "100%", resize: "vertical", background: "rgba(0,0,0,.25)", color: "inherit", border: "1px solid rgba(255,255,255,.12)", borderRadius: 8, padding: 10, fontSize: 13.5 }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button className="wow-btn" onClick={starten} disabled={busy || !ziel.trim()}>{busy ? "Planer denkt…" : "▶ Start"}</button>
            <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, cursor: "pointer" }}>
              <input type="checkbox" checked={!!rm.autoWeiter} onChange={(e) => update(setzeAutoWeiter(e.target.checked))} />
              Auto-Weiter
            </label>
            <span className="wow-chip" style={{ fontSize: 10.5 }} title="Vertrauens-Tier aus bisherigen Bau-Schritten (watch→queue→auto)">Trust: {redmaxTier(db)}</span>
            {ziel.trim() && (
              <>
                <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => { update(addAufgabe(ziel.trim(), "heute")); showToast("📌 In Queue (Heute)"); }}>＋ In Queue</button>
                <button className="wow-chip" style={{ fontSize: 11 }} onClick={() => {
                  const name = window.prompt("Als Skill/Vorlage speichern — Name:", ziel.trim().slice(0, 40));
                  if (name && name.trim()) {
                    const voll = vorlagenVoll(dbStore.getSnapshot());
                    update(neueVorlage(name.trim(), ziel.trim()));
                    showToast(voll ? "🧩 Gespeichert — Kappe erreicht, älteste Vorlage wurde entfernt" : "🧩 Als Skill gespeichert");
                  }
                }}>🧩 Als Skill speichern</button>
              </>
            )}
            <span style={{ fontSize: 11, opacity: 0.5 }}>Auto-Weiter hält an Freigaben &amp; übernimmt am Ende nur bei Tier „auto".</span>
          </div>
        </div>

        {/* 📋 RED Queue — Aufgaben-Warteschlange */}
        {leseQueue(db).length > 0 && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>📋 Queue ({leseQueue(db).length})</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 8 }}>
              {QUEUE_SPALTEN.map((sp) => {
                const items = leseQueue(db).filter((a) => a.status === sp.status);
                return (
                  <div key={sp.status}>
                    <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 4 }}>{sp.icon} {sp.label} ({items.length})</div>
                    {items.map((a) => (
                      <div key={a.id} className="wow-card" style={{ padding: 6, marginBottom: 5 }}>
                        <div style={{ fontSize: 11.5, marginBottom: 4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{a.ziel}</div>
                        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                          {sp.status !== "fertig" && sp.status !== "review" && <button className="wow-chip" style={{ fontSize: 9.5 }} title="Aufgabe starten" aria-label="Aufgabe starten" onClick={() => starteAusQueue(a.id, a.ziel)} disabled={busy}>▶</button>}
                          <select value={a.status} onChange={(e) => update(setzeAufgabeStatus(a.id, e.target.value as typeof a.status))} aria-label="Status" style={{ fontSize: 9.5, background: "rgba(0,0,0,.3)", color: "inherit", border: "1px solid rgba(255,255,255,.12)", borderRadius: 4 }}>
                            {QUEUE_SPALTEN.map((s) => <option key={s.status} value={s.status}>{s.label}</option>)}
                          </select>
                          <button className="wow-chip" style={{ fontSize: 9.5, marginLeft: "auto" }} title="Aufgabe entfernen" aria-label="Aufgabe entfernen" onClick={() => update(loescheAufgabe(a.id))}>✕</button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Aktueller Run */}
        {run && (
          <div className="wow-card" style={{ padding: 16, marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
              <GlowRing value={pct} size={96} color={AKZENT} label={`${pct}%`} sub={statusLabel(run)} />
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>{run.ziel}</div>
                <PhasenStepper phase={run.phase} />
                <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                  <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => setZeigeLog((v) => !v)} aria-expanded={zeigeLog}>📜 Log</button>
                  <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={exportiereRun}>⬇ Export</button>
                  {run.status === "laufend" && !run.plan && !busy && (
                    <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={() => { update(verwerfeRun(run.id)); showToast("Abgebrochen"); }}>⚠ Abbrechen</button>
                  )}
                </div>
              </div>
            </div>

            {zeigeLog && (
              <div className="wow-card" style={{ padding: 8, marginTop: 8, maxHeight: 160, overflow: "auto" }}>
                {run.log.map((l, i) => (
                  <div key={i} style={{ fontSize: 10.5, opacity: 0.8 }}><span style={{ opacity: 0.5 }}>{new Date(l.zeit).toLocaleTimeString("de-CH")}</span> {l.text}</div>
                ))}
              </div>
            )}

            {run.status === "fehler" && (
              <div style={{ marginTop: 12, fontSize: 12.5, color: "#f7a8cf" }}>
                ⚠️ {run.log[0]?.text}
                <button className="wow-chip" style={{ marginLeft: 8 }} onClick={() => onNavigate("redai")}>KI einrichten</button>
              </div>
            )}

            {run.plan && (
              <div style={{ marginTop: 14 }}>
                <PlanAnsicht plan={run.plan} />

                {/* 🌍 Research (optional, über Sidecar) */}
                <div className="wow-card" style={{ padding: 12, marginTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <b style={{ fontSize: 12.5 }}>🌍 Research</b>
                    <span style={{ fontSize: 11, opacity: 0.55 }}>{kannResearch ? "über dein verbundenes Sidecar" : "kein Sidecar verbunden — optional, wird übersprungen"}</span>
                    {kannResearch ? (
                      <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={research} disabled={researchBusy}>{researchBusy ? "Recherchiert…" : "🌍 Recherchieren"}</button>
                    ) : (
                      <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={() => onNavigate("sidecars")}>🔌 Sidecar einrichten</button>
                    )}
                  </div>
                  {run.research && run.research.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      {run.research.map((q, i) => (
                        <div key={i} style={{ marginBottom: 6 }}>
                          <div style={{ fontSize: 11, opacity: 0.6 }}>Quelle: {q.quelle}</div>
                          <pre style={{ margin: 0, fontSize: 11.5, whiteSpace: "pre-wrap", wordBreak: "break-word", opacity: 0.9, maxHeight: 160, overflow: "auto" }}>{q.text}</pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 🧠 RED CEO — Multi-Agent-Rat (Supervisor-Ebene über der Kette) */}
                {run.phase === "plan" && (
                  <div className="wow-card" style={{ padding: 12, marginTop: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <b style={{ fontSize: 12.5 }}>🧠 RED CEO — Rat</b>
                      <span style={{ fontSize: 11, opacity: 0.55 }}>ATLAS · VAULT · ORION prüfen den Plan gleichzeitig aus je einem Blickwinkel</span>
                      <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={ratEinholen} disabled={ratBusy}>{ratBusy ? "Rat tagt…" : run.rat ? "🧠 Rat erneut einholen" : "🧠 Rat einholen"}</button>
                    </div>
                    {run.rat && run.rat.length > 0 && (
                      <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                        {run.rat.map((u, i) => <RatUrteilZeile key={i} u={u} />)}
                        <div style={{ fontSize: 10.5, opacity: 0.5 }}>Beratend — die Genehmigung bleibt bei dir. Bei einem 🔴-Blocker übernimmt Auto-Weiter nicht automatisch.</div>
                      </div>
                    )}
                  </div>
                )}

                {run.status === "warte_freigabe" && run.phase === "plan" && (
                  <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
                    <button className="wow-btn" onClick={() => { update(genehmigePlan(run.id)); showToast("✅ Plan genehmigt"); if (leseRedMax(db).autoWeiter && !ratHatBlocker(run.rat)) setTimeout(ausfuehren, 50); }}>✅ Plan genehmigen</button>
                    <button className="wow-chip" onClick={() => { update(verwerfeRun(run.id)); showToast("Verworfen"); }}>❌ Verwerfen</button>
                    {ratHatBlocker(run.rat) && <span style={{ fontSize: 11, color: "#f7a8cf" }}>🔴 RED CEO meldet einen Blocker — Auto-Weiter hält an.</span>}
                  </div>
                )}
                {run.phase === "bauen" && run.status === "laufend" && (
                  <div className="wow-card" style={{ padding: 12, marginTop: 12 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>🔨 Bauen</div>
                    <SchritteListe schritte={run.schritte} />
                    <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                      <button className="wow-btn" onClick={ausfuehren} disabled={bauBusy}>{bauBusy ? "Baut…" : "🔨 Ausführen"}</button>
                      <button className="wow-chip" onClick={oeffneOrdner}>📂 Projektordner{root ? " ✓" : ""}</button>
                    </div>
                    <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 8 }}>
                      Nur der freigegebene Ordner wird beschrieben. Jede Änderung wird vorher gesichert (Rollback). Jede KI-Ausgabe läuft durch den RED-Trust-Verifier. Tests/Builds/git bleiben extern (Sidecar/Nutzer).
                    </div>
                  </div>
                )}

                {run.phase === "verify" && (
                  <div className="wow-card" style={{ padding: 12, marginTop: 12 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>🛡 Verify</div>
                    <SchritteListe schritte={run.schritte} />
                    {scan && <VerifySignale scan={scan} />}
                    <div style={{ fontSize: 10.5, opacity: 0.5, margin: "8px 0" }}>
                      Leichte Projekt-Signale (Scan). Echte Tests/Builds sind im Browser nicht ausführbar → über ein Sidecar (OpenHands) oder lokal beim Nutzer.
                    </div>

                    {/* 🧪 RED Worker — echte Tests über das OpenHands-Sidecar */}
                    <div style={{ marginBottom: 10 }}>
                      {workerVerbunden(db) ? (
                        <button className="wow-chip" onClick={laufeTests} disabled={workerBusy}>{workerBusy ? "🧪 Worker läuft…" : "🧪 Echte Tests im Worker laufen lassen"}</button>
                      ) : (
                        <span style={{ fontSize: 11, opacity: 0.6 }}>🧪 Für echte Tests/Builds: <button className="wow-chip" onClick={() => onNavigate("sidecars")}>OpenHands-Worker verbinden</button></span>
                      )}
                      {workerErg && (
                        <div className="wow-card" style={{ padding: 8, marginTop: 6 }}>
                          <div style={{ fontSize: 11.5 }}>{workerErg.status === "done" ? "✅" : "⛔"} Worker: {workerErg.result || workerErg.status}</div>
                          {workerErg.logs.length > 0 && <pre style={{ margin: "4px 0 0", fontSize: 10.5, whiteSpace: "pre-wrap", maxHeight: 140, overflow: "auto", opacity: 0.8 }}>{workerErg.logs.join("\n")}</pre>}
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button className="wow-btn" onClick={uebernehmen}>✅ Übernehmen</button>
                      <button className="wow-chip" onClick={verwerfen}>↩️ Verwerfen (Rollback)</button>
                    </div>
                  </div>
                )}

                {run.phase === "bericht" && (
                  <div className="wow-card" style={{ padding: 12, marginTop: 12 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>📋 Tagesbericht</div>
                    <pre style={{ margin: 0, fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{run.bericht || "—"}</pre>
                    <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 8 }}>Auch als Abschnitt „🤖 RED MAX Bericht" in deiner heutigen Notiz gespeichert.</div>

                    {/* 🔀 RED Git — echtes Branch/Commit/PR */}
                    <div style={{ marginTop: 12, borderTop: "1px solid rgba(255,255,255,.08)", paddingTop: 10 }}>
                      {/* 🔗 500er #416: letzter PR — gemerkt über Runs hinweg, mit Status-Check */}
                      {gitConfig(db).letzterPr && !run.prUrl && (
                        <div style={{ fontSize: 11.5, opacity: 0.8, marginBottom: 6, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <span>🔗 Letzter PR:</span>
                          <a href={gitConfig(db).letzterPr!.url} target="_blank" rel="noopener noreferrer" style={{ color: "#8fa5ae" }}>{gitConfig(db).letzterPr!.url.replace("https://github.com/", "")}</a>
                          <button className="wow-chip" style={{ fontSize: 10.5 }} onClick={async () => {
                            try { showToast(await prStatusPruefen(dbStore.getSnapshot(), gitConfig(db).letzterPr!.url)); }
                            catch (e) { showToast(e instanceof Error ? e.message : "Status nicht abrufbar"); }
                          }}>🔎 Status</button>
                        </div>
                      )}
                      {run.prUrl ? (
                        <div style={{ fontSize: 12.5 }}>🔀 Pull Request erstellt: <a href={run.prUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#8fa5ae" }}>{run.prUrl}</a></div>
                      ) : gitKonfiguriert(db) ? (
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <button className="wow-btn" onClick={gitPR} disabled={gitBusy}>{gitBusy ? "Erstellt PR…" : "🔀 Branch/Commit/PR erstellen"}</button>
                          <span style={{ fontSize: 10.5, opacity: 0.55 }}>echt über die GitHub-API · {gitConfig(db).owner}/{gitConfig(db).repo} · nur nach Bestätigung</span>
                          <button className="wow-chip" style={{ fontSize: 10.5 }} aria-label="Einstellungen" title="Einstellungen" onClick={() => setGitForm((v) => !v)}>⚙</button>
                        </div>
                      ) : (
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontSize: 12, opacity: 0.8 }}>🔀 RED Git: echtes Branch→Commit→PR — richte einen GitHub-Token ein.</span>
                          <button className="wow-chip" onClick={() => setGitForm(true)}>RED Git einrichten</button>
                        </div>
                      )}
                      {gitForm && (
                        <div className="wow-card" style={{ padding: 10, marginTop: 8, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px,1fr))", gap: 6 }}>
                          <input placeholder="GitHub-Token (nur lokal)" aria-label="GitHub-Token" type="password" defaultValue={gitConfig(db).token || ""} onBlur={(e) => update(setzeGit({ token: e.target.value.trim() }))} style={inp} />
                          <input placeholder="owner" aria-label="Owner" defaultValue={gitConfig(db).owner || ""} onBlur={(e) => update(setzeGit({ owner: e.target.value.trim() }))} style={inp} />
                          <input placeholder="repo" aria-label="Repo" defaultValue={gitConfig(db).repo || ""} onBlur={(e) => update(setzeGit({ repo: e.target.value.trim() }))} style={inp} />
                          <input placeholder="base (Standard main)" aria-label="Base-Branch" defaultValue={gitConfig(db).base || ""} onBlur={(e) => update(setzeGit({ base: e.target.value.trim() }))} style={inp} />
                          <div style={{ gridColumn: "1 / -1", fontSize: 10, opacity: 0.5 }}>Fine-grained PAT mit „Contents: Read/Write" + „Pull requests: Read/Write". Token bleibt nur lokal (Datenpaket-tabu).</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Verlauf */}
        {rm.runs.length > 0 && (
          <div className="wow-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Verlauf ({rm.runs.length})</div>
            {rm.runs.map((r) => (
              <div key={r.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
                <span style={{ fontSize: 11 }}>{PHASEN[phasenIndex(r.phase)]?.icon}</span>
                <span style={{ fontSize: 12.5, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.ziel}</span>
                <span className="wow-chip" style={{ fontSize: 10 }}>{statusLabel(r)}</span>
                <span style={{ fontSize: 10.5, opacity: 0.5 }}>{new Date(r.zeit).toLocaleDateString("de-CH")}</span>
                <button className="wow-chip" style={{ fontSize: 10 }} aria-label="Löschen" title="Löschen" onClick={() => update(loescheRun(r.id))}>✕</button>
              </div>
            ))}
          </div>
        )}

        {/* 🧠 Langzeit-Memory: was RED aus früheren Runs gelernt hat (fließt in den Planner) */}
        {redmaxFakten(db).length > 0 && (
          <div className="wow-card" style={{ padding: 14, marginTop: 12 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>🧠 Was RED gelernt hat</div>
            {redmaxFakten(db).map((f, i) => (
              <div key={i} style={{ fontSize: 11.5, opacity: 0.85, padding: "2px 0", borderBottom: "1px solid rgba(255,255,255,.06)" }}>{f}</div>
            ))}
            <div style={{ fontSize: 10.5, opacity: 0.5, marginTop: 6 }}>Diese Fakten liegen im Langzeit-Gedächtnis und fließen automatisch in die Planung künftiger Ziele.</div>
          </div>
        )}

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          „Kein Agent ohne Trace, kein Commit ohne Verifier, keine Autonomie ohne Ledger." — RED MAX macht genau das sichtbar.
        </div>
      </div>
    </div>
  );
}

function statusLabel(run: RedMaxRun): string {
  switch (run.status) {
    case "laufend": return run.phase === "bauen" ? "bereit" : "läuft";
    case "warte_freigabe": return "Freigabe nötig";
    case "fertig": return "fertig";
    case "verworfen": return "verworfen";
    case "fehler": return "Fehler";
  }
}

function PhasenStepper({ phase }: { phase: RedMaxRun["phase"] }) {
  const aktiv = phasenIndex(phase);
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {PHASEN.map((p, i) => {
        const zustand = i < aktiv ? "fertig" : i === aktiv ? "aktiv" : "offen";
        return (
          <span
            key={p.id}
            className="wow-chip"
            style={{
              fontSize: 11,
              opacity: zustand === "offen" ? 0.4 : 1,
              background: zustand === "aktiv" ? "rgba(239,68,68,.22)" : zustand === "fertig" ? "rgba(74,222,128,.14)" : undefined,
            }}
          >
            {p.icon} {p.label}
          </span>
        );
      })}
    </div>
  );
}

function PlanAnsicht({ plan }: { plan: NonNullable<RedMaxRun["plan"]> }) {
  return (
    <div>
      {(plan.vorhanden || plan.fehlt) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 8, marginBottom: 10 }}>
          {plan.vorhanden && <Info titel="Vorhanden" text={plan.vorhanden} />}
          {plan.fehlt && <Info titel="Fehlt" text={plan.fehlt} />}
        </div>
      )}
      {plan.module.length > 0 && (
        <div style={{ marginBottom: 10, display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: 11.5, opacity: 0.6 }}>Module:</span>
          {plan.module.map((m, i) => <span key={i} className="wow-chip" style={{ fontSize: 11 }}>{m}</span>)}
        </div>
      )}
      <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Plan ({plan.schritte.length} Schritte)</div>
      {plan.schritte.map((s, i) => (
        <div key={i} style={{ padding: "5px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, opacity: 0.5 }}>{i + 1}.</span>
            <span className="wow-chip" style={{ fontSize: 10 }}>{s.werkzeug}</span>
            <b style={{ fontSize: 12.5 }}>{s.titel}</b>
            {s.pfad && <code style={{ fontSize: 11, opacity: 0.65 }}>{s.pfad}</code>}
          </div>
          {s.begruendung && <div style={{ fontSize: 11.5, opacity: 0.6, marginLeft: 22 }}>{s.begruendung}</div>}
        </div>
      ))}
      {plan.risiken.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 12, opacity: 0.8 }}>
          <span style={{ opacity: 0.6 }}>⚠️ Risiken:</span> {plan.risiken.join(" · ")}
        </div>
      )}
    </div>
  );
}

function SchritteListe({ schritte }: { schritte: RedMaxSchritt[] }) {
  const ico = (s: RedMaxSchritt["status"]) => (s === "ok" ? "✅" : s === "fehler" ? "⛔" : s === "uebersprungen" ? "⏭" : "◻️");
  return (
    <div>
      {schritte.map((s, i) => (
        <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "3px 2px", borderBottom: "1px solid rgba(255,255,255,.06)" }}>
          <span style={{ fontSize: 12 }}>{ico(s.status)}</span>
          <span style={{ fontSize: 12.5, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.titel}</span>
          {s.pfad && <code style={{ fontSize: 10.5, opacity: 0.6 }}>{s.pfad.split("/").pop()}</code>}
          {/* ⏱ 500er #401: Dauer je Schritt */}
          {s.dauerMs !== undefined && <span data-e2e="schritt-dauer" style={{ fontSize: 10.5, opacity: 0.5, whiteSpace: "nowrap" }}>{(s.dauerMs / 1000).toFixed(1)} s</span>}
          {s.detail && <span style={{ fontSize: 10.5, opacity: 0.55, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.detail}</span>}
        </div>
      ))}
    </div>
  );
}

function VerifySignale({ scan }: { scan: ScanBefund }) {
  const zeile = (label: string, n: number) => (
    <span className="wow-chip" style={{ fontSize: 11, opacity: n ? 1 : 0.5 }}>{label}: {n}</span>
  );
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
      {zeile("TODO/FIXME", scan.todos.length)}
      {zeile("Fehlende Importe", scan.fehlendeImporte.length)}
      {zeile("Ohne Test", scan.ohneTests.length)}
      {zeile("Große Dateien", scan.grosse.length)}
    </div>
  );
}

function RatUrteilZeile({ u }: { u: RedMaxRatUrteil }) {
  const ampel = u.ampel === "gruen" ? "🟢" : u.ampel === "gelb" ? "🟡" : "🔴";
  const rand = u.ampel === "gruen" ? "rgba(74,222,128,.35)" : u.ampel === "gelb" ? "rgba(250,204,21,.35)" : "rgba(239,68,68,.5)";
  return (
    <div className="wow-card" style={{ padding: 8, borderLeft: `3px solid ${rand}` }}>
      <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 2 }}>
        <span style={{ fontSize: 13 }}>{ampel}</span>
        <span style={{ fontSize: 12 }}>{u.icon}</span>
        <b style={{ fontSize: 12 }}>{u.label}</b>
        {u.revidiert && <span style={{ fontSize: 10, opacity: 0.6 }} title="Ein anderes Rats-Mitglied stoppte in Runde 1 — alle Rollen haben erneut Stellung genommen">🔁 2. Runde</span>}
      </div>
      <div style={{ fontSize: 11.5, opacity: 0.85, lineHeight: 1.45 }}>{u.urteil}</div>
    </div>
  );
}

function Info({ titel, text }: { titel: string; text: string }) {
  return (
    <div className="wow-card" style={{ padding: 10 }}>
      <div style={{ fontSize: 10.5, opacity: 0.55, textTransform: "uppercase", letterSpacing: 0.5 }}>{titel}</div>
      <div style={{ fontSize: 12.5 }}>{text}</div>
    </div>
  );
}
