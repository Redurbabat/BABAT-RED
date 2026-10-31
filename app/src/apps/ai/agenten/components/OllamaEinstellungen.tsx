import { useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { kiErreichbar, kiModelle } from "../services/OllamaService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import type { DB } from "../../../../database/schema";
import { contextBudget } from "../../kernel/context/ContextBudgetService";
import { panel, panelTitle } from "./agentPanelStyles";
import { CLOUD_PRESETS } from "../data/cloudPresets";
type ProviderPatch = Partial<{ kiProvider: "ollama" | "openai" | "anthropic"; ollamaUrl: string; ollamaModel: string; ollamaSecret: string; openaiUrl: string; openaiKey: string; openaiModel: string; anthropicKey: string; anthropicModel: string }>;

/* Empfohlene Claude-Modelle (Freitext bleibt möglich). */
const CLAUDE_MODELLE = ["claude-opus-4-8", "claude-sonnet-5", "claude-haiku-4-5"];

export function OllamaEinstellungen({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const r = leseRedOs(db);
  const provider = r.kiProvider === "openai" ? "openai" : r.kiProvider === "anthropic" ? "anthropic" : "ollama";
  const [status, setStatus] = useState<"unbekannt" | "ok" | "offline">("unbekannt");
  const [modelle, setModelle] = useState<string[]>([]);

  const setzen = (patch: ProviderPatch) =>
    update((d: DB) => { Object.assign(ros(d), patch); });

  const testen = async () => {
    setStatus("unbekannt");
    const ok = await kiErreichbar(dbStore.getSnapshot());
    setStatus(ok ? "ok" : "offline");
    if (ok) setModelle(await kiModelle(dbStore.getSnapshot()));
    showToast(ok ? "🟢 KI verbunden!" : "🔴 KI nicht erreichbar.");
  };

  return (
    <div style={panel}>
      <div style={panelTitle}>🧠 KI-Anbieter</div>

      {/* Umschalter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
        <button
          onClick={() => { setzen({ kiProvider: "ollama" }); setStatus("unbekannt"); setModelle([]); }}
          style={provider === "ollama" ? { background: "var(--accent-c)", color: "#fff" } : undefined}
        >
          🦙 Lokal (Ollama)
        </button>
        <button
          onClick={() => { setzen({ kiProvider: "openai" }); setStatus("unbekannt"); setModelle([]); }}
          style={provider === "openai" ? { background: "var(--accent-c)", color: "#fff" } : undefined}
        >
          ☁️ Cloud (OpenAI-kompatibel)
        </button>
        <button
          onClick={() => { setzen({ kiProvider: "anthropic" }); setStatus("unbekannt"); setModelle([]); }}
          style={provider === "anthropic" ? { background: "var(--accent-c)", color: "#fff" } : undefined}
        >
          🧠 Claude (Anthropic)
        </button>
      </div>

      {provider === "ollama" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Server-Adresse <span style={{ color: "var(--muted-c)" }}>· Ollama direkt oder die Bridge</span>
            <input value={r.ollamaUrl} onChange={(e) => setzen({ ollamaUrl: e.target.value })} placeholder="http://localhost:11434 oder http://localhost:8787" style={{ width: "100%", marginTop: 3 }} />
          </label>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Bridge-Secret <span style={{ color: "var(--muted-c)" }}>· optional, nur mit Bridge</span>
            <input
              type="password"
              value={r.ollamaSecret || ""}
              onChange={(e) => setzen({ ollamaSecret: e.target.value })}
              placeholder="leer lassen bei direkter Ollama-Verbindung"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="off"
              style={{ width: "100%", marginTop: 3 }}
            />
          </label>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Modell
            {modelle.length ? (
              <select value={r.ollamaModel} onChange={(e) => setzen({ ollamaModel: e.target.value })} style={{ width: "100%", marginTop: 3 }}>
                {!modelle.includes(r.ollamaModel) && <option value={r.ollamaModel}>{r.ollamaModel}</option>}
                {modelle.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <input value={r.ollamaModel} onChange={(e) => setzen({ ollamaModel: e.target.value })} placeholder="z.B. qwen3:8b" style={{ width: "100%", marginTop: 3 }} />
            )}
          </label>
        </div>
      ) : provider === "anthropic" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 11.5, color: "var(--muted-c)", lineHeight: 1.5 }}>
            Anthropics Claude direkt aus dem Browser (via <code>anthropic-dangerous-direct-browser-access</code>). Dein Schlüssel bleibt nur lokal. Schlüssel holen:{" "}
            <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-c)" }}>console.anthropic.com</a>
          </div>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            API-Schlüssel <span style={{ color: "var(--red-gold-ink)" }}>· nur lokal gespeichert</span>
            <input
              type="password"
              value={r.anthropicKey || ""}
              onChange={(e) => setzen({ anthropicKey: e.target.value })}
              placeholder="sk-ant-…"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="off"
              style={{ width: "100%", marginTop: 3 }}
            />
          </label>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Modell
            {modelle.length ? (
              <select value={r.anthropicModel || ""} onChange={(e) => setzen({ anthropicModel: e.target.value })} style={{ width: "100%", marginTop: 3 }}>
                {r.anthropicModel && !modelle.includes(r.anthropicModel) && <option value={r.anthropicModel}>{r.anthropicModel}</option>}
                {modelle.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <select value={r.anthropicModel || "claude-opus-4-8"} onChange={(e) => setzen({ anthropicModel: e.target.value })} style={{ width: "100%", marginTop: 3 }}>
                {!CLAUDE_MODELLE.includes(r.anthropicModel || "claude-opus-4-8") && <option value={r.anthropicModel}>{r.anthropicModel}</option>}
                {CLAUDE_MODELLE.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            )}
          </label>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {(() => {
            const aktiv = CLOUD_PRESETS.find((p) => p.url && p.url === r.openaiUrl)?.id ?? (r.openaiUrl ? "custom" : "groq");
            const preset = CLOUD_PRESETS.find((p) => p.id === aktiv);
            return (
              <>
                <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
                  Anbieter-Vorlage <span style={{ color: "#3fb950" }}>· URL + Modell werden gesetzt, du gibst nur den Schlüssel ein</span>
                  <select
                    value={aktiv}
                    onChange={(e) => {
                      const p = CLOUD_PRESETS.find((x) => x.id === e.target.value);
                      if (!p) return;
                      setzen({ openaiUrl: p.url, openaiModel: p.model });
                      setStatus("unbekannt"); setModelle([]);
                    }}
                    style={{ width: "100%", marginTop: 3 }}
                  >
                    {CLOUD_PRESETS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                  </select>
                </label>
                {preset && preset.keyUrl && (
                  <div style={{ fontSize: 11.5, color: "var(--muted-c)", lineHeight: 1.5 }}>
                    {preset.hinweis} Schlüssel holen:{" "}
                    <a href={preset.keyUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-c)" }}>{preset.keyUrl.replace(/^https:\/\//, "")}</a>
                  </div>
                )}
              </>
            );
          })()}
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Basis-URL
            <input value={r.openaiUrl || ""} onChange={(e) => setzen({ openaiUrl: e.target.value })} placeholder="https://api.groq.com/openai/v1" style={{ width: "100%", marginTop: 3 }} />
          </label>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            API-Schlüssel <span style={{ color: "var(--red-gold-ink)" }}>· nur lokal gespeichert</span>
            <input
              type="password"
              value={r.openaiKey || ""}
              onChange={(e) => setzen({ openaiKey: e.target.value })}
              placeholder="sk-…"
              autoComplete="off"
              spellCheck={false}
              autoCapitalize="off"
              style={{ width: "100%", marginTop: 3 }}
            />
          </label>
          <label style={{ fontSize: 12, color: "var(--muted-c)" }}>
            Modell
            {modelle.length ? (
              <select value={r.openaiModel || ""} onChange={(e) => setzen({ openaiModel: e.target.value })} style={{ width: "100%", marginTop: 3 }}>
                {r.openaiModel && !modelle.includes(r.openaiModel) && <option value={r.openaiModel}>{r.openaiModel}</option>}
                {modelle.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <input value={r.openaiModel || ""} onChange={(e) => setzen({ openaiModel: e.target.value })} placeholder="deepseek/deepseek-chat" style={{ width: "100%", marginTop: 3 }} />
            )}
          </label>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10 }}>
        <button onClick={testen}>Verbindung testen</button>
        {status === "ok" && <span style={{ color: "#3fb950", fontSize: 12 }}>🟢 verbunden</span>}
        {status === "offline" && <span style={{ color: "#e5534b", fontSize: 12 }}>🔴 nicht erreichbar</span>}
      </div>

      {/* 📐 Kontext-Budget des aktiven Modells (RED Kernel A2) */}
      {(() => {
        const b = contextBudget(db);
        return (
          <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 8 }}>
            📐 Kontext: <b>{b.budget.toLocaleString("de-CH")}</b> Tokens nutzbar
            {" "}(Fenster {b.fenster.toLocaleString("de-CH")}, {b.lokal ? "lokal — sparsam" : "Cloud"})
          </div>
        );
      })()}

      <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginTop: 10, lineHeight: 1.5 }}>
        {provider === "ollama" ? (
          <>Zwei Wege, beide lokal: <b>(A) Direkt</b> — <code>ollama.com</code> installieren + <code>OLLAMA_ORIGINS={window.location.origin}</code> setzen.
          <b> (B) Bridge (empfohlen)</b> — den Mini-Server in <code>local-ai-bridge/</code> starten (<code>npm install &amp;&amp; npm start</code>),
          Server-Adresse auf <code>http://localhost:8787</code> zeigen und das Bridge-Secret eintragen. Anleitung: <code>local-ai-bridge/README.md</code>.</>
        ) : provider === "anthropic" ? (
          <><b>Claude direkt:</b> Anthropic-Key von <code>console.anthropic.com</code> holen, oben einfügen, Modell wählen (z.B. <code>claude-opus-4-8</code>), „Verbindung testen". Läuft dank <code>anthropic-dangerous-direct-browser-access</code> direkt im Browser. ⚠️ In einer Web-App ist der Schlüssel im Browser sichtbar — nutze einen Key mit Limit und teile den Bildschirm nicht. Der Schlüssel wird <b>nur lokal</b> gespeichert, nie im Code.</>
        ) : (
          <><b>Schnellster Weg:</b> oben „Groq — kostenlos" wählen, Schlüssel von <code>console.groq.com/keys</code> holen,
          einfügen, „Verbindung testen". ⚠️ In einer Web-App ist der Schlüssel im Browser sichtbar — nutze einen Key
          mit Limit und teile den Bildschirm nicht. Der Schlüssel wird <b>nur lokal</b> gespeichert (Teil deines E2E-Backups), nie im Code.</>
        )}
      </div>
    </div>
  );
}
