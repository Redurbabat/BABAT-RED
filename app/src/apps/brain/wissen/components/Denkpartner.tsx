import { useEffect, useRef, useState } from "react";
import { dbStore } from "../../../../database/store";
import { findAgent } from "../../../ai/agenten/data/agents";
import { denken } from "../services/DenkpartnerService";
import type { ChatMessage } from "../../../ai/agenten/services/OllamaService";
import { Markdown } from "./Markdown";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../../components/wow/TiltCard";

/* Denkpartner-Chat (thinking mode). Bewusst ephemer: der Verlauf lebt nur
   in dieser Sitzung — zum Denken, nicht zum Archivieren. */
const STARTER = [
  "Woran denkst du gerade? Lass uns das auseinandernehmen.",
  "Welches Problem beschäftigt dich – und warum genau jetzt?",
  "Erzähl mir eine Idee aus deinen Notizen, die du weiterdenken willst.",
];

export function Denkpartner({ showToast }: { showToast: (m: string) => void }) {
  const echo = findAgent("echo");
  const [verlauf, setVerlauf] = useState<{ rolle: "user" | "denk"; text: string }[]>([]);
  const [frage, setFrage] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [laufend, setLaufend] = useState("");
  const endeRef = useRef<HTMLDivElement>(null);
  const [starter] = useState(() => STARTER[Math.floor(Math.random() * STARTER.length)]);

  useEffect(() => { endeRef.current?.scrollIntoView({ behavior: "smooth" }); }, [verlauf.length, laufend, laedt]);

  const senden = async (text: string) => {
    const t = text.trim();
    if (!t || laedt) return;
    setFrage("");
    setVerlauf((v) => [...v, { rolle: "user", text: t }]);
    setLaedt(true);
    try {
      const chatVerlauf: ChatMessage[] = verlauf.map((n) => ({ role: n.rolle === "user" ? "user" : "assistant", content: n.text }));
      const antwort = await denken(dbStore.getSnapshot(), chatVerlauf, t, (bisher) => setLaufend(bisher));
      setVerlauf((v) => [...v, { rolle: "denk", text: antwort }]);
    } catch (e) {
      showToast(`❌ ${e instanceof Error ? e.message : "KI nicht verbunden"} — RED AI → KI-Anbieter.`);
    } finally {
      setLaedt(false);
      setLaufend("");
    }
  };

  return (
    <div className="wow-view" style={{ maxWidth: 820, margin: "0 auto" }}>
      <AuroraBackground accent="#a78bfa" />

      <section className="wow-hero wow-scene" style={{ marginBottom: 16 }}>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Knowledge · Denkpartner</p>
          <h1>{echo?.emoji || "🧠"} {echo?.name || "ECHO"}</h1>
          <p>Hilft dir zu <b>denken</b> — nicht zu schreiben. Kennt deine Notizen und stellt die richtigen Fragen.</p>
        </div>
      </section>

      <TiltCard intensity={5} glow={false} className="wow-scene">
      <div style={{ minHeight: 300, maxHeight: 460, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, padding: "4px 2px" }}>
        {verlauf.length === 0 && !laedt && (
          <div style={{ color: "var(--muted-c)", fontSize: 13.5, lineHeight: 1.6 }}>
            <p><b>{echo?.name || "ECHO"}:</b> {starter}</p>
          </div>
        )}
        {verlauf.map((n, i) => (
          <div key={i} style={{ alignSelf: n.rolle === "user" ? "flex-end" : "flex-start", maxWidth: "88%" }}>
            <div style={{
              background: n.rolle === "user" ? "var(--accent-c)" : "var(--panel-2)",
              color: n.rolle === "user" ? "#fff" : "var(--text-c)",
              borderRadius: 12, padding: "8px 12px", fontSize: 13.5, lineHeight: 1.55,
            }}>
              {n.rolle === "denk" ? <Markdown text={n.text} /> : n.text}
            </div>
          </div>
        ))}
        {laedt && (
          laufend
            ? <div style={{ alignSelf: "flex-start", maxWidth: "88%" }}><div style={{ background: "var(--panel-2)", borderRadius: 12, padding: "8px 12px", fontSize: 13.5, lineHeight: 1.55 }}><Markdown text={laufend} /><span style={{ color: "var(--accent-c)" }}>▍</span></div></div>
            : <div style={{ color: "var(--muted-c)", fontSize: 13 }}>{echo?.emoji || "🧠"} denkt mit…</div>
        )}
        <div ref={endeRef} />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input
          placeholder="Denk laut mit ECHO…"
          aria-label="Gedanke an ECHO"
          value={frage}
          onChange={(e) => setFrage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && senden(frage)}
          style={{ flex: 1 }}
          autoFocus
        />
        <button className="wow-btn primary" onClick={() => senden(frage)} disabled={laedt || !frage.trim()}>
          Denken
        </button>
      </div>
      </TiltCard>
    </div>
  );
}
