import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { leseRedOs, neueNotiz, ORDNER, alleTags } from "../wissen/services/WissenService";
import { ladeHerunter } from "../../../utils/portabel";
import { hybridSuche, verwandteNotizen } from "./services/HybridSucheService";
import { frageAntwort, type ZgAntwort, type Detailgrad } from "./services/ZweitgehirnService";
import { frageVerlauf, merkeFrage, vorschlaege, loescheVerlauf } from "./services/ZweitgehirnVerlaufService";
import { sprich, ttsVerfuegbar } from "../../learning/lexis/services/AudioService";
import { sprache } from "../../../settings/i18n";

/* ============================================================
 * 🧠 RED Zweitgehirn — frag deine eigenen Notizen (belegt) + Hybrid-Suche.
 * Ideen aus secondbrain-ai (MIT), browser-only neu gebaut.
 * ============================================================ */

const AKZENT = "#a78bfa";

const MODUS_META: Record<ZgAntwort["modus"], { label: string; farbe: string }> = {
  ki: { label: "KI · quellenbelegt", farbe: "#22c55e" },
  extraktiv: { label: "Extraktiv · nur Auszüge", farbe: "#eab308" },
  "keine-evidenz": { label: "Keine Belege", farbe: "#f97316" },
};

export function RedZweitgehirn({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const notizen = leseRedOs(db).notizen;

  const [frage, setFrage] = useState("");
  const [lauft, setLauft] = useState(false);
  const [stream, setStream] = useState("");
  const [erg, setErg] = useState<ZgAntwort | null>(null);
  const [verlauf, setVerlauf] = useState<string[]>([]);
  const [nachfrage, setNachfrage] = useState("");
  const [detail, setDetail] = useState<Detailgrad>("normal");
  const vorschl = useMemo(() => vorschlaege(notizen, 5), [notizen]);
  useEffect(() => { setVerlauf(frageVerlauf()); }, []);

  const [sucheQ, setSucheQ] = useState("");
  const [sucheOrdner, setSucheOrdner] = useState("");
  const suchNotizen = useMemo(() => (sucheOrdner ? notizen.filter((n) => n.ordner === sucheOrdner) : notizen), [notizen, sucheOrdner]);
  const treffer = useMemo(() => hybridSuche(suchNotizen, sucheQ, 12), [suchNotizen, sucheQ]);
  const verwandt = useMemo(() => verwandteNotizen(notizen, treffer, 6), [notizen, treffer]);

  async function fragen(override?: string) {
    const q = (override ?? frage).trim();
    if (!q || lauft) return;
    if (override) setFrage(override);
    setLauft(true); setErg(null); setStream("");
    try {
      const antwort = await frageAntwort(db, q, (bisher) => setStream(bisher), undefined, detail);
      setErg(antwort);
      setVerlauf(merkeFrage(q));
    } catch {
      showToast("Frage fehlgeschlagen");
    } finally {
      setLauft(false); setStream("");
    }
  }

  function alsNotiz() {
    if (!erg) return;
    const belegteQuellen = erg.quellen.filter((q) => q.verwendet);
    const quellenMd = belegteQuellen.map((q) => `- [${q.nr}] [[${q.titel}]]`).join("\n");
    const inhalt = `# ${erg.frage}\n\n${erg.antwort}\n\n---\n**Quellen:**\n${quellenMd || "—"}\n\n#zweitgehirn`;
    update(neueNotiz(`Frage: ${erg.frage}`.slice(0, 80), "inbox", inhalt).mutator);
    showToast("Als Notiz gespeichert");
  }

  async function nachfragen() {
    const q = nachfrage.trim();
    if (!q || lauft || !erg) return;
    const vk = { frage: erg.frage, antwort: erg.antwort };
    setNachfrage(""); setLauft(true); setStream("");
    try {
      const antwort = await frageAntwort(db, q, (b) => setStream(b), vk, detail);
      setErg(antwort); setVerlauf(merkeFrage(q));
    } catch { showToast("Nachfrage fehlgeschlagen"); }
    finally { setLauft(false); setStream(""); }
  }

  function exportMd() {
    if (!erg) return;
    const quellenMd = erg.quellen.filter((qq) => qq.verwendet).map((qq) => `- [${qq.nr}] ${qq.titel}`).join("\n");
    const slug = erg.frage.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "frage";
    ladeHerunter(`zweitgehirn-${slug}.md`, `# ${erg.frage}\n\n${erg.antwort}\n\n## Quellen\n${quellenMd || "—"}\n`, "text/markdown");
    showToast("Als Markdown exportiert");
  }

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 820, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 14 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🧠 RED Zweitgehirn</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Frag deine {notizen.length} Notizen — Antworten NUR aus deinen Quellen, mit Beleg. Tresor/Tagebuch bleiben tabu.
          </div>
          <div style={{ fontSize: 11, opacity: 0.45, marginTop: 2 }}>
            {notizen.length} Notizen · {alleTags(notizen).length} Tags · {new Set(notizen.map((n) => n.ordner)).size} Ordner
          </div>
        </div>

        {/* — Frage-Antwort — */}
        <div className="wow-card" style={{ padding: 16, marginBottom: 18 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              value={frage}
              onChange={(e) => setFrage(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") fragen(); }}
              placeholder="Was möchtest du aus deinen Notizen wissen?"
              aria-label="Frage an dein Zweitgehirn"
              style={inputStil}
            />
            <button onClick={() => fragen()} disabled={!frage.trim() || lauft} className="wow-btn" style={btnStil}>
              {lauft ? "…" : "Fragen"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, opacity: 0.5 }}>Antwortlänge:</span>
            {([["kurz", "Kurz"], ["normal", "Normal"], ["ausfuehrlich", "Ausführlich"]] as const).map(([d, label]) => (
              <button key={d} onClick={() => setDetail(d)} className="wow-chip"
                style={{ cursor: "pointer", fontSize: 11, background: detail === d ? `${AKZENT}22` : undefined, fontWeight: detail === d ? 700 : 400 }}>{label}</button>
            ))}
          </div>

          {!erg && !lauft && (vorschl.length > 0 || verlauf.length > 0) && (
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
              {vorschl.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                  {vorschl.map((v) => (
                    <button key={v} onClick={() => fragen(v)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }}>💡 {v}</button>
                  ))}
                  <button onClick={() => fragen(vorschl[Math.floor(Math.random() * vorschl.length)])} className="wow-chip"
                    style={{ cursor: "pointer", fontSize: 12 }} title="Zufällige Frage aus deinen Notizen">🎲 Zufall</button>
                </div>
              )}
              {verlauf.length > 0 && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {verlauf.map((v) => (
                    <button key={v} onClick={() => fragen(v)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12, opacity: 0.75 }}>🕘 {v}</button>
                  ))}
                  <button onClick={() => { loescheVerlauf(); setVerlauf([]); }} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, opacity: 0.5 }} title="Verlauf löschen">🗑</button>
                </div>
              )}
            </div>
          )}

          {lauft && stream && (
            <div style={{ marginTop: 12, whiteSpace: "pre-wrap", fontSize: 14, opacity: 0.85 }}>{stream}▍</div>
          )}

          {erg && !lauft && (
            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: 12.5, opacity: 0.55, marginBottom: 8, fontStyle: "italic" }}>❯ {erg.frage}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: `${MODUS_META[erg.modus].farbe}22`, color: MODUS_META[erg.modus].farbe }}>
                  {MODUS_META[erg.modus].label}
                </span>
                {erg.modus !== "keine-evidenz" && <span style={{ fontSize: 10, opacity: 0.4 }}>{erg.antwort.trim().split(/\s+/).filter(Boolean).length} Wörter · {erg.quellen.filter((x) => x.verwendet).length} Quellen</span>}
                {erg.modus !== "keine-evidenz" && (
                  <>
                    <button onClick={() => { navigator.clipboard?.writeText(erg.antwort); showToast("Antwort kopiert"); }} className="wow-chip" style={{ cursor: "pointer" }}>📋 Kopieren</button>
                    {ttsVerfuegbar() && <button onClick={() => sprich(erg.antwort.replace(/\[\d{1,3}\]/g, ""), sprache() === "ku" ? "kurmanci" : "de")} className="wow-chip" style={{ cursor: "pointer" }} title="Antwort vorlesen">🔊 Vorlesen</button>}
                    <button onClick={alsNotiz} className="wow-chip" style={{ cursor: "pointer" }}>📝 Als Notiz</button>
                    <button onClick={exportMd} className="wow-chip" style={{ cursor: "pointer" }}>⤓ .md</button>
                    <button onClick={() => { navigator.clipboard?.writeText(erg.quellen.filter((x) => x.verwendet).map((x) => `[[${x.titel}]]`).join(" ")); showToast("Quellen kopiert"); }} className="wow-chip" style={{ cursor: "pointer" }}>📎 Quellen</button>
                  </>
                )}
                <button onClick={() => { setErg(null); setFrage(""); }} className="wow-chip" style={{ cursor: "pointer" }}>✏️ Neue Frage</button>
              </div>
              {erg.hinweis && <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{erg.hinweis}</div>}
              <div style={{ whiteSpace: "pre-wrap", fontSize: 14.5, lineHeight: 1.5 }}>
                {erg.antwort.split(/(\[\d{1,3}\])/g).map((teil, i) =>
                  /^\[\d{1,3}\]$/.test(teil)
                    ? <span key={i} style={{ color: AKZENT, fontWeight: 700 }}>{teil}</span>
                    : teil,
                )}
              </div>

              {erg.quellen.length > 0 && (
                <div style={{ marginTop: 14 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>QUELLEN</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {erg.quellen.map((q) => (
                      <button key={q.nr} onClick={() => fragen(`Was steht in „${q.titel}"?`)} className="wow-card"
                        style={{ padding: "8px 10px", opacity: q.verwendet ? 1 : 0.55, cursor: "pointer", textAlign: "left", border: "1px solid rgba(255,255,255,0.08)", width: "100%" }}
                        title="Dazu fragen">
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                          <span style={{ color: AKZENT }}>[{q.nr}]</span> {q.titel} {q.verwendet && <span style={{ fontSize: 10, color: "#22c55e" }}>✓ zitiert</span>}
                        </div>
                        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{q.beleg}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {erg.modus !== "keine-evidenz" && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
                  <input value={nachfrage} onChange={(e) => setNachfrage(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") nachfragen(); }}
                    placeholder="Nachfragen (nutzt die vorige Antwort als Kontext) …"
                    aria-label="Nachfrage" style={inputStil} />
                  <button onClick={nachfragen} disabled={!nachfrage.trim()} className="wow-btn" style={btnStil}>↪ Nachfragen</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* — Hybrid-Suche — */}
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>🔎 Hybrid-Suche (RRF)</div>
          <input
            value={sucheQ}
            onChange={(e) => setSucheQ(e.target.value)}
            placeholder="Notizen durchsuchen (Volltext + Titel/Tags fusioniert) …"
            aria-label="Notizen durchsuchen"
            style={inputStil}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
            <button onClick={() => setSucheOrdner("")} className="wow-chip" style={{ cursor: "pointer", fontSize: 11.5, background: !sucheOrdner ? `${AKZENT}22` : undefined }}>Alle</button>
            {ORDNER.map((o) => (
              <button key={o.id} onClick={() => setSucheOrdner(sucheOrdner === o.id ? "" : o.id)} className="wow-chip"
                style={{ cursor: "pointer", fontSize: 11.5, background: sucheOrdner === o.id ? `${AKZENT}22` : undefined }}>{o.ico} {o.name}</button>
            ))}
          </div>
          <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            {!sucheQ.trim() && <div style={{ opacity: 0.6, fontSize: 13 }}>Tippe oben — RED fusioniert Volltext- und Titel-Relevanz per Reciprocal-Rank-Fusion.</div>}
            {!sucheQ.trim() && alleTags(notizen).length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                {alleTags(notizen).slice(0, 12).map((t) => (
                  <button key={t.tag} onClick={() => setSucheQ(t.tag)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}>#{t.tag} <span style={{ opacity: 0.5 }}>{t.anzahl}</span></button>
                ))}
              </div>
            )}
            {sucheQ.trim() && treffer.length === 0 && <div style={{ opacity: 0.6, fontSize: 13 }}>Kein Treffer für „{sucheQ}".</div>}
            {sucheQ.trim() && treffer.length > 0 && <div style={{ opacity: 0.5, fontSize: 11 }}>{treffer.length} Treffer{sucheOrdner ? ` in ${ORDNER.find((o) => o.id === sucheOrdner)?.name}` : ""}</div>}
            {treffer.map((t) => (
              <div key={t.notiz.id} className="wow-card" style={{ padding: "8px 10px", display: "flex", gap: 8, alignItems: "flex-start" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{t.notiz.titel}
                    <span style={{ fontSize: 10, opacity: 0.4, fontWeight: 400, marginLeft: 6 }}>{ORDNER.find((o) => o.id === t.notiz.ordner)?.ico} {t.notiz.geaendert?.slice(0, 10)}</span>
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.7, marginTop: 2 }}>{t.beleg}</div>
                </div>
                <button onClick={() => fragen(`Was steht in „${t.notiz.titel}"?`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }} title="Dazu fragen">❓</button>
              </div>
            ))}
          </div>
          {verwandt.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 6 }}>🔗 VERWANDT (über [[Links]])</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {verwandt.map((n) => (
                  <button key={n.id} onClick={() => fragen(`Was steht in „${n.titel}"?`)} className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} title="Dazu fragen">{n.titel}</button>
                ))}
              </div>
            </div>
          )}
          {onNavigate && (
            <button onClick={() => onNavigate("notizen")} className="wow-chip" style={{ cursor: "pointer", marginTop: 10 }}>📝 Zu den Notizen</button>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStil: React.CSSProperties = {
  flex: "1 1 220px", minWidth: 0, fontSize: 14, padding: "9px 12px", borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit", width: "100%",
};
const btnStil: React.CSSProperties = {
  fontSize: 14, padding: "9px 18px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)",
  background: "rgba(255,255,255,0.08)", color: "inherit", cursor: "pointer",
};
