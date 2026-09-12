import { useEffect, useMemo, useRef, useState } from "react";
import { dbStore } from "../../../../database/store";
import { findAgent } from "../../../ai/agenten/data/agents";
import { baueWochensynthese, denken, frageAnWissen, relevanteWissensNotizen, rueckblickNotizen, wochensyntheseKI } from "../services/DenkpartnerService";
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

  // 🪞 Wochenrückblick (Block 3 #71⭐): deterministisch sofort, KI optional
  const synthese = useMemo(() => baueWochensynthese(dbStore.getSnapshot()), []);
  // 🕰 #98 „Vor einem Jahr"-Rückblick (nur zeigen, wenn es Treffer gibt)
  const rueckblick = useMemo(() => rueckblickNotizen(dbStore.getSnapshot()), []);
  const [rueckblickAuf, setRueckblickAuf] = useState(false);
  const [kiText, setKiText] = useState("");
  const [kiLaedt, setKiLaedt] = useState(false);
  const vertiefen = async () => {
    if (kiLaedt) return;
    setKiLaedt(true);
    setKiText("");
    try {
      const t = await wochensyntheseKI(dbStore.getSnapshot(), (bisher) => setKiText(bisher));
      setKiText(t);
    } catch (e) {
      showToast(`❌ ${e instanceof Error ? e.message : "KI nicht verbunden"} — die Zusammenfassung oben ist bereits vollständig (offline).`);
    } finally {
      setKiLaedt(false);
    }
  };

  // ❓ Frage an mein Wissen (Block 3 #75): Quellen deterministisch, Antwort per KI optional
  const [wissenAuf, setWissenAuf] = useState(false);
  const [frageWissen, setFrageWissen] = useState("");
  const [quellen, setQuellen] = useState<{ titel: string; snippet: string }[] | null>(null);
  const [antwort, setAntwort] = useState("");
  const [antwortLaedt, setAntwortLaedt] = useState(false);
  const fragen = async () => {
    const q = frageWissen.trim();
    if (!q || antwortLaedt) return;
    const db = dbStore.getSnapshot();
    const treffer = relevanteWissensNotizen(db, q, 6);
    setQuellen(treffer.map((n) => ({ titel: n.titel, snippet: n.inhalt.replace(/\s+/g, " ").replace(/[[\]#]/g, "").slice(0, 120) })));
    setAntwort("");
    if (!treffer.length) return;
    setAntwortLaedt(true);
    try {
      const t = await frageAnWissen(db, q, (bisher) => setAntwort(bisher));
      setAntwort(t);
    } catch (e) {
      showToast(`❌ ${e instanceof Error ? e.message : "KI nicht verbunden"} — die passenden Notizen stehen unten (Quellen).`);
    } finally {
      setAntwortLaedt(false);
    }
  };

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
    <div className="wow-view" style={{ maxWidth: "var(--red-b-standard)", margin: "0 auto" }}>
      <AuroraBackground accent="#e0404d" />

      <section className="wow-hero wow-scene" style={{ marginBottom: 16 }}>
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Knowledge · Denkpartner</p>
          <h1>{echo?.emoji || "🧠"} {echo?.name || "ECHO"}</h1>
          <p>Hilft dir zu <b>denken</b> — nicht zu schreiben. Kennt deine Notizen und stellt die richtigen Fragen.</p>
        </div>
      </section>

      {/* 🪞 Wochenrückblick: „Was hab ich diese Woche gelernt?" (offline, KI optional) */}
      <div className="wow-card" style={{ marginBottom: 16, padding: "12px 14px" }}>
        <button
          onClick={() => setRueckblickAuf((v) => !v)}
          aria-expanded={rueckblickAuf}
          data-e2e="wochenrueckblick-toggle"
          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontSize: 15, fontWeight: 600, padding: 0 }}
        >
          🪞 Was hab ich diese Woche gelernt?
          <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted-c)" }}>
            {synthese.leer ? "noch nichts" : `${synthese.neu + synthese.bearbeitet} Notiz${synthese.neu + synthese.bearbeitet === 1 ? "" : "en"}`} {rueckblickAuf ? "▲" : "▼"}
          </span>
        </button>
        {rueckblickAuf && (
          <div style={{ marginTop: 10 }} data-e2e="wochenrueckblick-inhalt">
            <div style={{ fontSize: 13.5, lineHeight: 1.55 }}>
              <Markdown text={synthese.text} />
            </div>
            {!synthese.leer && (
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <button className="wow-btn" onClick={vertiefen} disabled={kiLaedt} data-e2e="wochenrueckblick-ki">
                  {kiLaedt ? "🧠 ECHO denkt…" : "🪄 Mit ECHO vertiefen (KI)"}
                </button>
              </div>
            )}
            {(kiText || kiLaedt) && (
              <div className="wow-card" style={{ marginTop: 10, padding: "10px 12px", background: "var(--panel-2)" }}>
                <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>{echo?.emoji || "🧠"} {echo?.name || "ECHO"} vertieft:</div>
                <Markdown text={kiText || "…"} />
                {kiLaedt && <span style={{ color: "var(--accent-c)" }}>▍</span>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 🕰 #98 Rückblick: was du vor einem (halben/zwei) Jahr geschrieben hast */}
      {rueckblick.length > 0 && (
        <div className="wow-card" style={{ marginBottom: 16, padding: "12px 14px" }} data-e2e="rueckblick">
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>🕰 Damals notiert</div>
          {rueckblick.map((r) => (
            <div key={r.notiz.id} style={{ fontSize: 13, lineHeight: 1.5, marginBottom: 3 }}>
              <span style={{ color: "var(--muted-c)" }}>{r.label}:</span> <b>[[{r.notiz.titel}]]</b>
            </div>
          ))}
        </div>
      )}

      {/* ❓ Frage an mein Wissen (#75): Antwort NUR aus deinen Notizen, mit Quellen */}
      <div className="wow-card" style={{ marginBottom: 16, padding: "12px 14px" }}>
        <button
          onClick={() => setWissenAuf((v) => !v)}
          aria-expanded={wissenAuf}
          data-e2e="frage-wissen-toggle"
          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", background: "transparent", border: "none", color: "inherit", cursor: "pointer", fontSize: 15, fontWeight: 600, padding: 0 }}
        >
          ❓ Frage an mein Wissen
          <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--muted-c)" }}>{wissenAuf ? "▲" : "▼"}</span>
        </button>
        {wissenAuf && (
          <div style={{ marginTop: 10 }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input
                placeholder="Frag deine Notizen … (z. B. Was weiß ich über X?)" aria-label="Notizen fragen"
                value={frageWissen}
                onChange={(e) => setFrageWissen(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fragen()}
                data-e2e="frage-wissen-input"
                style={{ flex: "1 1 220px", minWidth: 160 }}
              />
              <button className="wow-btn primary" onClick={fragen} disabled={antwortLaedt || !frageWissen.trim()} data-e2e="frage-wissen-senden">
                {antwortLaedt ? "🧠 …" : "Fragen"}
              </button>
            </div>
            {antwort && (
              <div className="wow-card" style={{ marginTop: 10, padding: "10px 12px", background: "var(--panel-2)" }}>
                <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>{echo?.emoji || "🧠"} Antwort aus deinem Wissen:</div>
                <Markdown text={antwort} />
                {antwortLaedt && <span style={{ color: "var(--accent-c)" }}>▍</span>}
              </div>
            )}
            {quellen && (
              <div style={{ marginTop: 10 }} data-e2e="wissen-quellen">
                <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 4 }}>
                  {quellen.length ? `📎 ${quellen.length} passende Notiz${quellen.length === 1 ? "" : "en"} (Quellen):` : "Keine passende Notiz gefunden — schreib dazu eine Notiz, dann kann ECHO sie nutzen."}
                </div>
                {quellen.map((q, i) => (
                  <div key={i} style={{ fontSize: 12.5, lineHeight: 1.5, marginBottom: 4 }}>
                    <b>[[{q.titel}]]</b> <span style={{ color: "var(--muted-c)" }}>— {q.snippet}…</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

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
          placeholder="Denk laut mit ECHO…" aria-label="Denk laut mit ECHO"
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
