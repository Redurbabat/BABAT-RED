import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import { AGENTS, findAgent, type RedAgent } from "../data/agents";
import { chatMitAgent, ollamaErreichbar, type ChatMessage } from "../services/OllamaService";
import { addFakt, delFakt, merkeEreignis } from "../services/MemoryService";
import { leseRedOs, ros, offeneAufgaben } from "../../wissen/services/WissenService";
import { uebernimmAufgabe } from "../services/AutomationService";
import { Markdown } from "../../wissen/components/Markdown";
import type { DB } from "../../../database/schema";

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 10, padding: 16 };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 };

export function RedAiView({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [agentId, setAgentId] = useState<string | null>(null);
  const agent = agentId ? findAgent(agentId) : null;

  if (agent) {
    return <AgentChat agent={agent} onZurueck={() => setAgentId(null)} showToast={showToast} />;
  }

  const r = leseRedOs(db);
  const aufgaben = offeneAufgaben(r.notizen).slice(0, 6);

  return (
    <div>
      <h1>🤖 RED AI</h1>
      <p style={{ color: "var(--muted-c)", fontSize: 13, marginTop: -6, marginBottom: 16 }}>
        Dein Agenten-Team. Jeder Agent hat Rolle, Ziele und Regeln (definiert in <code>/brain/agents</code>) und kennt dein Gedächtnis.
      </p>

      {/* Agenten-Raster */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 10, marginBottom: 16 }}>
        {AGENTS.map((a) => (
          <div
            key={a.id}
            className="glass"
            onClick={() => setAgentId(a.id)}
            style={{ ...panel, cursor: "pointer", borderTop: `2px solid ${a.farbe}` }}
          >
            <div style={{ fontSize: 22 }}>{a.emoji}</div>
            <div style={{ fontWeight: 650, margin: "4px 0 2px" }}>{a.name}</div>
            <div style={{ fontSize: 12, color: "var(--muted-c)", lineHeight: 1.45 }}>{a.rolle.split(".")[0]}.</div>
          </div>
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

        {/* Gedächtnis */}
        <Gedaechtnis />

        {/* Ollama-Einstellungen */}
        <OllamaEinstellungen showToast={showToast} />
      </div>
    </div>
  );
}

function Gedaechtnis() {
  const [db, update] = useDB();
  const m = leseRedOs(db).memory;
  const [neu, setNeu] = useState("");
  return (
    <div style={panel}>
      <div style={panelTitle}>🧬 Langzeit-Gedächtnis (Fakten)</div>
      {m.langzeit.length ? m.langzeit.map((f) => (
        <div key={f.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0", fontSize: 12.5 }}>
          <span style={{ flex: 1 }}>{f.text}</span>
          <button onClick={() => update(delFakt(f.id))} style={{ fontSize: 11, padding: "2px 7px" }} aria-label="Fakt löschen">✕</button>
        </div>
      )) : (
        <div style={{ fontSize: 13, color: "var(--muted-c)", marginBottom: 8 }}>Dauerhafte Wahrheiten, die jeder Agent kennt (z.B. „Zahltag am 25.").</div>
      )}
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input placeholder="Neuen Fakt merken…" value={neu} onChange={(e) => setNeu(e.target.value)} style={{ flex: 1 }} onKeyDown={(e) => { if (e.key === "Enter" && neu.trim()) { update(addFakt(neu)); setNeu(""); } }} />
        <button onClick={() => { if (neu.trim()) { update(addFakt(neu)); setNeu(""); } }}>＋</button>
      </div>
      {m.mittelfristig[0] && (
        <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 10, borderTop: "1px solid var(--border-c)", paddingTop: 8 }}>
          <b>Woche {m.mittelfristig[0].woche}:</b> {m.mittelfristig[0].zusammenfassung}
        </div>
      )}
    </div>
  );
}

function OllamaEinstellungen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const r = leseRedOs(db);
  const [status, setStatus] = useState<"unbekannt" | "ok" | "offline">("unbekannt");

  const setzen = (patch: Partial<{ ollamaUrl: string; ollamaModel: string }>) =>
    update((d: DB) => { Object.assign(ros(d), patch); });

  const testen = async () => {
    setStatus("unbekannt");
    const ok = await ollamaErreichbar(r.ollamaUrl);
    setStatus(ok ? "ok" : "offline");
    showToast(ok ? "🟢 Ollama verbunden!" : "🔴 Ollama nicht erreichbar.");
  };

  return (
    <div style={panel}>
      <div style={panelTitle}>🦙 Lokale KI (Ollama)</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
          Server-Adresse
          <input value={r.ollamaUrl} onChange={(e) => setzen({ ollamaUrl: e.target.value })} style={{ width: "100%", marginTop: 3 }} />
        </label>
        <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
          Modell
          <input value={r.ollamaModel} onChange={(e) => setzen({ ollamaModel: e.target.value })} style={{ width: "100%", marginTop: 3 }} />
        </label>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={testen}>Verbindung testen</button>
          {status === "ok" && <span style={{ color: "#3fb950", fontSize: 12 }}>🟢 verbunden</span>}
          {status === "offline" && <span style={{ color: "#e5534b", fontSize: 12 }}>🔴 nicht erreichbar</span>}
        </div>
      </div>
      <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 10, lineHeight: 1.5 }}>
        Einrichtung auf deinem Laptop: <code>ollama.com</code> installieren, dann<br />
        <code>ollama pull llama3.2</code> und starten mit <code>OLLAMA_ORIGINS=* ollama serve</code><br />
        (ohne <code>OLLAMA_ORIGINS</code> blockiert der Browser die Verbindung). Alles bleibt auf deinem Gerät.
      </div>
    </div>
  );
}

/* ===== Chat mit einem Agenten ===== */
function AgentChat({ agent, onZurueck, showToast }: { agent: RedAgent; onZurueck: () => void; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [frage, setFrage] = useState("");
  const [laedt, setLaedt] = useState(false);
  const endeRef = useRef<HTMLDivElement>(null);

  const chat = leseRedOs(db).chats.find((c) => c.agentId === agent.id);
  const nachrichten = chat?.nachrichten || [];

  useEffect(() => {
    endeRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [nachrichten.length, laedt]);

  const senden = async () => {
    const text = frage.trim();
    if (!text || laedt) return;
    setFrage("");
    setLaedt(true);
    update((d: DB) => {
      const r = ros(d);
      let c = r.chats.find((x) => x.agentId === agent.id);
      if (!c) { c = { agentId: agent.id, nachrichten: [] }; r.chats = [...r.chats, c]; }
      c.nachrichten = [...c.nachrichten, { rolle: "user", text, zeit: new Date().toISOString() }];
    });
    try {
      const verlauf: ChatMessage[] = nachrichten.map((n) => ({ role: n.rolle === "user" ? "user" : "assistant", content: n.text }));
      const { text: antwort, echteKi } = await chatMitAgent(dbStore.getSnapshot(), agent, verlauf, text);
      update((d: DB) => {
        const c = ros(d).chats.find((x) => x.agentId === agent.id)!;
        c.nachrichten = [...c.nachrichten, { rolle: "agent", text: antwort, zeit: new Date().toISOString() }];
        merkeEreignis(`Chat mit ${agent.name}${echteKi ? "" : " (Vorlagen-Modus)"}: ${text.slice(0, 60)}`, "agenten")(d);
      });
    } finally {
      setLaedt(false);
    }
  };

  const leeren = () => {
    if (!window.confirm(`Chat-Verlauf mit ${agent.name} löschen?`)) return;
    update((d: DB) => { ros(d).chats = ros(d).chats.filter((c) => c.agentId !== agent.id); });
    showToast("🧹 Verlauf gelöscht.");
  };

  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <button onClick={onZurueck} aria-label="Zurück">←</button>
        <div style={{ fontSize: 22 }}>{agent.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 650 }}>{agent.name}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted-c)" }}>{agent.rolle.split(".")[0]}.</div>
        </div>
        {nachrichten.length > 0 && <button onClick={leeren} style={{ fontSize: 12 }}>🧹 Leeren</button>}
      </div>

      <div style={{ ...panel, minHeight: 320, maxHeight: 480, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
        {nachrichten.length === 0 && (
          <div style={{ color: "var(--muted-c)", fontSize: 13 }}>
            <b>{agent.name}</b> hilft dir bei: {agent.ziele.join(" · ")}
          </div>
        )}
        {nachrichten.map((n, i) => (
          <div key={i} style={{ alignSelf: n.rolle === "user" ? "flex-end" : "flex-start", maxWidth: "85%" }}>
            <div
              style={{
                background: n.rolle === "user" ? "var(--accent-c)" : "var(--panel-2)",
                color: n.rolle === "user" ? "#fff" : "var(--text-c)",
                borderRadius: 12,
                padding: "8px 12px",
                fontSize: 13.5,
                lineHeight: 1.55,
              }}
            >
              {n.rolle === "agent" ? <Markdown text={n.text} /> : n.text}
            </div>
          </div>
        ))}
        {laedt && <div style={{ color: "var(--muted-c)", fontSize: 13 }}>{agent.emoji} denkt…</div>}
        <div ref={endeRef} />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input
          placeholder={`${agent.name} fragen…`}
          value={frage}
          onChange={(e) => setFrage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && senden()}
          style={{ flex: 1 }}
          autoFocus
        />
        <button onClick={senden} disabled={laedt || !frage.trim()} style={{ background: "var(--accent-c)", color: "#fff" }}>
          Senden
        </button>
      </div>
    </div>
  );
}
