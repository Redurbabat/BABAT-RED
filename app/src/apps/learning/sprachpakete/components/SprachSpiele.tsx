import { useMemo, useState } from "react";
import type { PaketWort } from "../services/SprachpaketeService";
import { baueQuiz, baueSatzPuzzle, schaetzeNiveau, baueMemoryKarten, pruefeTipp, baueClozeSatz, type NiveauAntwort } from "../services/LernwerkzeugService";
import { sprich, ttsVerfuegbar } from "../../lexis/services/AudioService";

/* ============================================================
 * 🎮 Sprach-Spiele — 🎧 Hör-Quiz (TTS spielt das Wort, Bedeutung raten) und
 * 🧩 Satz-Puzzle (Beispielsatz aus gemischten Wörtern zusammensetzen).
 * Nutzt vorhandene Bausteine (baueQuiz, baueSatzPuzzle, AudioService).
 * ============================================================ */
export function SprachSpiele({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const [modus, setModus] = useState<"hoeren" | "satz" | "niveau" | "memory" | "tippen" | "cloze">("hoeren");
  return (
    <div className="wow-card" style={{ padding: 16 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
        {([["hoeren", "🎧 Hör-Quiz"], ["satz", "🧩 Satz-Puzzle"], ["cloze", "📝 Lücke"], ["memory", "🃏 Memory"], ["tippen", "⌨️ Tippen"], ["niveau", "🎓 Einstufung"]] as const).map(([m, label]) => (
          <button key={m} className="wow-chip" aria-pressed={modus === m} onClick={() => setModus(m)}
            style={{ cursor: "pointer", background: modus === m ? `${akzent}33` : undefined, fontWeight: modus === m ? 700 : 400 }}>{label}</button>
        ))}
      </div>
      {modus === "hoeren" && <HoerQuiz woerter={woerter} code={code} akzent={akzent} />}
      {modus === "satz" && <SatzPuzzle woerter={woerter} code={code} akzent={akzent} />}
      {modus === "niveau" && <NiveauTest woerter={woerter} akzent={akzent} />}
      {modus === "memory" && <MemorySpiel woerter={woerter} akzent={akzent} />}
      {modus === "tippen" && <TippSpiel woerter={woerter} code={code} akzent={akzent} />}
      {modus === "cloze" && <ClozeSpiel woerter={woerter} code={code} akzent={akzent} />}
    </div>
  );
}

function ClozeSpiel({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const mitCloze = useMemo(() => woerter.map((w) => ({ w, cloze: baueClozeSatz(w) })).filter((x) => x.cloze), [woerter]);
  const [runde, setRunde] = useState(0);
  const aktuell = useMemo(() => { void runde; return mitCloze.length ? mitCloze[Math.floor(Math.random() * mitCloze.length)] : null; }, [mitCloze, runde]);
  const [eingabe, setEingabe] = useState("");
  const [geprueft, setGeprueft] = useState<{ korrekt: boolean } | null>(null);
  const [score, setScore] = useState({ richtig: 0, gesamt: 0 });

  if (!aktuell || !aktuell.cloze) return <div style={{ opacity: 0.7, fontSize: 13 }}>Keine Beispielsätze mit passendem Wort für diese Sprache.</div>;
  const c = aktuell.cloze;
  function pruefe() {
    if (geprueft) return;
    const r = pruefeTipp(eingabe, c.loesung);
    setGeprueft(r);
    setScore((s) => ({ richtig: s.richtig + (r.korrekt ? 1 : 0), gesamt: s.gesamt + 1 }));
  }
  function weiter() { setEingabe(""); setGeprueft(null); setRunde((r) => r + 1); }
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 10 }}>
        <span>📝 Ergänze das fehlende Wort</span><span>{score.richtig}/{score.gesamt}</span>
      </div>
      <div style={{ fontSize: 17, marginBottom: 6, lineHeight: 1.5 }}>{c.satz}</div>
      <div style={{ fontSize: 12.5, opacity: 0.6, marginBottom: 12 }}>Bedeutung: {aktuell.w.ue.join(", ")}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input value={eingabe} onChange={(e) => setEingabe(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { if (geprueft) weiter(); else pruefe(); } }}
          disabled={geprueft != null} placeholder="fehlendes Wort …" aria-label="Lücke"
          style={{ flex: 1, minWidth: 160, fontSize: 15, padding: "9px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit" }} />
        {!geprueft
          ? <button className="wow-btn" style={{ fontSize: 14, padding: "9px 18px" }} onClick={pruefe} disabled={!eingabe.trim()} data-e2e="cloze-pruefen">Prüfen</button>
          : <button className="wow-btn" style={{ fontSize: 14, padding: "9px 18px" }} onClick={weiter}>Weiter →</button>}
      </div>
      {geprueft && (
        <div style={{ marginTop: 12, fontSize: 14, fontWeight: 700, color: geprueft.korrekt ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
          {geprueft.korrekt ? "✓ Richtig!" : `✗ Richtig wäre: ${c.loesung}`}
          {ttsVerfuegbar() && <button className="wow-chip" style={{ cursor: "pointer", marginLeft: 8, color: akzent }} onClick={() => sprich(aktuell!.w.bsp!.t, code)}>🔊 Satz</button>}
        </div>
      )}
    </div>
  );
}

function MemorySpiel({ woerter, akzent }: { woerter: PaketWort[]; akzent: string }) {
  const [runde, setRunde] = useState(0);
  const karten = useMemo(() => { void runde; return baueMemoryKarten(woerter, 6); }, [woerter, runde]);
  const [offen, setOffen] = useState<number[]>([]);
  const [gefunden, setGefunden] = useState<Set<number>>(new Set());
  const [zuege, setZuege] = useState(0);

  if (karten.length < 4) return <div style={{ opacity: 0.7, fontSize: 13 }}>Zu wenige Wörter für Memory.</div>;
  const fertig = gefunden.size === karten.length / 2;

  function tippe(i: number) {
    if (offen.includes(i) || gefunden.has(karten[i].pairId) || offen.length === 2) return;
    const neu = [...offen, i];
    setOffen(neu);
    if (neu.length === 2) {
      setZuege((z) => z + 1);
      const [a, b] = neu;
      if (karten[a].pairId === karten[b].pairId) {
        setGefunden((g) => new Set(g).add(karten[a].pairId));
        setOffen([]);
      } else {
        window.setTimeout(() => setOffen([]), 850);
      }
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 10 }}>
        <span>🃏 Finde die Paare (Wort ↔ Bedeutung)</span><span>{gefunden.size}/{karten.length / 2} · {zuege} Züge</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(90px, 1fr))", gap: 8 }} data-e2e="memory-grid">
        {karten.map((k, i) => {
          const sichtbar = offen.includes(i) || gefunden.has(k.pairId);
          return (
            <button key={i} onClick={() => tippe(i)} disabled={gefunden.has(k.pairId)}
              style={{ minHeight: 54, borderRadius: 10, cursor: "pointer", fontSize: 12.5, fontWeight: 600, padding: 6,
                background: gefunden.has(k.pairId) ? "#22c55e22" : sichtbar ? `${akzent}22` : "rgba(255,255,255,0.05)",
                border: sichtbar ? `1px solid ${akzent}66` : "1px solid rgba(255,255,255,0.1)", color: "inherit" }}>
              {sichtbar ? k.text : "?"}
            </button>
          );
        })}
      </div>
      {fertig && (
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--red-ink-gut)" }}>🎉 Alle Paare in {zuege} Zügen!</div>
          <button className="wow-btn" style={{ fontSize: 14, padding: "9px 20px", marginTop: 10 }} onClick={() => { setGefunden(new Set()); setOffen([]); setZuege(0); setRunde((r) => r + 1); }}>↻ Nochmal</button>
        </div>
      )}
    </div>
  );
}

function TippSpiel({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const brauchbar = useMemo(() => woerter.filter((w) => w.w && w.ue[0]), [woerter]);
  const [runde, setRunde] = useState(0);
  const wort = useMemo(() => { void runde; return brauchbar.length ? brauchbar[Math.floor(Math.random() * brauchbar.length)] : null; }, [brauchbar, runde]);
  const [eingabe, setEingabe] = useState("");
  const [geprueft, setGeprueft] = useState<{ korrekt: boolean } | null>(null);
  const [score, setScore] = useState({ richtig: 0, gesamt: 0 });

  if (!wort) return <div style={{ opacity: 0.7, fontSize: 13 }}>Zu wenige Wörter zum Tippen.</div>;

  function pruefe() {
    if (geprueft) return;
    const r = pruefeTipp(eingabe, wort!.w);
    setGeprueft(r);
    setScore((s) => ({ richtig: s.richtig + (r.korrekt ? 1 : 0), gesamt: s.gesamt + 1 }));
  }
  function weiter() { setEingabe(""); setGeprueft(null); setRunde((r) => r + 1); }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 10 }}>
        <span>⌨️ Tippe das Fremdwort für die Bedeutung</span><span>{score.richtig}/{score.gesamt}</span>
      </div>
      <div style={{ textAlign: "center", fontSize: 24, fontWeight: 800, marginBottom: 12 }}>{wort.ue.join(", ")}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input value={eingabe} onChange={(e) => setEingabe(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { if (geprueft) weiter(); else pruefe(); } }}
          disabled={geprueft != null} placeholder="Wort eingeben …" aria-label="Antwort"
          style={{ flex: 1, minWidth: 160, fontSize: 15, padding: "9px 12px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit" }} />
        {!geprueft
          ? <button className="wow-btn" style={{ fontSize: 14, padding: "9px 18px" }} onClick={pruefe} disabled={!eingabe.trim()} data-e2e="tipp-pruefen">Prüfen</button>
          : <button className="wow-btn" style={{ fontSize: 14, padding: "9px 18px" }} onClick={weiter}>Weiter →</button>}
      </div>
      {geprueft && (
        <div style={{ marginTop: 12, fontSize: 14, fontWeight: 700, color: geprueft.korrekt ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)" }}>
          {geprueft.korrekt ? "✓ Richtig!" : `✗ Richtig wäre: ${wort.w}`}
          {ttsVerfuegbar() && <button className="wow-chip" style={{ cursor: "pointer", marginLeft: 8, color: akzent }} onClick={() => sprich(wort.w, code)} aria-label="Vorlesen" title="Vorlesen">🔊</button>}
        </div>
      )}
    </div>
  );
}

function NiveauTest({ woerter, akzent }: { woerter: PaketWort[]; akzent: string }) {
  const fragen = useMemo(() => baueQuiz(woerter.filter((w) => w.cefr), 12, "fremdZuDe"), [woerter]);
  const cefrs = useMemo(() => {
    const byWort = new Map(woerter.map((w) => [w.w, w.cefr]));
    return fragen.map((f) => byWort.get(f.prompt) ?? "");
  }, [fragen, woerter]);
  const [i, setI] = useState(0);
  const [antworten, setAntworten] = useState<NiveauAntwort[]>([]);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);

  if (fragen.length < 4) return <div style={{ opacity: 0.7, fontSize: 13 }}>Zu wenige eingestufte Wörter für einen Test.</div>;
  if (i >= fragen.length) {
    const niveau = schaetzeNiveau(antworten);
    const richtig = antworten.filter((a) => a.richtig).length;
    return (
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 13, opacity: 0.7 }}>Dein geschätztes Niveau</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: akzent, margin: "6px 0" }} data-e2e="niveau-ergebnis">{niveau}</div>
        <div style={{ fontSize: 13, opacity: 0.7 }}>{richtig}/{antworten.length} richtig · keine offizielle Zertifizierung</div>
        <button className="wow-btn" style={{ fontSize: 14, padding: "9px 20px", marginTop: 14 }} onClick={() => { setI(0); setAntworten([]); setGewaehlt(null); }}>↻ Nochmal</button>
      </div>
    );
  }
  const f = fragen[i];
  function antwort(oi: number) {
    if (gewaehlt != null) return;
    setGewaehlt(oi);
    setAntworten((a) => [...a, { cefr: cefrs[i], richtig: oi === f.richtig }]);
  }
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 4 }}>
        <span>Frage {i + 1} / {fragen.length}</span><span>{cefrs[i]}</span>
      </div>
      <div role="progressbar" aria-valuenow={Math.round((i / fragen.length) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Quiz-Fortschritt" style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.08)", overflow: "hidden", marginBottom: 10 }}>
        <div style={{ width: `${(i / fragen.length) * 100}%`, height: "100%", background: akzent }} />
      </div>
      <div style={{ textAlign: "center", fontSize: 26, fontWeight: 800, marginBottom: 12 }}>{f.prompt}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {f.optionen.map((opt, oi) => {
          const zeigen = gewaehlt != null;
          const bg = zeigen ? (oi === f.richtig ? "#22c55e33" : oi === gewaehlt ? "#ef444433" : undefined) : undefined;
          return (
            <button key={oi} onClick={() => antwort(oi)} disabled={zeigen} className="wow-card"
              style={{ padding: "10px 14px", textAlign: "left", cursor: zeigen ? "default" : "pointer", background: bg, border: "1px solid rgba(255,255,255,0.1)" }}>{opt}</button>
          );
        })}
      </div>
      {gewaehlt != null && (
        <button className="wow-btn" style={{ fontSize: 13, padding: "8px 18px", marginTop: 12 }} onClick={() => { setGewaehlt(null); setI((x) => x + 1); }}>
          {i + 1 < fragen.length ? "Weiter →" : "Auswertung"}
        </button>
      )}
    </div>
  );
}

function HoerQuiz({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const [runde, setRunde] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [score, setScore] = useState({ richtig: 0, gesamt: 0 });
  const [best, setBest] = useState(() => { try { return Number(localStorage.getItem(`redOs.hoerBest.${code}`)) || 0; } catch { return 0; } });
  const fragen = useMemo(() => { void runde; return baueQuiz(woerter, 10, "fremdZuDe"); }, [woerter, runde]);
  const f = fragen[0];

  if (!ttsVerfuegbar()) return <div style={{ opacity: 0.7, fontSize: 13 }}>Keine Sprachausgabe verfügbar — Hör-Quiz nicht möglich.</div>;
  if (!f) return <div style={{ opacity: 0.7, fontSize: 13 }}>Zu wenige Wörter für ein Hör-Quiz.</div>;

  function antwort(i: number) {
    if (gewaehlt != null) return;
    setGewaehlt(i);
    setScore((s) => {
      const richtig = s.richtig + (i === f!.richtig ? 1 : 0);
      if (richtig > best) { setBest(richtig); try { localStorage.setItem(`redOs.hoerBest.${code}`, String(richtig)); } catch { /* egal */ } }
      return { richtig, gesamt: s.gesamt + 1 };
    });
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 10 }}>
        <span>🎧 Höre das Wort und wähle die Bedeutung</span><span>{score.richtig}/{score.gesamt}{best > 0 ? ` · 🏅 ${best}` : ""}</span>
      </div>
      <div style={{ textAlign: "center", marginBottom: 14 }}>
        <button className="wow-btn" style={{ fontSize: 20, padding: "12px 24px" }} data-e2e="hoer-play" onClick={() => sprich(f.sprich || f.prompt, code)}>🔊 Abspielen</button>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {f.optionen.map((opt, oi) => {
          const richtig = oi === f.richtig;
          const zeigen = gewaehlt != null;
          const bg = zeigen ? (richtig ? "#22c55e33" : oi === gewaehlt ? "#ef444433" : undefined) : undefined;
          return (
            <button key={oi} onClick={() => antwort(oi)} disabled={zeigen} className="wow-card" data-e2e={`hoer-opt-${oi}`}
              style={{ padding: "10px 14px", textAlign: "left", cursor: zeigen ? "default" : "pointer", background: bg, border: "1px solid rgba(255,255,255,0.1)" }}>
              {opt} {zeigen && richtig && "✓"}
            </button>
          );
        })}
      </div>
      {gewaehlt != null && (
        <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 13, opacity: 0.7 }}>Wort: <b style={{ color: akzent }}>{f.prompt}</b></span>
          <button className="wow-btn" style={{ fontSize: 13, padding: "8px 18px", marginLeft: "auto" }} data-e2e="hoer-weiter"
            onClick={() => { setGewaehlt(null); setRunde((r) => r + 1); }}>Nächstes →</button>
        </div>
      )}
    </div>
  );
}

function SatzPuzzle({ woerter, code, akzent }: { woerter: PaketWort[]; code: string; akzent: string }) {
  const mitSatz = useMemo(() => woerter.filter((w) => w.bsp?.t && w.bsp.t.trim().split(/\s+/).length >= 3 && w.bsp.t.trim().split(/\s+/).length <= 9), [woerter]);
  const [runde, setRunde] = useState(0);
  const eintrag = useMemo(() => { void runde; return mitSatz.length ? mitSatz[Math.floor(Math.random() * mitSatz.length)] : null; }, [mitSatz, runde]);
  const puzzle = useMemo(() => eintrag ? baueSatzPuzzle(eintrag.bsp!.t) : null, [eintrag]);
  const [gebaut, setGebaut] = useState<number[]>([]);
  const [geloest, setGeloest] = useState(0);

  if (!eintrag || !puzzle) return <div style={{ opacity: 0.7, fontSize: 13 }}>Keine Beispielsätze für diese Sprache.</div>;

  const fertig = gebaut.length === puzzle.gemischt.length;
  const gebauterSatz = gebaut.map((i) => puzzle.gemischt[i]).join(" ");
  const korrekt = fertig && gebauterSatz === puzzle.woerter.join(" ");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, opacity: 0.6, marginBottom: 8 }}>
        <span>🧩 Bringe die Wörter in die richtige Reihenfolge:</span>{geloest > 0 && <span>✓ {geloest} gelöst</span>}
      </div>
      <div style={{ fontSize: 12.5, opacity: 0.7, marginBottom: 8 }}>Übersetzung: {eintrag.bsp!.ue || "—"}</div>
      <div style={{ minHeight: 40, display: "flex", gap: 6, flexWrap: "wrap", padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.04)", marginBottom: 10 }} data-e2e="puzzle-bau">
        {gebaut.length === 0
          ? <span style={{ opacity: 0.4, fontSize: 13 }}>Tippe die Wörter unten an …</span>
          : gebaut.map((gi, pos) => (
            <button key={pos} className="wow-chip" onClick={() => setGebaut((g) => g.filter((_, p) => p !== pos))}
              style={{ cursor: "pointer", background: `${akzent}22` }}>{puzzle.gemischt[gi]}</button>
          ))}
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {puzzle.gemischt.map((w, i) => (
          <button key={i} className="wow-chip" disabled={gebaut.includes(i)} onClick={() => setGebaut((g) => [...g, i])}
            style={{ cursor: gebaut.includes(i) ? "default" : "pointer", opacity: gebaut.includes(i) ? 0.3 : 1 }}>{w}</button>
        ))}
      </div>
      {fertig && (
        <div style={{ fontSize: 14, fontWeight: 700, color: korrekt ? "var(--red-ink-gut)" : "var(--red-ink-schlecht)", marginBottom: 10 }}>
          {korrekt ? "✓ Richtig!" : "✗ Noch nicht — vergleiche mit dem Original."}
          {!korrekt && <div style={{ fontSize: 12.5, fontWeight: 400, opacity: 0.8, marginTop: 4 }}>Original: {puzzle.woerter.join(" ")}</div>}
        </div>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        {ttsVerfuegbar() && <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => sprich(eintrag.bsp!.t, code)}>🔊 Original hören</button>}
        <button className="wow-chip" style={{ cursor: "pointer" }} onClick={() => setGebaut([])}>↺ Zurücksetzen</button>
        <button className="wow-btn" style={{ fontSize: 13, padding: "7px 16px", marginLeft: "auto" }} onClick={() => { if (korrekt) setGeloest((g) => g + 1); setGebaut([]); setRunde((r) => r + 1); }}>Nächster Satz →</button>
      </div>
    </div>
  );
}
