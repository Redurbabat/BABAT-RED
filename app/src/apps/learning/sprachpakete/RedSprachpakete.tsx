import { useEffect, useMemo, useState } from "react";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import {
  ladeSprachen, ladePaket, ladeGrammatik, ladeTexte, sucheWoerter,
  type SprachInfo, type PaketAsset, type Grammatik, type LeseText,
} from "./services/SprachpaketeService";

/* ============================================================
 * 🌍 RED Sprach-Pakete — Wörterbuch, Grammatik & Lesetexte in 9 Sprachen.
 * Inhalte aus PolyWorld (lerning-), als statische Assets geladen (nie localStorage).
 * Ergänzt RED Lexis (Kurmancî-Kern bleibt unberührt) um mehrsprachige Inhalte.
 * ============================================================ */

const AKZENT = "#7dd3fc";
const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];
type Unter = "woerter" | "grammatik" | "texte";

export function RedSprachpakete({ onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate?: (tab: TabId) => void;
}) {
  const [sprachen, setSprachen] = useState<SprachInfo[]>([]);
  const [code, setCode] = useState<string>("");
  const [paket, setPaket] = useState<PaketAsset | null>(null);
  const [ladend, setLadend] = useState(true);
  const [unter, setUnter] = useState<Unter>("woerter");

  const [q, setQ] = useState("");
  const [cefr, setCefr] = useState("");
  const [grammatik, setGrammatik] = useState<Grammatik[]>([]);
  const [texte, setTexte] = useState<LeseText[]>([]);
  const [offenerText, setOffenerText] = useState<string | null>(null);

  useEffect(() => {
    ladeSprachen().then((s) => {
      setSprachen(s);
      setCode((c) => c || s.find((x) => x.code === "ku-kmr")?.code || s[0]?.code || "");
      setLadend(false);
    });
    ladeGrammatik().then(setGrammatik);
    ladeTexte().then(setTexte);
  }, []);

  useEffect(() => {
    if (!code) return;
    setPaket(null);
    ladePaket(code).then(setPaket);
  }, [code]);

  const treffer = useMemo(() => (paket ? sucheWoerter(paket.eintraege, q, cefr) : []), [paket, q, cefr]);
  const gramFuer = useMemo(() => grammatik.filter((g) => g.sprache === code), [grammatik, code]);
  const texteFuer = useMemo(() => texte.filter((t) => t.sprache === code), [texte, code]);

  if (ladend) return <div style={{ padding: 24, opacity: 0.7 }}>Lade Sprach-Pakete …</div>;
  if (!sprachen.length) return (
    <div style={{ padding: 24, opacity: 0.75 }}>
      Sprach-Pakete nicht gefunden. Erzeuge sie mit <code>node tools/lexikon/polyworld-etl.mjs</code> und baue neu.
    </div>
  );

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: 860, margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ marginBottom: 12 }}>
          <h1 style={{ margin: 0, fontSize: 24 }}>🌍 Sprach-Pakete</h1>
          <div style={{ fontSize: 12.5, opacity: 0.65 }}>
            Wörterbuch, Grammatik & Lesetexte in 9 Sprachen — Inhalte aus PolyWorld, deutsch übersetzt.
          </div>
        </div>

        {/* Sprachwahl */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
          {sprachen.map((s) => (
            <button key={s.code} onClick={() => { setCode(s.code); setOffenerText(null); }} className="wow-chip"
              style={{ cursor: "pointer", background: code === s.code ? `${AKZENT}33` : undefined, fontWeight: code === s.code ? 700 : 400 }}>
              {s.name} <span style={{ opacity: 0.55, fontSize: 11 }}>{s.anzahl}</span>
            </button>
          ))}
        </div>

        {/* Unter-Tabs */}
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {([["woerter", "📖 Wörterbuch"], ["grammatik", `🧩 Grammatik (${gramFuer.length})`], ["texte", `📚 Texte (${texteFuer.length})`]] as const).map(([id, label]) => (
            <button key={id} onClick={() => setUnter(id as Unter)} className="wow-chip"
              style={{ cursor: "pointer", background: unter === id ? `${AKZENT}22` : undefined, fontWeight: unter === id ? 700 : 400 }}>
              {label}
            </button>
          ))}
        </div>

        {/* Wörterbuch */}
        {unter === "woerter" && (
          <div className="wow-card" style={{ padding: 16 }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Wort oder deutsche Bedeutung suchen …"
              aria-label="Wörterbuch durchsuchen" style={inputStil} />
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "10px 0" }}>
              <button onClick={() => setCefr("")} className="wow-chip" style={{ cursor: "pointer", background: !cefr ? `${AKZENT}22` : undefined }}>Alle</button>
              {CEFR.map((c) => (
                <button key={c} onClick={() => setCefr(cefr === c ? "" : c)} className="wow-chip"
                  style={{ cursor: "pointer", background: cefr === c ? `${AKZENT}22` : undefined }}>{c}</button>
              ))}
            </div>
            {!paket && <div style={{ opacity: 0.6 }}>Lade Wörterbuch …</div>}
            {paket && (
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {treffer.length === 0 && <div style={{ opacity: 0.6, fontSize: 13 }}>Kein Treffer.</div>}
                {treffer.map((e, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "baseline", padding: "6px 8px", borderRadius: 8, background: i % 2 ? "transparent" : "rgba(255,255,255,0.03)" }}>
                    <div style={{ fontWeight: 600, minWidth: 90 }}>{e.w}{e.cefr && <span style={{ fontSize: 10, opacity: 0.5, marginLeft: 6 }}>{e.cefr}</span>}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5 }}>{e.ue.join(", ")} {e.pos && <span style={{ fontSize: 10, opacity: 0.45 }}>· {e.pos}</span>}</div>
                      {e.bsp?.t && <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>„{e.bsp.t}"{e.bsp.ue && ` — ${e.bsp.ue}`}</div>}
                    </div>
                  </div>
                ))}
                {treffer.length >= 200 && <div style={{ opacity: 0.5, fontSize: 12, marginTop: 6 }}>… erste 200 — Suche eingrenzen.</div>}
              </div>
            )}
          </div>
        )}

        {/* Grammatik */}
        {unter === "grammatik" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {gramFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Grammatik für diese Sprache.</div>}
            {gramFuer.map((g) => (
              <div key={g.id} className="wow-card" style={{ padding: 16 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{g.titel} <span style={{ fontSize: 11, opacity: 0.5 }}>{g.cefr}</span></div>
                <div style={{ fontSize: 13.5, opacity: 0.85, whiteSpace: "pre-wrap" }}>{g.md}</div>
                {g.tabellen.map((tab, ti) => (
                  <div key={ti} style={{ overflowX: "auto", marginTop: 10 }}>
                    {tab.title && <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.7, marginBottom: 4 }}>{tab.title}</div>}
                    <table style={{ fontSize: 12.5, borderCollapse: "collapse", width: "100%" }}>
                      <thead><tr>{tab.header.map((h, hi) => <th key={hi} style={thStil}>{h}</th>)}</tr></thead>
                      <tbody>{tab.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci} style={tdStil}>{c}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                ))}
                {g.ausnahmen.length > 0 && (
                  <ul style={{ fontSize: 12, opacity: 0.7, marginTop: 8, paddingLeft: 18 }}>
                    {g.ausnahmen.map((a, ai) => <li key={ai}>{a}</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Texte */}
        {unter === "texte" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {texteFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Lesetexte für diese Sprache.</div>}
            {texteFuer.map((t) => (
              <div key={t.id} className="wow-card" style={{ padding: 16 }}>
                <button onClick={() => setOffenerText(offenerText === t.id ? null : t.id)}
                  style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 700, fontSize: 15, padding: 0, textAlign: "left" }}>
                  {offenerText === t.id ? "▾" : "▸"} {t.titel} <span style={{ fontSize: 11, opacity: 0.5 }}>{t.cefr} · {t.genre}</span>
                </button>
                {offenerText === t.id && (
                  <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                    {t.saetze.map((s, si) => (
                      <div key={si}>
                        <div style={{ fontSize: 14 }}>{s.text}</div>
                        <div style={{ fontSize: 12.5, opacity: 0.6 }}>{s.translation}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {onNavigate && (
          <button onClick={() => onNavigate("lexis")} className="wow-chip" style={{ cursor: "pointer", marginTop: 14 }}>🗣 Zu RED Lexis (Kurmancî-Training)</button>
        )}
      </div>
    </div>
  );
}

const inputStil: React.CSSProperties = {
  fontSize: 14, padding: "9px 12px", borderRadius: 10, width: "100%",
  border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit",
};
const thStil: React.CSSProperties = { textAlign: "left", padding: "4px 8px", borderBottom: "1px solid rgba(255,255,255,0.15)", opacity: 0.7 };
const tdStil: React.CSSProperties = { padding: "4px 8px", borderBottom: "1px solid rgba(255,255,255,0.06)" };
