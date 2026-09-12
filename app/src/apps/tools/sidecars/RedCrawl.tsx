import { useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { dbStore } from "../../../database/store";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseSidecars } from "./services/SidecarService";
import { crawlSeite, type CrawlMode, type CrawlResponse } from "./services/CrawlService";
import { neueNotiz } from "../../brain/wissen/services/WissenService";
import { entschaerfe } from "../../ai/kernel/security/UntrustedContent";

const AKZENT = "#b18b61";

export function RedCrawl({ showToast, onNavigate }: { showToast: (m: string) => void; onNavigate: (t: TabId) => void }) {
  const [db, update] = useDB();
  const verbunden = !!leseSidecars(db).dienste.crawl4ai?.url;
  const [url, setUrl] = useState("");
  const [mode, setMode] = useState<CrawlMode>("markdown");
  const [busy, setBusy] = useState(false);
  const [erg, setErg] = useState<CrawlResponse | null>(null);
  const [fehler, setFehler] = useState("");

  const abrufen = async () => {
    if (!url.trim()) return;
    setBusy(true); setFehler(""); setErg(null);
    try {
      const r = await crawlSeite(dbStore.getSnapshot(), url.trim(), mode);
      setErg(r);
      if (!r.markdown && !r.links.length) setFehler("Antwort war leer — prüfe die Crawl4AI-Version/den Endpunkt.");
    } catch (e) {
      setFehler(e instanceof Error ? e.message : "Fehler beim Abruf.");
    } finally {
      setBusy(false);
    }
  };

  const alsNotiz = () => {
    if (!erg) return;
    const titel = (typeof erg.meta.title === "string" && erg.meta.title ? erg.meta.title : erg.url).slice(0, 120);
    // Gecrawlte Web-Inhalte sind UNTRUSTED: Geheimnisse strippen + Prompt-Injection
    // neutralisieren, bevor sie in eine Notiz wandern (die später der KI vorliegen kann).
    const sicheresMd = entschaerfe(erg.markdown || "(kein Markdown)").text;
    const sichereLinks = erg.links.slice(0, 40).map((l) => entschaerfe(l).text);
    const inhalt = `Quelle: ${erg.url}\nAbgerufen: ${new Date().toLocaleString("de-CH")} (Crawl4AI)\n\n${sicheresMd}\n${sichereLinks.length ? `\n\n## Links\n${sichereLinks.map((l) => `- ${l}`).join("\n")}` : ""}`;
    const { mutator } = neueNotiz(titel, "inbox", inhalt);
    update(mutator);
    showToast("📝 Als Notiz gespeichert (Inbox)");
  };

  // #412 Crawl→Reader-Brücke: gecrawlten Artikel direkt als Lesetext (#lesetext-Notiz,
  // die der Reader auflistet) speichern — nur der reine Markdown-Text, ohne Link-Anhang.
  const alsLesetext = () => {
    if (!erg?.markdown) { showToast("Kein Text zum Lesen vorhanden."); return; }
    const titel = (typeof erg.meta.title === "string" && erg.meta.title ? erg.meta.title : erg.url).slice(0, 120);
    const inhalt = `#lesetext\nQuelle: ${erg.url}\n\n${entschaerfe(erg.markdown).text}`;
    const { mutator } = neueNotiz(titel, "inbox", inhalt);
    update(mutator);
    showToast("📖 Als Lesetext gespeichert — im Reader auswählbar.");
  };

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🕸 RED Research — Web → Notiz</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>Saubere Aufbereitung einer Webseite zu Markdown über deinen Crawl4AI-Sidecar. Ergebnis landet als Notiz in RED (mit Quelle).</div>
        </div>

        {!verbunden ? (
          <div className="wow-card" style={{ padding: 20, textAlign: "center", opacity: 0.8 }}>
            Crawl4AI ist nicht verbunden. Richte den Sidecar zuerst ein:{" "}
            <button className="wow-chip" onClick={() => onNavigate("sidecars")}>🔌 RED Sidecars</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="wow-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…" aria-label="URL" onKeyDown={(e) => e.key === "Enter" && abrufen()} style={{ width: "100%" }} />
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <select value={mode} onChange={(e) => setMode(e.target.value as CrawlMode)} aria-label="Crawl-Modus">
                  <option value="markdown">Markdown</option>
                  <option value="links">Links</option>
                  <option value="deep">Deep</option>
                </select>
                <button className="wow-btn" onClick={abrufen} disabled={busy || !url.trim()}>{busy ? "Lädt…" : "Abrufen"}</button>
              </div>
            </div>

            {fehler && <div className="wow-card" style={{ padding: 12, color: "#d99a8f" }}>⚠️ {fehler}</div>}

            {erg && (
              <div className="wow-card" style={{ padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <b style={{ fontSize: 13.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{typeof erg.meta.title === "string" && erg.meta.title ? erg.meta.title : erg.url}</b>
                  <button className="wow-chip" style={{ marginLeft: "auto" }} onClick={alsNotiz}>📝 Als Notiz speichern</button>
                  {mode !== "links" && erg.markdown && <button className="wow-chip" onClick={alsLesetext} title="Als Lesetext für den Reader speichern">📖 Als Lesetext</button>}
                </div>
                {mode !== "links" && (
                  <pre style={{ fontSize: 12, whiteSpace: "pre-wrap", maxHeight: 340, overflow: "auto", opacity: 0.9, margin: 0 }}>{erg.markdown.slice(0, 6000) || "(kein Markdown)"}</pre>
                )}
                {(mode === "links" || mode === "deep") && erg.links.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: 12, opacity: 0.8 }}>{erg.links.length} Links · {erg.links.slice(0, 30).map((l, i) => <div key={i} style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l}</div>)}</div>
                )}
              </div>
            )}
          </div>
        )}
        <div style={{ fontSize: 11, opacity: 0.45, textAlign: "center", marginTop: 14 }}>RED ruft nur deinen selbst gehosteten Crawl4AI. Nichts läuft in RED.</div>
      </div>
    </div>
  );
}
