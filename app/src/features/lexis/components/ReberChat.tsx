import { useEffect, useRef, useState } from "react";
import type { DB } from "../../../database/schema";
import { dbStore } from "../../../database/store";
import { useDB } from "../../../hooks/useDB";
import { findAgent } from "../../agenten/data/agents";
import { mitAnpassung } from "../../agenten/services/AgentConfigService";
import { chatMitAgent } from "../../agenten/services/OllamaService";
import type { ChatMessage } from "../../agenten/services/OllamaService";
import { leseRedOs, ros } from "../../wissen/services/WissenService";
import { lexisStats } from "../services/LexisService";

/* 🦁 Rêber AI — der Sprachlehrer von RED LEXIS.
 * Nutzt das bestehende Agenten-Framework (chatMitAgent: Groq-Cloud wenn
 * API-Key da, sonst ehrlicher Vorlagen-Modus). Der Lernstand aus LEXIS
 * fließt in den System-Prompt: Rêber weiß, wo du stehst.
 * Verlauf liegt in DB.redOs.chats (stabile Agent-ID "reber"). */

export function ReberChat({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [frage, setFrage] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [laufend, setLaufend] = useState("");
  const endeRef = useRef<HTMLDivElement>(null);

  const basis = findAgent("reber")!;
  const agent = mitAnpassung(db, basis);
  const chat = leseRedOs(db).chats.find((c) => c.agentId === "reber");
  const nachrichten = chat?.nachrichten || [];

  useEffect(() => {
    endeRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [nachrichten.length, laedt, laufend]);

  const senden = async (text?: string) => {
    const t = (text ?? frage).trim();
    if (!t || laedt) return;
    setFrage("");
    setLaedt(true);
    update((d: DB) => {
      const r = ros(d);
      let c = r.chats.find((x) => x.agentId === "reber");
      if (!c) { c = { agentId: "reber", nachrichten: [] }; r.chats = [...r.chats, c]; }
      c.nachrichten = [...c.nachrichten, { rolle: "user", text: t, zeit: new Date().toISOString() }];
    });
    try {
      const snap = dbStore.getSnapshot();
      // Lernstand in den System-Prompt: Rêber kennt deinen Stand
      const s = lexisStats(snap);
      const schwer = (snap.redOs?.lexis?.sprachen[snap.redOs.lexis.aktiv]?.woerter ?? [])
        .filter((w) => (w.srsEf ?? 2.5) < 2.3)
        .slice(0, 5)
        .map((w) => `${w.wort} (${w.uebers})`);
      const agentMitStand = {
        ...agent,
        arbeitsweise: `${agent.arbeitsweise} Aktueller LEXIS-Lernstand des Schülers: ${s.gesamt} Wörter im Wörterbuch, ${s.gelernt} geübt, ${s.aktiv} sitzen, ${s.streak} Tage Serie.${schwer.length ? ` Schwere Wörter: ${schwer.join(", ")} — baue sie sanft in Übungen ein.` : ""}`,
      };
      const verlauf: ChatMessage[] = nachrichten.map((n) => ({ role: n.rolle === "user" ? "user" : "assistant", content: n.text }));
      const { text: antwort, echteKi } = await chatMitAgent(snap, agentMitStand, verlauf, t, (bisher) => setLaufend(bisher));
      update((d: DB) => {
        const c = ros(d).chats.find((x) => x.agentId === "reber")!;
        c.nachrichten = [...c.nachrichten, { rolle: "agent", text: antwort, zeit: new Date().toISOString() }];
      });
      if (!echteKi) showToast("🦁 Rêber antwortet im Vorlagen-Modus — API-Key im RED-AI-Panel schaltet echte KI frei.");
    } finally {
      setLaedt(false);
      setLaufend("");
    }
  };

  const startFragen = [
    "Wie begrüße ich jemanden auf Kurmancî?",
    "Erklär mir den Satz „Ez kurdî fêr dibim.“",
    "Gib mir eine Mini-Übung für heute.",
  ];

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div className="wow-card" style={{ padding: 12, display: "flex", gap: 10, alignItems: "center" }}>
        <span style={{ fontSize: 26 }}>{agent.emoji}</span>
        <div>
          <strong style={{ color: agent.farbe }}>{agent.name}</strong>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            Dein Kurdisch-Lehrer — kennt deinen Lernstand aus LEXIS. Rêber = Wegweiser.
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gap: 8, maxHeight: 380, overflowY: "auto", padding: "4px 2px" }}>
        {nachrichten.length === 0 && (
          <p style={{ fontSize: 13, opacity: 0.7, margin: 0 }}>
            Silav! 👋 Stell mir eine Frage — oder starte mit einem Vorschlag:
          </p>
        )}
        {nachrichten.map((n, i) => (
          <div key={i} style={{
            justifySelf: n.rolle === "user" ? "end" : "start",
            maxWidth: "85%", padding: "8px 12px", borderRadius: 14, fontSize: 14,
            background: n.rolle === "user" ? "rgba(245,158,11,0.16)" : "var(--panel-2)",
            whiteSpace: "pre-wrap",
          }}>
            {n.text}
          </div>
        ))}
        {laedt && (
          <div style={{ justifySelf: "start", maxWidth: "85%", padding: "8px 12px", borderRadius: 14, fontSize: 14, background: "var(--panel-2)", whiteSpace: "pre-wrap", opacity: 0.8 }}>
            {laufend || "🦁 Rêber denkt nach …"}
          </div>
        )}
        <div ref={endeRef} />
      </div>

      {nachrichten.length === 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {startFragen.map((f) => (
            <button key={f} onClick={() => senden(f)} style={{ fontSize: 12.5 }}>{f}</button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8 }}>
        <input value={frage} onChange={(e) => setFrage(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") senden(); }}
          placeholder="Frag Rêber … (Deutsch oder Kurmancî)"
          aria-label="Rêber fragen"
          style={{ flex: 1, padding: "10px 14px", borderRadius: 12 }} />
        <button onClick={() => senden()} disabled={laedt} style={{ fontWeight: 600 }}>Senden</button>
      </div>
    </div>
  );
}
