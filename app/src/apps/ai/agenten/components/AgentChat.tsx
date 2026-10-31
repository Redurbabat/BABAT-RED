import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { dbStore } from "../../../../database/store";
import { AGENTS, findAgent, type RedAgent } from "../data/agents";
import { baueSystemPrompt, chatMitAgent, istAbbruch, kiModelle, type ChatMessage } from "../services/OllamaService";
import { KiOfflineHinweis } from "./KiOfflineHinweis";
import { hybridKontext, quellenText } from "../../wissensqa/HybridQaService";
import { merkeEreignis } from "../services/MemoryService";
import { leseRedOs, neueNotiz, ros } from "../../../brain/wissen/services/WissenService";
import { ladeHerunter } from "../../../../utils/portabel";
import { neuesTodo } from "../../../projects/fokus/services/FokusService";
import { Markdown } from "../../../brain/wissen/components/Markdown";
import type { DB } from "../../../../database/schema";
import { intentAktion } from "../../kernel/intent/IntentRouter";
import { manifestFuer } from "../../kernel/agents/CapabilityManifest";
import type { TabId } from "../../../../app/redOsSpaces";
import { werkzeugeFuerAgent } from "../../toolcall/services/ToolAgentBridge";
import { laufeWerkzeugSchleife } from "../../toolcall/services/ToolCallRunner";
import { fuehreToolAktionAus, type ToolAktion } from "../../toolcall/services/ToolExecutor";
import { istToolcallAktiv, setzeToolcallAktiv } from "../../toolcall/services/ToolCallSettings";
import { panel } from "./agentPanelStyles";
import { extrahiereAufgaben } from "../services/extrahiereAufgaben";

/* Minimale Typen für die Browser-Spracherkennung (Web Speech API). */
interface SpeechRec {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void; onerror: () => void; start: () => void; stop: () => void;
}
type SpeechCtor = new () => SpeechRec;
/* ===== Chat mit einem Agenten ===== */
export function AgentChat({ agent, onZurueck, onWechsel, showToast, onNavigate }: { agent: RedAgent; onZurueck: () => void; onWechsel: (agentId: string) => void; showToast: (m: string) => void; onNavigate?: (tab: TabId) => void }) {
  const [db, update] = useDB();
  const [frage, setFrage] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [laufend, setLaufend] = useState(""); // Streaming: bisher empfangener Text
  const [bild, setBild] = useState<string | null>(null); // data:-URL des angehängten Fotos
  const [hoert, setHoert] = useState(false); // Spracheingabe aktiv
  const [sendeFehler, setSendeFehler] = useState<string | null>(null); // 500er #393
  const [uebernommen, setUebernommen] = useState<Set<string>>(new Set()); // 500er #390: als Notiz übernommene Antworten
  const [offline, setOffline] = useState(false); // 500er #380: letzte Antwort kam aus dem Vorlagen-Modus
  // 🔗 RAG: relevante Wissens-Notizen als Kontext in den Chat einspeisen (Standard AN).
  // Nur redOs.notizen (Tagebuch/Tresor/Intima sind eigene Speicher → nie enthalten).
  const [wissenKontext, setWissenKontext] = useState<boolean>(() => {
    try { return localStorage.getItem("redAi.wissenKontext") !== "0"; } catch { return true; }
  });
  const [letzteQuellen, setLetzteQuellen] = useState<string[]>([]); // Titel der zuletzt als Kontext genutzten Notizen
  const wissenKontextUmschalten = () => setWissenKontext((v) => {
    const n = !v;
    try { localStorage.setItem("redAi.wissenKontext", n ? "1" : "0"); } catch { /* Speicher voll */ }
    return n;
  });
  // 🛠 Function-Calling: RED darf Aktionen VORSCHLAGEN (Notiz/Termin/To-Do/Ausgabe).
  // Ausgeführt wird nichts automatisch — jede Aktion braucht eine Bestätigung. Standard AUS.
  const handeln = istToolcallAktiv(db);
  const agentWerkzeuge = werkzeugeFuerAgent(agent.id);
  const handelnUmschalten = () => update(setzeToolcallAktiv(!handeln));
  // Offene Aktions-Vorschläge bleiben bis zur ausdrücklichen Bestätigung unverändert.
  const [toolVorschlaege, setToolVorschlaege] = useState<ToolAktion[]>([]);
  const toolUebernehmen = (v: ToolAktion) => {
    const ergebnis = fuehreToolAktionAus(v);
    if (ergebnis.ok) setToolVorschlaege((prev) => prev.filter((x) => x !== v));
    showToast(ergebnis.ok ? `✓ ${v.label}` : `⛔ Blockiert: ${ergebnis.gruende[0] || "abgelehnt"}`);
  };
  const toolVerwerfen = (v: ToolAktion) => setToolVorschlaege((prev) => prev.filter((x) => x !== v));
  const endeRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const erkennungRef = useRef<SpeechRec | null>(null);
  const abbruchRef = useRef<AbortController | null>(null); // 500er #392: laufenden Stream stoppen

  const chat = leseRedOs(db).chats.find((c) => c.agentId === agent.id);
  const nachrichten = chat?.nachrichten || [];

  // 500er #387: Modell-Wechsler im Chat-Kopf (schreibt in die bestehende kiConfig)
  const r = leseRedOs(db);
  const provider = r.kiProvider ?? "ollama";
  const aktivesModell = provider === "anthropic" ? (r.anthropicModel || "claude-opus-4-8")
    : provider === "openai" ? (r.openaiModel || "") : (r.ollamaModel || "");
  const [modelle, setModelle] = useState<string[]>([]);
  useEffect(() => {
    let weg = false;
    kiModelle(dbStore.getSnapshot()).then((m) => { if (!weg) setModelle(m); }).catch(() => {});
    return () => { weg = true; };
  }, [provider]);
  const setzeModell = (m: string) => update((d: DB) => {
    const rr = ros(d);
    if (provider === "anthropic") rr.anthropicModel = m;
    else if (provider === "openai") rr.openaiModel = m;
    else rr.ollamaModel = m;
  });

  // 500er #388: System-Prompt-Vorschau — erst beim Aufklappen bauen (spart Rechenzeit)
  const [promptOffen, setPromptOffen] = useState(false);

  // 500er #383: Chat als Markdown exportieren
  const exportiereChat = () => {
    const md = [
      `# Chat mit ${agent.emoji} ${agent.name}`, "",
      ...nachrichten.map((n) => `**${n.rolle === "user" ? "Du" : agent.name}**${n.zeit ? ` · ${new Date(n.zeit).toLocaleString("de-CH")}` : ""}\n\n${n.text}\n`),
    ].join("\n");
    ladeHerunter(`chat-${agent.id}.md`, md, "text/markdown");
    showToast("⬇️ Chat als Markdown exportiert.");
  };

  useEffect(() => {
    endeRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [nachrichten.length, laedt, laufend]);

  const fotoWaehlen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) { showToast("Bitte nur Bilder anhängen."); return; }
    if (file.size > 5 * 1024 * 1024) { showToast("Bild zu groß (max. 5 MB)."); return; }
    const reader = new FileReader();
    reader.onload = () => setBild(reader.result as string);
    reader.readAsDataURL(file);
  };

  const sprechen = () => {
    const w = window as unknown as { webkitSpeechRecognition?: SpeechCtor; SpeechRecognition?: SpeechCtor };
    const Ctor = w.webkitSpeechRecognition || w.SpeechRecognition;
    if (!Ctor) { showToast("🎤 Spracheingabe braucht Chrome/Android (hier nicht verfügbar)."); return; }
    if (hoert) { erkennungRef.current?.stop(); setHoert(false); return; }
    const rec = new Ctor();
    rec.lang = "de-DE"; rec.interimResults = true; rec.continuous = false;
    rec.onresult = (ev) => {
      const t = Array.from(ev.results).map((r) => r[0].transcript).join("");
      setFrage(t);
    };
    rec.onend = () => setHoert(false);
    rec.onerror = () => setHoert(false);
    erkennungRef.current = rec;
    setHoert(true);
    rec.start();
  };

  const senden = async (direkt?: string) => {
    const text = (direkt ?? frage).trim();
    if ((!text && !bild) || laedt) return;
    const gesendetesBild = bild;
    const anzeige = text || (gesendetesBild ? "📷 Bild zur Analyse" : "");
    setFrage(""); setBild(null); setSendeFehler(null);
    setLaedt(true);
    // ⏹ 500er #392: eigener AbortController je Anfrage — der Stopp-Knopf bricht ihn ab.
    const controller = new AbortController();
    abbruchRef.current = controller;
    let letzterStream = ""; // zuletzt gestreamter Text (für „Teilantwort behalten" beim Stopp)
    update((d: DB) => {
      const r = ros(d);
      let c = r.chats.find((x) => x.agentId === agent.id);
      if (!c) { c = { agentId: agent.id, nachrichten: [] }; r.chats = [...r.chats, c]; }
      c.nachrichten = [...c.nachrichten, { rolle: "user", text: anzeige + (gesendetesBild && text ? " 📷" : ""), zeit: new Date().toISOString() }];
    });
    try {
      const verlauf: ChatMessage[] = nachrichten.map((n) => ({ role: n.rolle === "user" ? "user" : "assistant", content: n.text }));
      // 🔗 RAG: passende Notizen (BM25 + Graph-Nachbarn) als Zusatz-Kontext erden — nur bei Textfrage & aktiviert.
      let zusatz = "";
      if (wissenKontext && text) {
        const quellen = hybridKontext(dbStore.getSnapshot(), text, 4);
        setLetzteQuellen(quellen.map((q) => q.notiz.titel));
        zusatz = quellen.length ? quellenText(quellen) : "";
      } else {
        setLetzteQuellen([]);
      }
      if (handeln && agentWerkzeuge.length > 0 && text && !gesendetesBild) {
        // Der Maschinenraum-Kern begrenzt Werkzeuge je Agent, validiert Argumente
        // und gibt schreibende Aktionen ausschließlich als Bestätigungsvorschlag zurück.
        const snap = dbStore.getSnapshot();
        const systemKontext = `${baueSystemPrompt(agent, snap, text)}${zusatz ? `\n\n--- RELEVANTES WISSEN ---\n${zusatz}` : ""}`;
        const ergebnis = await laufeWerkzeugSchleife(
          snap,
          text,
          controller.signal,
          undefined,
          agentWerkzeuge,
          systemKontext,
        );
        if (ergebnis.fehler) {
          // ⏹ Stopp im Werkzeug-Modus: der Runner fängt den AbortError intern ab und gibt ihn
          // nur als fehler-Text zurück — hier wieder als echten Abbruch werfen, damit unten
          // der ⏹-Pfad greift (statt Fehler-Banner mit Retry; 500er #392).
          if (controller.signal.aborted) throw new DOMException("Abgebrochen", "AbortError");
          throw new Error(ergebnis.fehler);
        }
        setOffline(false);
        const leseText = ergebnis.leseErgebnisse
          .map((eintrag) => `${eintrag.name}:\n${eintrag.ergebnis}`)
          .join("\n\n");
        const antwortText = [ergebnis.text, leseText].filter(Boolean).join("\n\n")
          || (ergebnis.aktionen.length
            ? `Ich schlage ${ergebnis.aktionen.length} Aktion${ergebnis.aktionen.length === 1 ? "" : "en"} vor — bitte unten bestätigen.`
            : "Dazu habe ich keine passende Aktion gefunden.");
        if (ergebnis.aktionen.length) setToolVorschlaege((prev) => [...prev, ...ergebnis.aktionen]);
        update((d: DB) => {
          const r = ros(d);
          let c = r.chats.find((x) => x.agentId === agent.id);
          if (!c) { c = { agentId: agent.id, nachrichten: [] }; r.chats = [...r.chats, c]; }
          c.nachrichten = [...c.nachrichten, { rolle: "agent", text: antwortText, zeit: new Date().toISOString() }];
          merkeEreignis(`Werkzeug-Chat mit ${agent.name}: ${text.slice(0, 60)}`, "agenten")(d);
        });
      } else {
      const { text: antwort, echteKi } = await chatMitAgent(dbStore.getSnapshot(), agent, verlauf, text, (bisher) => { letzterStream = bisher; setLaufend(bisher); }, gesendetesBild ? [gesendetesBild] : undefined, controller.signal, zusatz);
      setOffline(!echteKi); // 500er #380: einheitlicher Hinweis, wenn im Vorlagen-Modus geantwortet wurde
      update((d: DB) => {
        const r = ros(d);
        // Guard: „Leeren" kann den Chat während des await entfernt haben
        let c = r.chats.find((x) => x.agentId === agent.id);
        if (!c) { c = { agentId: agent.id, nachrichten: [] }; r.chats = [...r.chats, c]; }
        c.nachrichten = [...c.nachrichten, { rolle: "agent", text: antwort, zeit: new Date().toISOString() }];
        merkeEreignis(`Chat mit ${agent.name}${echteKi ? "" : " (Vorlagen-Modus)"}: ${text.slice(0, 60)}`, "agenten")(d);
      });
      }
    } catch (e) {
      // ⏹ 500er #392: bewusster Nutzer-Abbruch — kein Fehler. Bereits gestreamten Teil behalten,
      // sonst die Frage zurücklegen, damit man neu senden kann.
      if (istAbbruch(e)) {
        const teil = letzterStream.trim();
        if (teil) {
          update((d: DB) => {
            const r = ros(d);
            let c = r.chats.find((x) => x.agentId === agent.id);
            if (!c) { c = { agentId: agent.id, nachrichten: [] }; r.chats = [...r.chats, c]; }
            c.nachrichten = [...c.nachrichten, { rolle: "agent", text: teil + "\n\n_⏹ Antwort gestoppt._", zeit: new Date().toISOString() }];
          });
        } else {
          setFrage(text); setBild(gesendetesBild);
        }
        showToast("⏹ Antwort gestoppt.");
        return;
      }
      // ❌→🔁 500er #393: Fehler sichtbar machen + 1-Klick-Retry (Frage bleibt erhalten)
      console.error("KI-Antwort fehlgeschlagen", e);
      setFrage(text);
      setBild(gesendetesBild);
      setSendeFehler(e instanceof Error ? e.message : String(e));
    } finally {
      abbruchRef.current = null;
      setLaedt(false);
      setLaufend("");
    }
  };

  // Übergabe: die letzte Frage+Antwort wandern als Kontext zum Ziel-Agenten
  const uebergeben = (zielId: string) => {
    const ziel = findAgent(zielId);
    if (!ziel || !nachrichten.length) return;
    const letzte = nachrichten.slice(-2);
    const kontext = letzte.map((n) => `${n.rolle === "user" ? "Nutzer" : agent.name}: ${n.text}`).join("\n\n");
    update((d: DB) => {
      const r = ros(d);
      let c = r.chats.find((x) => x.agentId === zielId);
      if (!c) { c = { agentId: zielId, nachrichten: [] }; r.chats = [...r.chats, c]; }
      c.nachrichten = [...c.nachrichten, {
        rolle: "agent",
        text: `📋 **Übergabe von ${agent.name}:**\n\n${kontext.slice(0, 1200)}\n\n*Ich übernehme ab hier.*`,
        zeit: new Date().toISOString(),
      }];
      merkeEreignis(`Übergabe ${agent.name} → ${ziel.name}`, "agenten")(d);
    });
    showToast(`📋 An ${ziel.name} übergeben.`);
    onWechsel(zielId);
  };

  const leeren = () => {
    if (!window.confirm(`Chat-Verlauf mit ${agent.name} löschen?`)) return;
    update((d: DB) => { ros(d).chats = ros(d).chats.filter((c) => c.agentId !== agent.id); });
    showToast("🧹 Verlauf gelöscht.");
  };

  return (
    <div style={{ maxWidth: "var(--red-b-standard)", margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <button onClick={onZurueck} aria-label="Zurück" title="Zurück">←</button>
        <div style={{ fontSize: 22 }}>{agent.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 650 }}>{agent.name}</div>
          <div style={{ fontSize: 11.5, color: "var(--muted-c)" }}>
            {agent.rolle.split(".")[0]}.
            {(() => { const m = manifestFuer(agent.id); return <span title={`Erlaubte Werkzeuge: ${m.capabilities.join(", ")}`}> · 🧰 {m.allowedTools.length} Tools · {m.domain}</span>; })()}
          </div>
        </div>
        {nachrichten.length > 0 && (
          <select
            value=""
            onChange={(e) => e.target.value && uebergeben(e.target.value)}
            style={{ width: "auto", fontSize: 12 }}
            aria-label="An Agent übergeben"
          >
            <option value="">→ übergeben an…</option>
            {AGENTS.filter((a) => a.id !== agent.id).map((a) => (
              <option key={a.id} value={a.id}>{a.emoji} {a.name}</option>
            ))}
          </select>
        )}
        {/* 500er #387: Modell-Wechsler direkt im Chat-Kopf */}
        <select value={aktivesModell} data-e2e="modell-wechsler" aria-label="KI-Modell"
          onChange={(e) => { if (e.target.value) { setzeModell(e.target.value); showToast(`⚙️ Modell: ${e.target.value}`); } }}
          style={{ width: "auto", fontSize: 12, maxWidth: 150 }}>
          {aktivesModell && !modelle.includes(aktivesModell) && <option value={aktivesModell}>{aktivesModell}</option>}
          {modelle.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        {nachrichten.length > 0 && (
          <button onClick={exportiereChat} data-e2e="chat-export" title="Chat als Markdown herunterladen" style={{ fontSize: 12 }}>⬇️ .md</button>
        )}
        {nachrichten.length > 0 && <button onClick={leeren} disabled={laedt} style={{ fontSize: 12 }}>🧹 Leeren</button>}
      </div>

      {/* 500er #388/#376: transparente Vorschau — GENAU das geht mit jeder Frage an die KI. */}
      <details style={{ marginBottom: 10, fontSize: 12 }} data-e2e="prompt-vorschau"
        onToggle={(e) => setPromptOffen((e.target as HTMLDetailsElement).open)}>
        <summary style={{ cursor: "pointer", opacity: 0.7 }}>➜ Das geht an die KI: Kontext &amp; Gedächtnis von {agent.name} anzeigen</summary>
        {promptOffen && (
          <>
            <div style={{ fontSize: 11, color: "var(--muted-c)", margin: "6px 0 0", lineHeight: 1.5 }}>
              Diesen Kontext schickt RED mit jeder Frage mit. Tresor, Tagebuch und Intima sind nie enthalten.
            </div>
            <pre style={{ whiteSpace: "pre-wrap", fontSize: 11, maxHeight: 220, overflowY: "auto", background: "var(--panel-2)", borderRadius: 8, padding: 10, marginTop: 6 }}>
              {baueSystemPrompt(agent, db)}
            </pre>
          </>
        )}
      </details>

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
            {/* 500er #377: Antwort kopieren / als Notiz sichern · #390: Entwurf-Status */}
            {n.rolle === "agent" && (() => {
              const key = n.zeit || `i${i}`;
              const gesichert = uebernommen.has(key);
              return (
              <div style={{ display: "flex", gap: 6, marginTop: 3, alignItems: "center", flexWrap: "wrap" }}>
                {/* 500er #390: KI-Ausgabe bleibt „Entwurf", bis sie aktiv als Notiz übernommen wird. */}
                <span data-e2e="entwurf-badge"
                  title={gesichert ? "Als Notiz übernommen" : "Noch nicht übernommen — mit 🧠→ als Notiz sichern"}
                  style={{ fontSize: 10.5, padding: "1px 8px", borderRadius: 999, whiteSpace: "nowrap",
                    border: `1px solid ${gesichert ? "rgba(224,64,77,0.5)" : "var(--border-c)"}`,
                    background: gesichert ? "rgba(224,64,77,0.12)" : "transparent",
                    color: gesichert ? "#e0404d" : "var(--muted-c)" }}>
                  {gesichert ? "✓ übernommen" : "✎ Entwurf – noch nicht übernommen"}
                </span>
                <button aria-label="Antwort kopieren" data-e2e="antwort-kopieren" title="Antwort kopieren"
                  style={{ fontSize: 11, padding: "2px 7px", opacity: 0.65 }}
                  onClick={() => { void navigator.clipboard?.writeText(n.text).then(() => showToast("📋 Kopiert.")); }}>📋</button>
                <button aria-label="Als Notiz übernehmen" data-e2e="antwort-notiz" title="Als Notiz ins Brain übernehmen"
                  style={{ fontSize: 11, padding: "2px 7px", opacity: 0.65 }}
                  onClick={() => {
                    const titel = `${agent.name}: ${(n.text.split("\n")[0] || "Antwort").replace(/[#*`]/g, "").slice(0, 40)}`;
                    // Automatisch verschlagworten: #ki + Agenten-Tag → Antworten je Agent auffindbar.
                    const agentTag = agent.name.toLowerCase().replace(/[^a-z0-9äöü]+/g, "-").replace(/^-|-$/g, "");
                    update(neueNotiz(titel, "inbox", `${n.text}\n\n#ki${agentTag ? ` #${agentTag}` : ""}`).mutator);
                    setUebernommen((s) => new Set(s).add(key));
                    showToast("🧠 Als Notiz übernommen (Inbox).");
                  }}>🧠→</button>
                {/* ✅ Automatisch: Aufzählungs-/Schritt-Zeilen der Antwort → echte To-Dos in RED Fokus. */}
                {(() => {
                  const aufgaben = extrahiereAufgaben(n.text);
                  if (!aufgaben.length) return null;
                  return (
                    <button aria-label={`${aufgaben.length} Aufgaben übernehmen`} title={`${aufgaben.length} Schritte als To-Dos in RED Fokus anlegen`}
                      style={{ fontSize: 11, padding: "2px 7px", opacity: 0.65 }}
                      onClick={() => {
                        update((d) => { for (const t of aufgaben) neuesTodo(t, "mittel")(d); });
                        showToast(`✅ ${aufgaben.length} Aufgabe${aufgaben.length === 1 ? "" : "n"} in RED Fokus angelegt.`);
                      }}>✅→ {aufgaben.length}</button>
                  );
                })()}
              </div>
              );
            })()}
          </div>
        ))}
        {laedt && (
          laufend ? (
            <div style={{ alignSelf: "flex-start", maxWidth: "85%" }}>
              <div style={{ background: "var(--panel-2)", borderRadius: 12, padding: "8px 12px", fontSize: 13.5, lineHeight: 1.55 }}>
                <Markdown text={laufend} />
                <span style={{ color: "var(--accent-c)" }}>▍</span>
              </div>
            </div>
          ) : (
            <div style={{ color: "var(--muted-c)", fontSize: 13 }}>{agent.emoji} denkt…</div>
          )
        )}
        <div ref={endeRef} />
      </div>

      {bild && (
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8 }}>
          <img src={bild} alt="Anhang" loading="lazy" style={{ height: 56, borderRadius: 8, border: "1px solid var(--border-c)" }} />
          <button onClick={() => setBild(null)} style={{ fontSize: 12 }} aria-label="Bild entfernen">✕ Bild entfernen</button>
          <span style={{ fontSize: 11.5, color: "var(--muted-c)" }}>wird mit deiner Frage analysiert (Vision-Modell nötig)</span>
        </div>
      )}
      {(() => {
        const vorschlag = intentAktion(frage);
        if (!vorschlag || !onNavigate) return null;
        return (
          <button
            className="wow-chip"
            onClick={() => { onNavigate(vorschlag.vorschlagTab!); showToast(`→ ${vorschlag.aktion}`); }}
            style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6 }}
            title={`Intent: ${vorschlag.domain} (${Math.round(vorschlag.konfidenz * 100)}%)`}
          >
            ⚡ {vorschlag.aktion} →
          </button>
        );
      })()}
      <div style={{ display: "flex", gap: 6, marginTop: 10, alignItems: "center" }}>
        <input ref={fileRef} type="file" accept="image/*" onChange={fotoWaehlen} style={{ display: "none" }} />
        <button onClick={() => fileRef.current?.click()} title="Foto anhängen" aria-label="Foto anhängen" style={{ fontSize: 17, padding: "6px 10px" }}>📎</button>
        <button
          onClick={sprechen}
          title="Sprechen (Mikrofon)"
          aria-label="Mit Mikrofon sprechen"
          style={{ fontSize: 17, padding: "6px 10px", background: hoert ? "#e5534b" : undefined, color: hoert ? "#fff" : undefined }}
        >
          🎤
        </button>
        <input
          placeholder={hoert ? "Ich höre zu…" : `${agent.name} fragen…`} aria-label="Nachricht an den Agenten"
          value={frage}
          onChange={(e) => setFrage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && senden()}
          style={{ flex: 1 }}
          autoFocus
        />
        <button onClick={() => senden()} disabled={laedt || (!frage.trim() && !bild)} style={{ background: "var(--accent-c)", color: "#fff" }}>
          Senden
        </button>
        {/* ⏹ 500er #392: prominenter Stopp-Knopf — bricht den laufenden Stream sofort ab. */}
        {laedt && (
          <button onClick={() => abbruchRef.current?.abort()} data-e2e="stopp"
            title="Antwort stoppen" aria-label="Antwort stoppen"
            style={{ background: "#b5675f", color: "#fff", fontWeight: 650, whiteSpace: "nowrap" }}>
            ⏹ Stopp
          </button>
        )}
        {/* 🎫 500er #382: grobe Token-Schätzung (Ops-Formel: Zeichen/4) */}
        <span data-e2e="token-badge" title="Grobe Schätzung: (Verlauf + Frage) ÷ 4 Zeichen je Token — gleiche Formel wie RED Ops"
          style={{ fontSize: 10.5, opacity: 0.5, alignSelf: "center", whiteSpace: "nowrap" }}>
          ~{Math.ceil((nachrichten.reduce((s, n) => s + n.text.length, 0) + frage.length) / 4)} Tok
        </span>
      </div>
      {/* 🔗 RAG-Umschalter: relevante Wissens-Notizen als Kontext einbeziehen (Standard AN). */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
        <button className={`wow-chip${wissenKontext ? " active" : ""}`} onClick={wissenKontextUmschalten}
          aria-pressed={wissenKontext} data-e2e="wissen-kontext"
          title="Passende Notizen aus deinem Wissen (BM25 + verbundene [[Notizen]]) als Kontext an die KI mitgeben. Nur nicht-private Notizen.">
          🔗 Mein Wissen einbeziehen
        </button>
        {/* 🛠 Handeln-Umschalter: RED darf Aktionen VORSCHLAGEN (mit Bestätigung). */}
        <button className={`wow-chip${handeln ? " active" : ""}`} onClick={handelnUmschalten}
          aria-pressed={handeln} data-e2e="handeln"
          title={`${agentWerkzeuge.length} für diesen Agenten erlaubte Werkzeuge. Schreibende Aktionen brauchen immer deine Bestätigung.`}>
          🛠 RED Werkzeuge · {agentWerkzeuge.length}
        </button>
        {onNavigate && (
          <button className="wow-chip" onClick={() => onNavigate("toolcall")} title="Werkzeug-Katalog, Sicherheit und Verlauf öffnen">
            🎛 Katalog
          </button>
        )}
        {wissenKontext && letzteQuellen.length > 0 && (
          <span style={{ fontSize: 11, opacity: 0.6, display: "inline-flex", alignItems: "center", gap: 4, flexWrap: "wrap" }} role="status">
            📎 {letzteQuellen.length} {letzteQuellen.length === 1 ? "Notiz" : "Notizen"} genutzt:
            {letzteQuellen.map((titel) => (
              <span key={titel} style={{ padding: "1px 6px", borderRadius: 6, background: "rgba(224,64,77,0.12)", border: "1px solid rgba(224,64,77,0.28)", whiteSpace: "nowrap" }}>{titel}</span>
            ))}
          </span>
        )}
      </div>
      {/* 🛠 Aktions-Vorschläge (Function-Calling) — Ausführung NUR nach Bestätigung. */}
      {toolVorschlaege.length > 0 && (
        <div data-e2e="tool-vorschlaege" style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
          {toolVorschlaege.map((v, index) => (
            <div key={v.callId || `${v.toolId}:${index}`} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 10, border: "1px solid rgba(224,64,77,0.4)", background: "rgba(224,64,77,0.08)", flexWrap: "wrap" }}>
              <span style={{ fontSize: 18 }} aria-hidden="true">🎛</span>
              <span style={{ flex: 1, fontSize: 13, minWidth: 180 }}>
                <b>{v.label}</b>
                {v.detail && <small style={{ display: "block", marginTop: 3, opacity: 0.7 }}>{v.detail}</small>}
                {v.fehler && <small style={{ display: "block", marginTop: 3, color: "#d98c7a" }}>⚠ {v.fehler}</small>}
              </span>
              <button className="wow-btn primary" data-e2e="tool-ok" disabled={!!v.fehler} onClick={() => toolUebernehmen(v)}>✓ Übernehmen</button>
              <button className="wow-btn" onClick={() => toolVerwerfen(v)}>Verwerfen</button>
            </div>
          ))}
        </div>
      )}
      {/* ❌→🔁 500er #393: sichtbarer Fehler + 1-Klick-Retry */}
      {sendeFehler && (
        <div data-e2e="sende-fehler" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, padding: "8px 10px", borderRadius: 10, border: "1px solid rgba(248,113,113,0.45)", background: "rgba(248,113,113,0.08)", fontSize: 12.5 }}>
          <span style={{ flex: 1 }}>❌ Antwort fehlgeschlagen: {sendeFehler.slice(0, 120)}</span>
          <button onClick={() => senden()} disabled={laedt} style={{ whiteSpace: "nowrap" }}>🔁 Nochmal senden</button>
        </div>
      )}
      {/* 🔌 500er #380: einheitlicher „KI nicht verbunden"-Hinweis + 1-Klick zurück zur KI-Einrichtung */}
      {offline && !laedt && !sendeFehler && (
        <KiOfflineHinweis aktion={onZurueck} label="← Zur KI-Einrichtung" kompakt />
      )}
      {/* 🐢 500er #385: Reber-Schnellchips — Lern-Nachfragen mit einem Tipp */}
      {agent.id === "reber" && nachrichten.length > 0 && !laedt && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
          {[
            ["🐢 Erkläre langsamer", "Erkläre das bitte nochmal langsamer und in kleinen Schritten."],
            ["🧒 Einfacher bitte", "Erkläre es einfacher, mit einem Alltagsbeispiel."],
            ["🔁 Noch ein Beispiel", "Gib mir bitte noch ein Beispiel dazu — mit kurdischem Satz und deutscher Übersetzung."],
            ["❓ Frag mich ab", "Stell mir jetzt 3 kurze Fragen, um zu prüfen, ob ich es verstanden habe."],
          ].map(([label, text]) => (
            <button key={label} className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => senden(text)}>
              {label}
            </button>
          ))}
        </div>
      )}
      {/* 💬 Generische Nachfrage-Chips für alle übrigen Agenten (nach einer Antwort). */}
      {agent.id !== "reber" && nachrichten.length > 0 && !laedt && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
          {[
            ["🔎 Kürzer fassen", "Fasse deine letzte Antwort in maximal 3 Sätzen zusammen."],
            ["➕ Mehr Details", "Geh bei deiner letzten Antwort mehr in die Tiefe und ergänze konkrete Details."],
            ["💡 Beispiel", "Gib mir ein konkretes Beispiel aus dem Alltag zu deiner letzten Antwort."],
            ["✅ In Schritte zerlegen", "Zerlege deine letzte Antwort in konkrete, umsetzbare Schritte."],
          ].map(([label, text]) => (
            <button key={label} className="wow-chip" style={{ fontSize: 11.5 }} onClick={() => senden(text)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
