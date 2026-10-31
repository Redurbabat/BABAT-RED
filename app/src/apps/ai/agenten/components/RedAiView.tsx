import { useState } from "react";
import { Bot } from "lucide-react";
import { useDB } from "../../../../hooks/useDB";
import { findAgent, gruppiereAgenten } from "../data/agents";
import { leseAgenten, mitAnpassung } from "../services/AgentConfigService";
import { KlappGruppe } from "../../../../components/standard/KlappGruppe";
import { BatchKartenGenerator } from "./BatchKartenGenerator";
import { WissensQaPanel } from "../../wissensqa/WissensQaPanel";
import { WochenReport } from "./WochenReport";
import { leseRedOs, offeneAufgaben } from "../../../brain/wissen/services/WissenService";
import { uebernimmAufgabe } from "../services/AutomationService";
import { capabilityHealth, statusLabel } from "../../kernel/health/HealthState";
import type { TabId } from "../../../../app/redOsSpaces";
import { panel, panelTitle } from "./agentPanelStyles";
import { AgentChat } from "./AgentChat";
import { Gedaechtnis } from "./Gedaechtnis";
import { OllamaEinstellungen } from "./OllamaEinstellungen";
export { extrahiereAufgaben } from "../services/extrahiereAufgaben";
import "./RedAiView.css";
export function RedAiView({ showToast, onNavigate }: { showToast: (msg: string) => void; onNavigate?: (tab: TabId) => void }) {
  const [db, update] = useDB();
  const [agentId, setAgentId] = useState<string | null>(null);
  const agentRoh = agentId ? findAgent(agentId) : null;
  const agent = agentRoh ? mitAnpassung(db, agentRoh) : null;

  if (agent) {
    return <AgentChat agent={agent} onZurueck={() => setAgentId(null)} onWechsel={(id) => setAgentId(id)} showToast={showToast} onNavigate={onNavigate} />;
  }

  const r = leseRedOs(db);
  const aufgaben = offeneAufgaben(r.notizen).slice(0, 6);

  return (
    <div className="wow-view red-ai-view">
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">AI · RED Council</p>
          <h1><Bot size={34} aria-hidden="true" /> RED AI</h1>
          <p>
            Dein Agenten-Team. Jeder Agent hat Rolle, Ziele und Regeln (definiert in <code>/brain/agents</code>) und kennt dein Gedächtnis.
          </p>
        </div>
      </section>

      {/* 🔎 500er #386: Frag dein Wissen — Q&A geerdet auf die eigenen Notizen, mit Quellen-Chips. */}
      <WissensQaPanel showToast={showToast} onNavigate={onNavigate} />

      {/* Agenten-Raster — gruppiert (Apple/Notion-Prinzip): Kern immer offen,
          Fachgruppen zeigen 2–3, Rest hinter „Weitere…". Skaliert auf 50+. */}
      <div style={{ marginBottom: 16 }}>
        {gruppiereAgenten(leseAgenten(db)).map(({ gruppe, mitglieder }) => (
          <KlappGruppe
            key={gruppe.id}
            id={`agenten.${gruppe.id}`}
            titel={gruppe.titel}
            sichtbar={gruppe.sichtbar}
            weitereLabel={`Weitere ${gruppe.titel.replace(/^\S+\s/, "")}-Agenten`}
            rasterKlasse="klapp-raster-agenten"
            kinder={mitglieder.map((a) => {
              // 🏷 Auto-Titel (500er #384): erste Nutzer-Frage des Chats, gekürzt —
              // rein abgeleitet, kein neues Schema-Feld.
              const erste = r.chats.find((c) => c.agentId === a.id)?.nachrichten.find((n) => n.rolle === "user")?.text;
              return (
                <div
                  key={a.id}
                  className="glass"
                  onClick={() => setAgentId(a.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); setAgentId(a.id); } }}
                  aria-label={`Agent ${a.name} öffnen`}
                  style={{ ...panel, cursor: "pointer", borderTop: `2px solid ${a.farbe}` }}
                >
                  <div style={{ fontSize: 22 }}>{a.emoji}</div>
                  <div style={{ fontWeight: 650, margin: "4px 0 2px" }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: "var(--muted-c)", lineHeight: 1.45 }}>{a.rolle.split(".")[0]}.</div>
                  {erste && (
                    <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 4, opacity: 0.85, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      💬 „{erste.slice(0, 42)}{erste.length > 42 ? "…" : ""}"
                    </div>
                  )}
                </div>
              );
            })}
          />
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 14 }}>
        {/* Automatik-Log */}
        <div style={panel}>
          <div style={panelTitle}>⚙️ Automatik (Daily Brain Update)</div>
          {r.automatikLog.length ? r.automatikLog.slice(0, 8).map((e) => (
            <div key={e.id} style={{ fontSize: 12.5, padding: "5px 0", borderBottom: "1px solid var(--border-c)", display: "flex", gap: 7 }}>
              <span>{{ daily: "🌅", weekly: "🗓️", hinweis: "💡", aufgabe: "✅", duplikat: "👯", veraltet: "🕸️" }[e.typ]}</span>
              <span style={{ flex: 1 }}>{e.text}</span>
            </div>
          )) : (
            <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Läuft automatisch beim ersten Öffnen des Tages.</div>
          )}
        </div>

        {/* Aufgaben aus Notizen */}
        <div style={panel}>
          <div style={panelTitle}>📌 Aufgaben aus deinen Notizen</div>
          {aufgaben.length ? aufgaben.map((a, i) => (
            <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "5px 0", borderBottom: "1px solid var(--border-c)", fontSize: 12.5 }}>
              <span style={{ flex: 1 }}>{a.text} <span style={{ color: "var(--muted-c)", fontSize: 11 }}>· {a.notizTitel}</span></span>
              <button style={{ fontSize: 11, padding: "3px 8px" }} onClick={() => { update(uebernimmAufgabe(a.text, a.notizTitel)); showToast("✅ Als To-Do übernommen."); }}>
                → To-Do
              </button>
            </div>
          )) : (
            <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Aufgaben in Notizen schreibst du als <code>- [ ] Text</code>.</div>
          )}
        </div>

        {/* 🎴 500er #391: Batch-Karten-Generator (Notiz → Karten-Vorschläge) */}
        <BatchKartenGenerator showToast={showToast} />

        {/* 📊 500er #398: Wochen-KI-Report (opt-in) */}
        <WochenReport showToast={showToast} />

        {/* Gedächtnis */}
        <Gedaechtnis showToast={showToast} />

        {/* System-Zustand (RED Kernel A5 — Degraded-State) */}
        <div style={panel}>
          <div style={panelTitle}>🩺 System-Zustand</div>
          {capabilityHealth(db).map((c) => (
            <div key={c.id} style={{ display: "flex", gap: 8, alignItems: "baseline", padding: "5px 0", borderBottom: "1px solid var(--border-c)", fontSize: 12.5 }}>
              <span style={{ flexShrink: 0 }}>{statusLabel(c.status).split(" ")[0]}</span>
              <span style={{ flex: 1 }}><b>{c.label}</b> <span style={{ color: "var(--muted-c)" }}>· {c.detail}</span></span>
            </div>
          ))}
        </div>

        {/* Ollama-Einstellungen */}
        <OllamaEinstellungen showToast={showToast} />
      </div>
    </div>
  );
}
