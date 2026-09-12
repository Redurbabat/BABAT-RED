import { useEffect, useMemo, useState } from "react";
import type { PaketWort } from "../services/SprachpaketeService";
import { sprich, ttsVerfuegbar } from "../../lexis/services/AudioService";
import { gelerntSet, markiereGelernt, schwerSet, toggleSchwer, heuteGelernt, verbucheGelernt, tagesZiel, lernStreak, lernVerlauf, wortBox, leitnerPromote, leitnerReset, leitnerBoxen, faelligeAnzahl, sortiereLeitner } from "../services/LernwerkzeugService";

/* ============================================================
 * 🃏 Karteikarten-Modus für Sprach-Pakete — umdrehen, weiter, mischen.
 * Rein lokal, keine SR-Persistenz (dafür ist RED Lexis/Recall da).
 * ============================================================ */
export function KartenModus({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const [seed, setSeed] = useState(0);
  const [idx, setIdx] = useState(0);
  const [offen, setOffen] = useState(false);
  const [vorne, setVorne] = useState<"fremd" | "de">("fremd");
  const [gelernt, setGelernt] = useState(() => gelerntSet(code).size);
  const [autoTts, setAutoTts] = useState(false);
  const [nurNeu, setNurNeu] = useState(false);
  const [wiederholen, setWiederholen] = useState(false);
  const [schwer, setSchwer] = useState(() => schwerSet(code).size);
  const [heute, setHeute] = useState(() => heuteGelernt());
  const [sitzung, setSitzung] = useState({ gesehen: 0, gelernt: 0 });
  const ziel = tagesZiel();
  const faellig = faelligeAnzahl(code);

  const gemischt = useMemo(() => {
    void seed; void schwer;
    const learned = nurNeu ? gelerntSet(code) : null;
    const basis = learned ? woerter.filter((w) => !learned.has(w.w)) : woerter;
    if (wiederholen) {
      // Leitner-Reihenfolge: fällige/niedrige Box zuerst (nur bereits gesehene Wörter).
      const boxen = leitnerBoxen(code);
      const gesehen = basis.filter((w) => boxen[w.w]);
      return sortiereLeitner(gesehen.length ? gesehen : basis, boxen).slice(0, 40);
    }
    const schwierig = schwerSet(code);
    // Schwere Wörter zuerst — der Rest gemischt.
    return [...basis].sort(() => Math.random() - 0.5)
      .sort((a, b) => Number(schwierig.has(b.w)) - Number(schwierig.has(a.w)))
      .slice(0, 40);
  }, [woerter, seed, nurNeu, code, schwer, wiederholen]);

  useEffect(() => {
    if (!autoTts || vorne !== "fremd" || gemischt.length === 0 || !ttsVerfuegbar()) return;
    sprich(gemischt[idx % gemischt.length].w, code);
  }, [idx, autoTts, vorne, gemischt, code]);

  // Tastatursteuerung: Leertaste = umdrehen, → = weiter, Enter = „Kann ich".
  // Vor dem Early-Return, damit die Hook-Reihenfolge stabil bleibt (rules-of-hooks).
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (gemischt.length === 0) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const aktuelle = gemischt[idx % gemischt.length];
      if (e.key === " ") { e.preventDefault(); setOffen((o) => !o); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setOffen(false); setIdx((i) => (i + 1) % gemischt.length); }
      else if (e.key === "Enter") { e.preventDefault(); setGelernt(markiereGelernt(code, aktuelle.w)); setOffen(false); setIdx((i) => (i + 1) % gemischt.length); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gemischt, idx, code]);

  if (gemischt.length === 0) {
    return <div className="wow-card" style={{ padding: 16, opacity: 0.7 }}>Keine Wörter für Karten — merke dir welche oder wähle eine andere Sprache.</div>;
  }

  const karte = gemischt[idx % gemischt.length];
  const front = vorne === "fremd" ? karte.w : karte.ue.join(", ");
  const back = vorne === "fremd" ? karte.ue.join(", ") : karte.w;

  function weiter() { setOffen(false); setSitzung((s) => ({ ...s, gesehen: s.gesehen + 1 })); setIdx((i) => (i + 1) % gemischt.length); }

  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <span style={{ fontSize: 12, opacity: 0.6 }}>Karte {(idx % gemischt.length) + 1} / {gemischt.length} · ✓ {gelernt} gelernt{schwer > 0 ? ` · ✗ ${schwer} schwer` : ""}</span>
        <div role="progressbar" aria-valuenow={Math.round(Math.min(100, (gelernt / Math.max(1, woerter.length)) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label="Gelernt" style={{ flex: 1, minWidth: 60, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.08)", overflow: "hidden", maxWidth: 120 }}>
          <div style={{ width: `${Math.min(100, (gelernt / Math.max(1, woerter.length)) * 100)}%`, height: "100%", background: akzent }} />
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setVorne((v) => (v === "fremd" ? "de" : "fremd"))}>↔ {vorne === "fremd" ? "Fremd" : "Deutsch"} vorn</button>
          <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => { setSeed((s) => s + 1); setIdx(0); setOffen(false); }}>🔀 Mischen</button>
          <button className="wow-chip" aria-pressed={nurNeu} style={{ cursor: "pointer", background: nurNeu ? `${akzent}33` : undefined }} onClick={() => { setNurNeu((v) => !v); setIdx(0); setOffen(false); }} title="Nur noch nicht gelernte Wörter">🆕 nur neue</button>
          <button className="wow-chip" aria-pressed={wiederholen} style={{ cursor: "pointer", background: wiederholen ? `${akzent}33` : undefined }} onClick={() => { setWiederholen((v) => !v); setIdx(0); setOffen(false); }} title="Fällige Wörter zuerst (Leitner)">📦 wiederholen{faellig > 0 ? ` (${faellig})` : ""}</button>
          {ttsVerfuegbar() && <button className="wow-chip" aria-pressed={autoTts} style={{ cursor: "pointer", background: autoTts ? `${akzent}33` : undefined }} onClick={() => setAutoTts((v) => !v)} title="Automatisch vorlesen">🔊 auto</button>}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }} data-e2e="tagesziel">
        <span style={{ fontSize: 11, opacity: 0.6, whiteSpace: "nowrap" }}>🎯 Heute {heute}/{ziel}</span>
        {lernStreak(lernVerlauf()) > 0 && <span style={{ fontSize: 11, whiteSpace: "nowrap" }} title="Tage in Folge gelernt">🔥 {lernStreak(lernVerlauf())}</span>}
        {sitzung.gesehen > 0 && <span style={{ fontSize: 11, opacity: 0.55, whiteSpace: "nowrap", marginLeft: "auto" }} title="Diese Sitzung">Sitzung: {sitzung.gesehen} gesehen · {sitzung.gelernt} ✓</span>}
        <div role="progressbar" aria-valuenow={Math.round(Math.min(100, (heute / ziel) * 100))} aria-valuemin={0} aria-valuemax={100} aria-label="Tagesziel" style={{ flex: 1, height: 5, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
          <div style={{ width: `${Math.min(100, (heute / ziel) * 100)}%`, height: "100%", background: heute >= ziel ? "#22c55e" : akzent, transition: "width 200ms" }} />
        </div>
        {heute >= ziel && <span style={{ fontSize: 11, color: "var(--red-ink-gut)" }}>✓ erreicht</span>}
      </div>

      <button onClick={() => setOffen((o) => !o)} data-e2e="karte"
        style={{ width: "100%", minHeight: 150, borderRadius: 14, border: `1px solid ${akzent}44`, background: `${akzent}12`, color: "inherit", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, padding: 16 }}>
        <span style={{ fontSize: 26, fontWeight: 800 }}>{front}</span>
        {(() => { const b = wortBox(code, karte.w); return b > 0 ? <span style={{ fontSize: 10, opacity: 0.55 }} title="Leitner-Box">{"●".repeat(b)}{"○".repeat(5 - b)}</span> : null; })()}
        {karte.cefr && <span style={{ fontSize: 11, opacity: 0.5 }}>{karte.cefr}{karte.pos ? ` · ${karte.pos}` : ""}</span>}
        {offen
          ? <span style={{ fontSize: 18, color: akzent, marginTop: 4 }}>{back}</span>
          : <span style={{ fontSize: 11, opacity: 0.5 }}>tippen zum Umdrehen</span>}
        {offen && karte.bsp?.t && <span style={{ fontSize: 12, opacity: 0.65 }}>„{karte.bsp.t}"</span>}
      </button>

      <div style={{ display: "flex", gap: 8, marginTop: 12, justifyContent: "center" }}>
        {ttsVerfuegbar() && <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => sprich(karte.w, code)}>🔊 Aussprache</button>}
        <button className="wow-chip" style={{ cursor: "pointer", color: "var(--red-ink-schlecht)" }} data-e2e="karte-schwer"
          onClick={() => { toggleSchwer(code, karte.w); leitnerReset(code, karte.w); setSchwer(schwerSet(code).size); weiter(); }} title="Als schwierig markieren (Box 1, kommt zuerst)">✗ Nochmal</button>
        <button className="wow-chip" style={{ cursor: "pointer" }} data-e2e="karte-gelernt"
          onClick={() => { leitnerPromote(code, karte.w); const neu = markiereGelernt(code, karte.w); if (neu > gelernt) { setHeute(verbucheGelernt()); setSitzung((s) => ({ ...s, gelernt: s.gelernt + 1 })); } setGelernt(neu); weiter(); }}>✓ Kann ich</button>
        <button className="wow-btn" style={{ fontSize: 13, padding: "8px 20px" }} data-e2e="karte-weiter" onClick={weiter}>Weiter →</button>
      </div>
    </div>
  );
}
