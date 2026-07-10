import { useEffect, useRef, useState } from "react";
import type { DB } from "../../../../database/schema";
import { dbStore } from "../../../../database/store";
import { useDB } from "../../../../hooks/useDB";
import { findAgent } from "../../../ai/agenten/data/agents";
import { mitAnpassung } from "../../../ai/agenten/services/AgentConfigService";
import { chatMitAgent } from "../../../ai/agenten/services/OllamaService";
import type { ChatMessage } from "../../../ai/agenten/services/OllamaService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { leseLernConfig, lexisStats } from "../services/LexisService";
import { getNextRecommendedNodes, getWeakNodes } from "../../lexisgraph/services/LexisGraphService";

/* 🦁 RED Lexis — der Sprachassistent der Sprachplattform.
 * (Interner Datei-/Agenten-Name „reber“ bleibt stabil: Chats hängen an der ID.)
 * Nutzt das bestehende Agenten-Framework (chatMitAgent: Groq-Cloud wenn
 * API-Key da, sonst ehrlicher Vorlagen-Modus). Der Lernstand aus LEXIS
 * fließt in den System-Prompt: RED Lexis weiß, wo du stehst.
 * Verlauf liegt in DB.redOs.chats (stabile Agent-ID "reber"). */

/* 🎓 Multi-AI light (Vision 2.0, Säule 13): 7 Experten-Modi als
 * System-Prompt-Presets auf EINER Engine — ehrlich, kein Fake-Roster. */
const REBER_MODI: { id: string; label: string; prompt: string }[] = [
  { id: "lehrer", label: "📚 Lehrer", prompt: "Du bist im Lehrer-Modus: erkläre geduldig, Schritt für Schritt, ende mit einer kleinen Kontrollfrage." },
  { id: "grammatik", label: "📝 Grammatiker", prompt: "Du bist im Grammatik-Modus: erkläre die Struktur hinter jedem Beispiel (Ezafe, Präsens mit di-, Vergangenheit, Pronomen), mit Mini-Tabellen aus Textzeichen." },
  { id: "aussprache", label: "🗣 Aussprache", prompt: "Du bist im Aussprache-Modus: beschreibe Laute mit deutschen Vergleichen (ç=tsch, ş=sch, x=ach-Laut, q=Kehl-k, î/û lang), zerlege Wörter in Silben und markiere die Betonung." },
  { id: "story", label: "📖 Geschichte", prompt: "Du bist im Story-Modus: erzähle eine interaktive Geschichte, der Lernende ist die Hauptfigur. Kurze Absätze auf Kurmancî mit deutscher Übersetzung, am Ende IMMER 2-3 Auswahlmöglichkeiten (A/B/C) — die Antwort steuert den Verlauf." },
  { id: "dialog", label: "🎭 Dialog", prompt: "Du bist im Dialog-Modus: führe ein Rollenspiel-Gespräch. Du spielst deine Rolle auf Kurmancî (mit Übersetzung in Klammern), wartest auf die Antwort des Lernenden und korrigierst sie sanft, bevor du weiterspielst." },
  { id: "pruefung", label: "🎓 Prüfung", prompt: "Du bist im Prüfungs-Modus: stelle nacheinander 5 Aufgaben passend zum Lernstand (Übersetzen, Lücke, Satzbau), bewerte jede Antwort kurz und gib am Ende eine Note mit Begründung." },
  { id: "kultur", label: "🌍 Kultur", prompt: "Du bist im Kultur-Modus: verbinde jede Antwort mit kurdischer Kultur, Geschichte oder Alltag (Newroz, Dengbêj, Gastfreundschaft, Regionen) — Sprache lebt im Kontext." },
];

/* 🌍 Real-World-Szenarien (Säule 5): ein Klick startet das Rollenspiel. */
const SZENARIEN: { ico: string; label: string; start: string }[] = [
  { ico: "🛒", label: "Markt", start: "Rollenspiel: Wir sind auf dem Markt (bazar). Du bist der Verkäufer, ich will Obst kaufen. Starte das Gespräch auf Kurmancî (mit Übersetzung) und warte auf meine Antwort." },
  { ico: "🍽", label: "Restaurant", start: "Rollenspiel: Ich bin Gast im Restaurant, du bist der Kellner. Begrüße mich auf Kurmancî (mit Übersetzung) und nimm meine Bestellung auf." },
  { ico: "🏥", label: "Arzt", start: "Rollenspiel: Ich bin beim Arzt (bijîşk), du bist der Arzt. Frag mich auf Kurmancî nach meinen Beschwerden (mit Übersetzung) und hilf mir zu antworten." },
  { ico: "🏢", label: "Behörde", start: "Rollenspiel: Ich bin bei einer Behörde und muss ein Formular abgeben. Du bist der Beamte. Führe das Gespräch auf Kurmancî (mit Übersetzung), einfachem Niveau." },
  { ico: "💍", label: "Hochzeit", start: "Rollenspiel: Wir sind auf einer kurdischen Hochzeit (dawet). Du bist ein Verwandter, der mich begrüßt und zum Govend einlädt. Sprich Kurmancî mit Übersetzung." },
];

export function ReberChat({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [frage, setFrage] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [laufend, setLaufend] = useState("");
  const [modus, setModus] = useState(REBER_MODI[0]);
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
      // Lernstand in den System-Prompt: RED Lexis kennt deinen Stand
      const s = lexisStats(snap);
      const schwer = (snap.redOs?.lexis?.sprachen[snap.redOs.lexis.aktiv]?.woerter ?? [])
        .filter((w) => (w.srsEf ?? 2.5) < 2.3)
        .slice(0, 5)
        .map((w) => `${w.wort} (${w.uebers})`);
      // 🧠 AI-Memory: Fehler-Log (zuletzt falsch bewertete Wörter) dazu
      const sprache = snap.redOs?.lexis?.sprachen[snap.redOs.lexis.aktiv];
      const fehlerWoerter = [...new Set((sprache?.fehler ?? []).slice(-8).map((f) => f.wortId))]
        .map((id) => sprache?.woerter.find((w) => w.id === id))
        .filter((w): w is NonNullable<typeof w> => !!w)
        .slice(0, 5)
        .map((w) => `${w.wort} (${w.uebers})`);
      // 🕸 LX-047: Lern-Graph fließt in den Tutor-Prompt (nur Titel, nichts Privates)
      const schwachGraph = getWeakNodes(snap).filter((x) => x.mastery > 0).slice(0, 3).map((x) => x.node.title);
      const empfGraph = getNextRecommendedNodes(snap, 1)[0]?.node.title;
      const agentMitStand = {
        ...agent,
        arbeitsweise: `${agent.arbeitsweise} ${modus.prompt} Aktueller LEXIS-Lernstand des Schülers: ${s.gesamt} Wörter im Wörterbuch, ${s.gelernt} geübt, ${s.aktiv} sitzen, ${s.streak} Tage Serie.${schwer.length ? ` Schwere Wörter (niedriger Lernfaktor): ${schwer.join(", ")}.` : ""}${fehlerWoerter.length ? ` Zuletzt falsch beantwortet: ${fehlerWoerter.join(", ")} — baue sie sanft in Übungen ein.` : ""}${schwachGraph.length ? ` Schwache Themen im Lern-Graph: ${schwachGraph.join(", ")}.` : ""}${empfGraph ? ` Nächster empfohlener Lern-Baustein: „${empfGraph}“.` : ""}${leseLernConfig(snap).ziel ? ` Persönliches Lernziel: „${leseLernConfig(snap).ziel}“.` : ""}`,
      };
      const verlauf: ChatMessage[] = nachrichten.map((n) => ({ role: n.rolle === "user" ? "user" : "assistant", content: n.text }));
      const { text: antwort, echteKi } = await chatMitAgent(snap, agentMitStand, verlauf, t, (bisher) => setLaufend(bisher));
      update((d: DB) => {
        const r = ros(d);
        // Guard: Chat kann während des await geleert worden sein
        let c = r.chats.find((x) => x.agentId === "reber");
        if (!c) { c = { agentId: "reber", nachrichten: [] }; r.chats = [...r.chats, c]; }
        c.nachrichten = [...c.nachrichten, { rolle: "agent", text: antwort, zeit: new Date().toISOString() }];
      });
      if (!echteKi) showToast("🦁 RED Lexis antwortet im Vorlagen-Modus — API-Key im RED-AI-Panel schaltet echte KI frei.");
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
            Dein Sprachassistent — kennt deinen Lernstand aus deinem Wörterbuch.
          </div>
        </div>
      </div>

      {/* 🎓 Experten-Modi (Multi-AI light) + 🌍 Real-World-Szenarien */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {REBER_MODI.map((m) => (
          <button key={m.id} aria-pressed={modus.id === m.id}
            onClick={() => setModus(m)}
            style={{ fontSize: 12.5, ...(modus.id === m.id ? { outline: "2px solid #f59e0b", fontWeight: 600 } : {}) }}>
            {m.label}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 11.5, opacity: 0.6 }}>🌍 Szenario:</span>
        {SZENARIEN.map((sz) => (
          <button key={sz.label} disabled={laedt}
            title={`Rollenspiel starten: ${sz.label}`}
            onClick={() => { setModus(REBER_MODI.find((m) => m.id === "dialog") ?? REBER_MODI[0]); senden(sz.start); }}
            style={{ fontSize: 12.5 }}>
            {sz.ico} {sz.label}
          </button>
        ))}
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
            {laufend || "🦁 RED Lexis denkt nach …"}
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

      {/* 500er #385: Schnellchips nach einer Antwort — Tempo/Tiefe nachsteuern */}
      {nachrichten.length > 0 && !laedt && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }} data-e2e="reber-chips">
          {["🐢 Erkläre das langsamer und einfacher", "🧩 Gib mir ein Beispiel dazu", "🔁 Frag mich das ab"].map((c) => (
            <button key={c} onClick={() => senden(c.slice(c.indexOf(" ") + 1))} style={{ fontSize: 12 }}>{c}</button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8 }}>
        <input value={frage} onChange={(e) => setFrage(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") senden(); }}
          placeholder="Frag RED Lexis … (Deutsch oder Kurmancî)"
          aria-label="RED Lexis fragen"
          style={{ flex: 1, padding: "10px 14px", borderRadius: 12 }} />
        <button onClick={() => senden()} disabled={laedt} style={{ fontWeight: 600 }}>Senden</button>
      </div>
    </div>
  );
}
