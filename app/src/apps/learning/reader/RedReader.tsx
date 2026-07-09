import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { ModulKopf } from "../../../components/standard/ModulStandard";
import { liesDateiAlsText } from "../../../utils/portabel";
import {
  ladeBasisLexikon, sucheBasis, uebernehmeBasisWort, type LexikonRichtung,
} from "../lexis/services/LexikonService";

/* ============================================================
 * 📖 RED Reader light (Blueprint LEX-009) — eigenen Text lesen,
 * Wort anklicken → Basis-Lexikon-Lookup → als Vokabel übernehmen.
 * TXT/Markdown per Einfügen oder Datei; Text bleibt nur im
 * localStorage dieses Geräts. EHRLICH: kein EPUB (bräuchte
 * Parser-Dependency — Future). Ohne KI.
 * ============================================================ */

const TEXT_KEY = "redOs.readerText";

export function RedReader({ showToast }: { showToast: (m: string) => void }) {
  const [, update] = useDB();
  const [text, setText] = useState(() => { try { return localStorage.getItem(TEXT_KEY) ?? ""; } catch { return ""; } });
  const [richtung, setRichtung] = useState<LexikonRichtung>("ku");
  const [lexikonBereit, setLexikonBereit] = useState(false);
  const [aktivWort, setAktivWort] = useState<string | null>(null);

  useEffect(() => {
    ladeBasisLexikon(richtung).then((d) => setLexikonBereit(!!d));
  }, [richtung]);

  const speichereText = (t: string) => {
    setText(t);
    try { localStorage.setItem(TEXT_KEY, t.slice(0, 200_000)); } catch { /* zu groß — nur Session */ }
  };

  const treffer = useMemo(() => {
    if (!aktivWort) return [];
    return sucheBasis(richtung, aktivWort, 5);
  }, [aktivWort, richtung]);

  const woerter = useMemo(() => {
    // Text in klickbare Tokens zerlegen (Wörter vs. Rest), Kappe fürs Rendering
    return text.slice(0, 40_000).split(/(\p{L}[\p{L}\p{M}'’-]*)/u);
  }, [text]);

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent="#f0a675" />
      <div style={{ position: "relative", maxWidth: 900, margin: "0 auto", padding: "4px 2px 24px" }}>
        <ModulKopf titel="📖 RED Reader"
          untertitel={`Lesen + Klick-Wörterbuch (${richtung === "ku" ? "Kurdisch→Deutsch" : "Deutsch→Kurdisch"}) — ${lexikonBereit ? "Lexikon bereit" : "Lexikon lädt …"}`}
          hilfe="Füge einen Text ein (oder lade eine .txt/.md-Datei), klicke ein Wort an und RED schlägt es im Basis-Lexikon nach. Mit einem Klick übernimmst du es als Vokabel in RED Lexis. Der Text bleibt nur auf diesem Gerät. EPUB ist bewusst nicht dabei (bräuchte eine Fremd-Bibliothek).">
          <select value={richtung} onChange={(e) => setRichtung(e.target.value as LexikonRichtung)} aria-label="Richtung">
            <option value="ku">KU→DE</option>
            <option value="de">DE→KU</option>
          </select>
          <label className="wow-btn" style={{ cursor: "pointer" }}>
            📂 Datei
            <input type="file" accept=".txt,.md" style={{ display: "none" }}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                speichereText(await liesDateiAlsText(f));
                showToast(`„${f.name}" geladen 📖`);
              }} />
          </label>
          {text && <button className="wow-btn" onClick={() => { speichereText(""); setAktivWort(null); }}>✖ Text leeren</button>}
        </ModulKopf>

        {!text ? (
          <textarea rows={10} placeholder="Text hier einfügen (Artikel, Liedtext, Kapitel …) — oder oben eine .txt/.md-Datei laden."
            style={{ width: "100%" }}
            onChange={(e) => speichereText(e.target.value)} />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(220px, 1fr)", gap: 12 }}>
            <div className="wow-card" style={{ padding: 16, fontSize: 15, lineHeight: 1.8, maxHeight: "62vh", overflowY: "auto" }}>
              {woerter.map((tok, i) =>
                /\p{L}/u.test(tok) ? (
                  <span key={i} onClick={() => setAktivWort(tok)}
                    style={{ cursor: "pointer", borderRadius: 3, padding: "0 1px",
                      background: aktivWort === tok ? "rgba(240,166,117,0.28)" : "transparent" }}>
                    {tok}
                  </span>
                ) : <span key={i}>{tok}</span>,
              )}
              {text.length > 40_000 && <div style={{ fontSize: 11, opacity: 0.5, marginTop: 8 }}>… (Anzeige auf 40k Zeichen gekappt)</div>}
            </div>
            <div className="wow-card" style={{ padding: 12, alignSelf: "start", position: "sticky", top: 8 }}>
              {!aktivWort ? (
                <div style={{ fontSize: 12.5, opacity: 0.6 }}>👈 Klicke ein Wort im Text an.</div>
              ) : (
                <>
                  <b style={{ fontSize: 14 }}>🔎 {aktivWort}</b>
                  {treffer.length === 0 ? (
                    <div style={{ fontSize: 12, opacity: 0.6, marginTop: 6 }}>{lexikonBereit ? "Kein Treffer im Basis-Lexikon." : "Lexikon lädt noch …"}</div>
                  ) : (
                    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
                      {treffer.map((e, i) => (
                        <div key={i} style={{ fontSize: 12.5, borderTop: i ? "1px solid rgba(255,255,255,0.08)" : "none", paddingTop: i ? 8 : 0 }}>
                          <b>{e.w}</b> — {e.ue.join(", ")}
                          <button className="wow-btn" style={{ fontSize: 10.5, padding: "2px 8px", marginLeft: 6 }}
                            onClick={() => { update(uebernehmeBasisWort(e, richtung)); showToast(`„${e.w}" in RED Lexis übernommen 🗣`); }}>
                            ＋ Lexis
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
