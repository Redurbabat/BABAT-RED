import { useCallback, useEffect, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import type { LoopAufgabe, LoopModellWahl } from "../../../database/schema";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  leseLoop, addAufgabe, beantworteGate, setzeNotAus, findeAufgabe,
  aufgabenTier, starteAufgabe, naechsteOffene, setzeGateRat, istKritisch,
} from "./services/LoopKernService";
import { fuehreAufgabeAus } from "./services/LoopEngineService";
import { ziehAktionen, ziehTermine, uebernehmeAktionen, uebernehmeErinnerungen, uebernehmeTermine } from "./services/LoopWerkzeugeService";
import { holeRatFuerText } from "../redmax/services/RedCeoService";
import { loopAgenten, darfWerkzeug } from "./services/LoopAgentsService";
import { LOOP_VORLAGEN } from "./data/loopVorlagen";
import { TIER_LABEL } from "../trust/services/TrustService";
import { LoopTracePanel, LoopGovernancePanel, LoopWiederkehrendPanel } from "./components/LoopPanels";

/* ============================================================
 * 🔄 RED Loop OS — die Orchestrierungs-Zentrale (TEAM LOOP).
 * Aufgabe eingeben → kontrollierter Loop (Plan → Handeln → Validieren →
 * Human Gate) mit harten Stopp-Bedingungen, Live-Trace, Gate-Postfach,
 * Not-Aus und Governance (Trust-Stufen + Kosten). Steuert Agenten NUR
 * innerhalb von BABAT RED — keine unbeaufsichtigte Autonomie.
 * ============================================================ */

const AKZENT = "#e0404d";

const STATUS_LABEL: Record<LoopAufgabe["status"], string> = {
  offen: "🕓 offen", laufend: "🔄 läuft", warte_gate: "✋ wartet auf dich",
  fertig: "✅ fertig", gestoppt: "⛔ gestoppt", fehler: "💥 Fehler",
};

export function RedLoopOs({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const [ziel, setZiel] = useState("");
  const [agentWahl, setAgentWahl] = useState("pm");
  const [modellWahl, setModellWahl] = useState<LoopModellWahl>("auto");
  const [ratLaeuft, setRatLaeuft] = useState<string | null>(null);
  const laufendeRef = useRef<Set<string>>(new Set());

  const l = leseLoop(db);
  const agenten = loopAgenten(db);
  const offeneGates = l.gate.filter((g) => g.status === "offen");

  /* Der Runner: treibt EINE Aufgabe durch die Engine (mit allen Stopps).
   * Doppelstart-Schutz über laufendeRef; DB-Zugriff immer off-snapshot. */
  const runner = useCallback(async (id: string) => {
    if (laufendeRef.current.has(id)) return;
    laufendeRef.current.add(id);
    try {
      await fuehreAufgabeAus({ holeDb: () => dbStore.getSnapshot(), update }, id);
    } finally {
      laufendeRef.current.delete(id);
    }
  }, [update]);

  const starte = useCallback((z: string, agent = "pm", wahl: LoopModellWahl = "auto"): string => {
    const { id, mutator } = addAufgabe(z, agent, wahl);
    update(mutator);
    void runner(id);
    return id;
  }, [update, runner]);

  const starteAusFeld = () => {
    if (!ziel.trim()) return;
    if (leseLoop(dbStore.getSnapshot()).notAus) { showToast("⛔ Not-Aus aktiv — erst freigeben."); return; }
    starte(ziel.trim(), agentWahl, modellWahl);
    setZiel("");
    showToast("🔄 Loop gestartet.");
  };

  /* Queue-Abarbeitung: alle offenen Aufgaben NACHEINANDER (ein Loop zur Zeit).
   * Aufgaben, die am Gate halten, bleiben dort stehen — es geht mit der nächsten weiter. */
  const starteAlle = useCallback(async () => {
    for (;;) {
      const snap = dbStore.getSnapshot();
      if (leseLoop(snap).notAus) return;
      const next = naechsteOffene(snap);
      if (!next) return;
      await runner(next.id);
    }
  }, [runner]);

  const antworteGate = useCallback((gateId: string, ja: boolean) => {
    const g = leseLoop(dbStore.getSnapshot()).gate.find((x) => x.id === gateId);
    update(beantworteGate(gateId, ja));
    if (ja && g) {
      const a = findeAufgabe(dbStore.getSnapshot(), g.aufgabeId);
      if (a?.status === "laufend") void runner(a.id); // Schritt freigegeben → weiterlaufen
    }
  }, [update, runner]);

  /* 🧠 RED-CEO-Rat zum Gate-Vorschlag einholen — rein beratend (Muster RED MAX). */
  const holeRat = useCallback(async (gateId: string) => {
    const snap = dbStore.getSnapshot();
    const g = leseLoop(snap).gate.find((x) => x.id === gateId);
    if (!g || ratLaeuft) return;
    const a = findeAufgabe(snap, g.aufgabeId);
    setRatLaeuft(gateId);
    try {
      const rat = await holeRatFuerText(snap, `Ziel: ${a?.ziel || "?"}\n\nVorschlag/Ergebnis des Loops:\n${g.vorschlag}`);
      update(setzeGateRat(gateId, rat));
    } finally {
      setRatLaeuft(null);
    }
  }, [update, ratLaeuft]);

  /* Debug-Handle für E2E (Muster __redRecall/__uniGraph). */
  useEffect(() => {
    const w = window as unknown as { __redLoop?: unknown };
    w.__redLoop = {
      starte,
      lege: (z: string, agent = "pm") => { const { id, mutator } = addAufgabe(z, agent); update(mutator); return id; },
      starteAlle,
      uebernehmeAktionen: (id: string) => update(uebernehmeAktionen(id)),
      state: () => leseLoop(dbStore.getSnapshot()),
      gate: antworteGate,
      notAus: (an: boolean) => update(setzeNotAus(an)),
    };
    return () => { delete w.__redLoop; };
  }, [starte, starteAlle, antworteGate, update]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>🔄 RED Loop OS</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Kontrollierte Agenten-Loops: Plan → Handeln → Validieren → Human Gate. Harte Stopp-Bedingungen, alles im Trace.
            </div>
          </div>
          {l.notAus ? (
            <button className="wow-btn" data-e2e="notaus-frei" style={{ fontWeight: 700 }} onClick={() => { update(setzeNotAus(false)); showToast("Loops wieder freigegeben."); }}>
              ✅ Not-Aus lösen
            </button>
          ) : (
            <button className="wow-btn" data-e2e="notaus" style={{ fontWeight: 800, background: "rgba(239,68,68,0.25)", border: "1px solid rgba(239,68,68,0.6)" }}
              onClick={() => { update(setzeNotAus(true)); showToast("⛔ Not-Aus — alle Loops angehalten."); }}>
              🛑 NOT-AUS
            </button>
          )}
        </div>

        {l.notAus && (
          <div className="wow-card" style={{ padding: 12, marginBottom: 12, border: "1px solid rgba(239,68,68,0.5)", fontSize: 13 }} data-e2e="notaus-banner">
            ⛔ <b>Not-Aus aktiv.</b> Alle Loops sind angehalten; neue starten nicht, bis du sie wieder freigibst.
          </div>
        )}

        {/* Aufgabe eingeben → Loop startet */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Neue Aufgabe</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
            {LOOP_VORLAGEN.map((v) => (
              <button key={v.id} className="wow-chip" style={{ fontSize: 11.5, cursor: "pointer" }} title={v.ziel}
                onClick={() => { setZiel(v.ziel); setAgentWahl(v.agent); }}>
                {v.icon} {v.name}
              </button>
            ))}
          </div>
          <input value={ziel} onChange={(e) => setZiel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") starteAusFeld(); }}
            placeholder="z. B. Fasse meine Woche zusammen" aria-label="Ziel" data-e2e="loop-ziel" autoComplete="off"
            style={{ width: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 10, color: "inherit", padding: "10px 12px", fontSize: 14 }} />
          <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select value={agentWahl} onChange={(e) => setAgentWahl(e.target.value)} aria-label="Agent"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, color: "inherit", padding: "6px 8px", fontSize: 12.5 }}>
              {agenten.map((e) => <option key={e.agent.id} value={e.agent.id}>{e.agent.emoji} {e.agent.name} — {e.werkzeuge.join("/")}</option>)}
            </select>
            <select value={modellWahl} onChange={(e) => setModellWahl(e.target.value as LoopModellWahl)} aria-label="Modell-Routing"
              style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, color: "inherit", padding: "6px 8px", fontSize: 12.5 }}>
              <option value="auto">🧭 Router: automatisch</option>
              <option value="lokal">💻 nur lokal (Ollama)</option>
              <option value="cloud">☁️ Cloud</option>
            </select>
            <button className="wow-btn primary" data-e2e="loop-start" style={{ fontWeight: 700 }} onClick={starteAusFeld}>▶ Loop starten</button>
          </div>
          <div style={{ fontSize: 11, opacity: 0.5, marginTop: 6 }}>
            Neue Aufgabentypen starten bei 👀 Watch — Übernahme nur nach deiner Freigabe. Kritisches (Löschen/Geld/Merge/Auth) hält IMMER am Gate.
          </div>
        </div>

        {/* Human-Gate-Postfach */}
        {offeneGates.length > 0 && (
          <div className="wow-card" style={{ padding: 14, marginBottom: 12, border: `1px solid ${AKZENT}66` }} data-e2e="gate-postfach">
            <div style={{ fontWeight: 700, marginBottom: 8 }}>✋ Human Gate — du entscheidest ({offeneGates.length})</div>
            {offeneGates.map((g) => {
              const a = l.aufgaben.find((x) => x.id === g.aufgabeId);
              return (
                <div key={g.id} style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)", marginBottom: 6 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600 }}>{a?.ziel || g.aufgabeId}</div>
                  <div style={{ fontSize: 12, opacity: 0.7, margin: "2px 0 6px" }}>{g.grund}</div>
                  {g.vorschlag && <details style={{ fontSize: 12, opacity: 0.8, marginBottom: 6 }}><summary style={{ cursor: "pointer" }}>Vorschlag ansehen</summary><pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: "6px 0 0" }}>{g.vorschlag}</pre></details>}
                  {g.rat && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 6 }} data-e2e="gate-rat">
                      {g.rat.map((u) => (
                        <div key={u.agent} style={{ display: "flex", gap: 8, alignItems: "baseline", fontSize: 12, padding: "4px 8px", borderRadius: 8, background: "rgba(255,255,255,0.04)" }}>
                          <span style={{ flexShrink: 0 }}>{u.ampel === "rot" ? "🔴" : u.ampel === "gelb" ? "🟡" : "🟢"} {u.icon} <b>{u.label}</b></span>
                          <span style={{ opacity: 0.75, overflowWrap: "anywhere" }}>{u.urteil}</span>
                        </div>
                      ))}
                      <div style={{ fontSize: 10.5, opacity: 0.5 }}>Rein beratend — du entscheidest.</div>
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="wow-btn primary" data-e2e="gate-ja" style={{ fontSize: 12.5 }} onClick={() => antworteGate(g.id, true)}>✅ Ja, freigeben</button>
                    <button className="wow-btn" data-e2e="gate-nein" style={{ fontSize: 12.5 }} onClick={() => antworteGate(g.id, false)}>❌ Nein</button>
                    {!g.rat && (
                      <button className="wow-btn" data-e2e="gate-rat-holen" style={{ fontSize: 12.5 }} disabled={!!ratLaeuft} onClick={() => void holeRat(g.id)}>
                        {ratLaeuft === g.id ? "🧠 Rat berät…" : "🧠 RED CEO: Rat einholen"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Queue */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }} data-e2e="loop-queue">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
            <div style={{ fontWeight: 700 }}>Queue</div>
            {l.aufgaben.filter((a) => a.status === "offen").length > 0 && !l.notAus && (
              <button className="wow-chip" data-e2e="alle-starten" style={{ fontSize: 12, cursor: "pointer" }} onClick={() => void starteAlle()}>
                ▶ Alle offenen starten ({l.aufgaben.filter((a) => a.status === "offen").length})
              </button>
            )}
          </div>
          {l.aufgaben.length === 0 && (
            <div style={{ fontSize: 12.5, opacity: 0.55 }}>Leer — gib oben eine Aufgabe ein. Der Loop erfindet nie eigene Aufgaben.</div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            {l.aufgaben.slice(0, 14).map((a) => {
              // 1× je Zeile parsen (Review-Fix W7) — vorher lief zieh* bis zu 6× je Render.
              // Nur ANWENDBARE (nicht-kritische) Zeilen zählen fürs Label/den Button
              // (Review-Fix W8: sonst verspricht „N Aktionen" mehr, als übernommen wird —
              // kritische Zeilen bleiben bewusst in der Notiz). Toast nennt die Übersprungenen.
              const fertig = a.status === "fertig" && !!a.ergebnis;
              const aktionen = (fertig ? ziehAktionen(a.ergebnis || "") : []).filter((t) => !istKritisch(t));
              const termineRoh = fertig ? ziehTermine(a.ergebnis || "") : [];
              const termine = termineRoh.filter((t) => !istKritisch(t.text));
              const kritN = fertig ? ziehAktionen(a.ergebnis || "").filter(istKritisch).length + termineRoh.filter((t) => istKritisch(t.text)).length : 0;
              const kritHinweis = kritN > 0 ? ` (${kritN} kritische Zeile${kritN === 1 ? "" : "n"} bleiben in der Notiz)` : "";
              const uebernahmen = fertig ? [
                { key: "aktionen", zeige: !a.aktionenUebernommen && darfWerkzeug(a.agent, "aufgabe") && aktionen.length > 0, e2e: "aktionen-uebernehmen", label: `📋 ${aktionen.length} Aktionen als Aufgaben übernehmen`, toast: `📋 Aktionen als Aufgaben übernommen.${kritHinweis}`, mutator: uebernehmeAktionen },
                { key: "erinnerungen", zeige: !a.erinnerungenUebernommen && darfWerkzeug(a.agent, "erinnerung") && termine.length > 0, e2e: "erinnerungen-uebernehmen", label: `⏰ ${termine.length} Termine als Erinnerungen übernehmen`, toast: `⏰ Termine als Erinnerungen übernommen.${kritHinweis}`, mutator: uebernehmeErinnerungen },
                { key: "termine", zeige: !a.termineUebernommen && darfWerkzeug(a.agent, "termin") && termine.length > 0, e2e: "termine-uebernehmen", label: `📅 ${termine.length} in den Kalender eintragen`, toast: `📅 In den Kalender eingetragen.${kritHinweis}`, mutator: uebernehmeTermine },
              ].filter((u) => u.zeige) : [];
              return (
              <div key={a.id} style={{ padding: "7px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}>{a.ziel}</span>
                  <span style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                    <span className="wow-chip" style={{ fontSize: 11 }}>{a.agent}</span>
                    <span className="wow-chip" style={{ fontSize: 11 }}>{TIER_LABEL[aufgabenTier(db, a.typ)].split(" ")[0]} {a.typ}</span>
                    <span style={{ fontSize: 12 }}>{STATUS_LABEL[a.status]}</span>
                    {a.status === "offen" && !l.notAus && (
                      <button className="wow-chip" style={{ fontSize: 11.5, cursor: "pointer" }} onClick={() => { update(starteAufgabe(a.id)); void runner(a.id); }}>▶ Start</button>
                    )}
                  </span>
                </div>
                <div style={{ fontSize: 11, opacity: 0.55, marginTop: 2 }}>
                  {a.zyklen} Zyklen · ${a.kosten.toFixed(4)}{a.stoppGrund ? ` · ${a.stoppGrund}` : ""}
                </div>
                {uebernahmen.map((u) => (
                  <button key={u.key} className="wow-chip" data-e2e={u.e2e} style={{ fontSize: 11.5, cursor: "pointer", marginTop: 4, marginRight: 6 }}
                    onClick={() => { update(u.mutator(a.id)); showToast(u.toast); }}>
                    {u.label}
                  </button>
                ))}
              </div>
              );
            })}
          </div>
        </div>

        {/* Live-Trace */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>Live-Trace</div>
          <LoopTracePanel trace={l.trace} />
        </div>

        {/* Wiederkehrend (Conductor legt Fälliges in die Queue) */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontWeight: 700 }}>🔁 Wiederkehrend</div>
            <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("conductor")}>🔁 Conductor →</button>
          </div>
          <LoopWiederkehrendPanel db={db} update={update} />
        </div>

        {/* Governance */}
        <div className="wow-card" style={{ padding: 14, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
            <div style={{ fontWeight: 700 }}>Governance</div>
            <span style={{ display: "flex", gap: 8 }}>
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("trust")}>🛡 Trust-Ledger →</button>
              <button className="wow-chip" style={{ fontSize: 12 }} onClick={() => onNavigate("ops")}>⚙️ Ops →</button>
            </span>
          </div>
          <LoopGovernancePanel db={db} update={update} />
        </div>

        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>
          RED Loop OS orchestriert Agenten INNERHALB von BABAT RED — keine unbeaufsichtigte Kontrolle über Repo oder echte Daten.
          Start immer beobachtend (Watch), autonomer nur mit bewährter Zuverlässigkeit.
        </div>
      </div>
    </div>
  );
}
