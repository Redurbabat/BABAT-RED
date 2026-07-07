import { useEffect, useState } from "react";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { useDB } from "../../../../hooks/useDB";
import {
  EL_THEMEN,
  EL_WERKZEUGE,
  EL_VORSCHRIFTEN,
  EL_SIM_COMPS,
} from "../data/elektrikerData";
import {
  elDB,
  themaDone,
  quizFalsch,
  bumpBerechnung,
  bumpSchaltung,
  buildPruefung,
  buildSchwachstellenPruefung,
  fragenPool,
  fuegeThemaKartenHinzu,
  merkeFehler,
  neueThemaKarten,
  schwachThemen,
  neueFormelAufgabe,
  pruefeFormelAntwort,
  pruefungAbschliessen,
  type FormelAufgabe,
  calcOhm,
  calcLeistung,
  calcSpfall,
  calcKabel,
  calcSicherung,
  calcReihe,
  simValidate,
  SIM_EXAMPLE,
  statistik,
  tippDesTages,
  type ElPruefungFrage,
} from "../services/ElektrikerService";

type Mode = "dashboard" | "theorie" | "thema" | "berechnungen" | "formeltrainer" | "simulator" | "werkzeuge" | "vorschriften" | "pruefungen" | "statistiken";

export function ElektrikerView({ showToast }: { showToast: (msg: string) => void }) {
  const [mode, setMode] = useState<Mode>("dashboard");
  const [themaId, setThemaId] = useState<string | null>(null);

  const openThema = (id: string) => {
    setThemaId(id);
    setMode("thema");
  };

  return (
    <div className="wow-view">
      <AuroraBackground accent="#67e8f9" />
      {mode === "dashboard" && <Dashboard onGo={setMode} />}
      {mode === "theorie" && <Theorie onZurueck={() => setMode("dashboard")} onOpen={openThema} />}
      {mode === "thema" && themaId && <ThemaDetail themaId={themaId} showToast={showToast} onZurueck={() => setMode("theorie")} />}
      {mode === "berechnungen" && <Berechnungen onZurueck={() => setMode("dashboard")} />}
      {mode === "formeltrainer" && <Formeltrainer onZurueck={() => setMode("dashboard")} />}
      {mode === "simulator" && <Simulator onZurueck={() => setMode("dashboard")} />}
      {mode === "werkzeuge" && <Werkzeuge onZurueck={() => setMode("dashboard")} />}
      {mode === "vorschriften" && <Vorschriften onZurueck={() => setMode("dashboard")} />}
      {mode === "pruefungen" && <Pruefungen onZurueck={() => setMode("dashboard")} />}
      {mode === "statistiken" && <Statistiken onZurueck={() => setMode("dashboard")} />}
    </div>
  );
}

/* ===== DASHBOARD ===== */
function Dashboard({ onGo }: { onGo: (m: Mode) => void }) {
  const [db] = useDB();
  const d = elDB(db);
  const gelernt = Object.keys(d.fortschritt || {}).length;
  const pct = Math.round((gelernt / EL_THEMEN.length) * 100);

  const cards: { lbl: string; sub: string; view: Mode }[] = [
    { lbl: "📚 Theorie", sub: `${EL_THEMEN.length} Themen`, view: "theorie" },
    { lbl: "🧮 Berechnungen", sub: "6 Rechner", view: "berechnungen" },
    { lbl: "🏋️ Formeltrainer", sub: "Übungsaufgaben", view: "formeltrainer" },
    { lbl: "🔌 Schaltungssim.", sub: "Interaktiv", view: "simulator" },
    { lbl: "🔧 Werkzeuge", sub: `${EL_WERKZEUGE.length} Werkzeuge`, view: "werkzeuge" },
    { lbl: "📋 Vorschriften", sub: "NIN & NIV", view: "vorschriften" },
    { lbl: "📝 Prüfungen", sub: "Quiz & Tests", view: "pruefungen" },
  ];

  return (
    <div>
      <h2>⚡ Elektriker — Lernzentrum</h2>
      <div style={{ marginBottom: 12 }}>
        Lernfortschritt: {pct}% ({gelernt}/{EL_THEMEN.length} Themen) · 🔥 {d.streak || 0} Tage-Streak ·
        ⏱️ {d.lernzeit || 0} Min · 📝 {d.pruefungen.length} Prüfungen · 🧮 {d.berechnungen || 0} Berechnungen
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {cards.map((c) => (
          <button key={c.view} onClick={() => onGo(c.view)}>
            {c.lbl} <span style={{ color: "var(--muted-c)" }}>({c.sub})</span>
          </button>
        ))}
        <button onClick={() => onGo("statistiken")}>📊 Statistiken</button>
      </div>
      <div style={{ padding: 12, background: "rgba(245,158,11,.16)", borderRadius: 8 }}>
        <strong>💡 Tipp des Tages:</strong> {tippDesTages()}
      </div>
    </div>
  );
}

/* ===== THEORIE ===== */
function Theorie({ onZurueck, onOpen }: { onZurueck: () => void; onOpen: (id: string) => void }) {
  const [db] = useDB();
  const d = elDB(db);
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📚 Theorie</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {EL_THEMEN.map((t) => {
          const done = !!d.fortschritt[t.id];
          return (
            <div
              key={t.id}
              onClick={() => onOpen(t.id)}
              style={{ cursor: "pointer", padding: 10, border: `1px solid ${done ? "#22c55e" : "var(--border-c)"}`, borderRadius: 8 }}
            >
              <strong>{t.ico} {t.titel}</strong> {done ? "✅" : "→"}
              <div style={{ fontSize: 12, color: "var(--muted-c)" }}>{t.erkl.slice(0, 70)}…</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ===== THEMA DETAIL ===== */
function ThemaDetail({ themaId, showToast, onZurueck }: { themaId: string; showToast: (m: string) => void; onZurueck: () => void }) {
  const [db, update] = useDB();
  const d = elDB(db);
  const t = EL_THEMEN.find((x) => x.id === themaId);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  if (!t) return null;
  const done = !!d.fortschritt[t.id];

  const antworten = (idx: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(idx);
    if (idx !== t.uebung.richtig) update(quizFalsch(t.id));
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>{t.ico} {t.titel}</h2>
      <p>{t.erkl}</p>

      <h4>📐 Formeln</h4>
      {t.formeln.map((f, i) => (
        <div key={i} style={{ fontFamily: "monospace", fontWeight: 700, color: t.farbe }}>{f}</div>
      ))}

      <h4>💡 Beispiel</h4>
      <p>{t.bsp}</p>

      <h4>📌 Wichtige Fakten</h4>
      <ul>
        {t.fakten.map((f, i) => <li key={i}>{f}</li>)}
      </ul>

      <h4>🧠 Quiz</h4>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>{t.uebung.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {t.uebung.antworten.map((a, i) => {
          const istRichtig = i === t.uebung.richtig;
          const istGewaehlt = i === gewaehlt;
          return (
            <button
              key={i}
              onClick={() => antworten(i)}
              disabled={gewaehlt !== null}
              style={{
                textAlign: "left",
                background: gewaehlt !== null ? (istRichtig ? "rgba(63,185,80,.18)" : istGewaehlt ? "rgba(229,83,75,.18)" : undefined) : undefined,
              }}
            >
              {String.fromCharCode(65 + i)}) {a}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && (
        <div style={{ marginTop: 10, color: gewaehlt === t.uebung.richtig ? "#16a34a" : "#dc2626" }}>
          {gewaehlt === t.uebung.richtig ? "✅ Richtig! " : "❌ Leider falsch. "}{t.uebung.erkl}
        </div>
      )}

      <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          onClick={() => {
            update(themaDone(t.id));
            showToast("✅ Thema gelernt!");
            onZurueck();
          }}
          disabled={done}
        >
          {done ? "✅ Bereits als gelernt markiert" : "✅ Als gelernt markieren"}
        </button>
        <button
          onClick={() => {
            const n = neueThemaKarten(db, t.id).length;
            update(fuegeThemaKartenHinzu(t.id));
            showToast(`🃏 ${n} Karteikarte${n === 1 ? "" : "n"} angelegt — ab jetzt im SM-2-Wiederholen (Lernplan).`);
          }}
          disabled={neueThemaKarten(db, t.id).length === 0}
        >
          {neueThemaKarten(db, t.id).length === 0
            ? "🃏 Karteikarten bereits erstellt"
            : `🃏 ${neueThemaKarten(db, t.id).length} Karteikarten aus diesem Thema erstellen`}
        </button>
      </div>
    </div>
  );
}

/* ===== BERECHNUNGEN ===== */
type CalcMode = "ohm" | "leistung" | "spfall" | "kabel" | "sicherung" | "reihe_par";

function Berechnungen({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [calcMode, setCalcMode] = useState<CalcMode>("ohm");
  const [res, setRes] = useState<string>("");

  const modes: { id: CalcMode; lbl: string }[] = [
    { id: "ohm", lbl: "📐 Ohmsches Gesetz" },
    { id: "leistung", lbl: "💡 Leistung" },
    { id: "spfall", lbl: "📉 Spannungsfall" },
    { id: "kabel", lbl: "🔌 Kabelquerschnitt" },
    { id: "sicherung", lbl: "⚡ Sicherung" },
    { id: "reihe_par", lbl: "⇉ Reihe / Parallel" },
  ];

  const num = (id: string): number => parseFloat((document.getElementById(id) as HTMLInputElement)?.value ?? "");

  const setMode = (m: CalcMode) => {
    setCalcMode(m);
    setRes("");
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🧮 Berechnungen</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
        {modes.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} style={{ fontWeight: calcMode === m.id ? 800 : 400 }}>
            {m.lbl}
          </button>
        ))}
      </div>

      {calcMode === "ohm" && (
        <div>
          <div style={{ fontWeight: 700 }}>U = R × I — zwei Werte eingeben, dritten leer lassen</div>
          <Feld id="el_U" label="Spannung U (V)" />
          <Feld id="el_I" label="Strom I (A)" />
          <Feld id="el_R" label="Widerstand R (Ω)" />
          <button onClick={() => { setRes(calcOhm(num("el_U"), num("el_I"), num("el_R"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "leistung" && (
        <div>
          <div style={{ fontWeight: 700 }}>P = U × I (min. 2 Werte)</div>
          <Feld id="el_pU" label="Spannung U (V)" />
          <Feld id="el_pI" label="Strom I (A)" />
          <Feld id="el_pP" label="Leistung P (W)" />
          <Feld id="el_pR" label="Widerstand R (Ω)" />
          <button onClick={() => { setRes(calcLeistung(num("el_pU"), num("el_pI"), num("el_pP"), num("el_pR"))); update(bumpBerechnung()); }}>Berechnen</button>
        </div>
      )}

      {calcMode === "spfall" && (
        <div>
          <div style={{ fontWeight: 700 }}>ΔU = (2 × L × I × ρ) / A</div>
          <Feld id="el_sfL" label="Länge L (m)" />
          <Feld id="el_sfI" label="Strom I (A)" />
          <Feld id="el_sfA" label="Querschnitt A (mm²)" />
          <Feld id="el_sfUn" label="Nennspannung (V)" def="230" />
          <Feld id="el_sfRho" label="ρ (Cu=0.0172, Al=0.028)" def="0.0172" />
          <button
            onClick={() => {
              const r = calcSpfall(num("el_sfL"), num("el_sfI"), num("el_sfA"), num("el_sfUn") || 230, num("el_sfRho") || 0.0172);
              if (!r) { setRes("Alle Felder ausfüllen!"); return; }
              update(bumpBerechnung());
              setRes(`${r.ok ? "✅" : "❌"} ΔU = ${r.dU.toFixed(2)} V (${r.dUPct.toFixed(2)}%)` +
                (r.ok ? " — zulässig (≤ 3% nach NIN)" : ` — zu gross! Empfehlung: A ≥ ${r.empfehlung} mm²`));
            }}
          >Berechnen</button>
        </div>
      )}

      {calcMode === "kabel" && (
        <div>
          <div style={{ fontWeight: 700 }}>A = (2 × ρ × L × I) / ΔU_max</div>
          <Feld id="el_kI" label="Strom I (A)" />
          <Feld id="el_kL" label="Länge L (m)" />
          <Feld id="el_kUn" label="Nennspannung (V)" def="230" />
          <Feld id="el_kDU" label="Max. Spannungsfall %" def="3" />
          <button
            onClick={() => {
              const r = calcKabel(num("el_kI"), num("el_kL"), num("el_kUn") || 230, num("el_kDU") || 3);
              if (!r) { setRes("Alle Felder ausfüllen!"); return; }
              update(bumpBerechnung());
              setRes(`Berechnet: ${r.berechnet.toFixed(2)} mm² → ✅ Empfehlung: ${r.empfehlung} mm² Kupfer (max. ${r.dUmax.toFixed(1)} V Fall)`);
            }}
          >Mindestquerschnitt berechnen</button>
        </div>
      )}

      {calcMode === "sicherung" && (
        <div>
          <div style={{ fontWeight: 700 }}>LS-Nennstrom aus Leistung</div>
          <Feld id="el_siP" label="Leistung P (W)" />
          <Feld id="el_siU" label="Spannung U (V)" def="230" />
          <Feld id="el_siPF" label="cos φ" def="1" />
          <Feld id="el_siGF" label="Gleichzeitigkeitsfaktor" def="1" />
          <button
            onClick={() => {
              const r = calcSicherung(num("el_siP"), num("el_siU") || 230, num("el_siPF") || 1, num("el_siGF") || 1);
              if (!r) { setRes("Leistung eingeben!"); return; }
              update(bumpBerechnung());
              setRes(`Betriebsstrom: ${r.betriebsstrom.toFixed(2)} A → ⚡ LS-Nennstrom: ${r.ls} A · Querschnitt: ${r.querschnitt} mm² Kupfer`);
            }}
          >LS-Nennstrom berechnen</button>
        </div>
      )}

      {calcMode === "reihe_par" && <ReiheParallel onResult={setRes} onBump={() => update(bumpBerechnung())} />}

      {res && <pre style={{ whiteSpace: "pre-wrap", marginTop: 12, fontWeight: 600 }}>{res}</pre>}
    </div>
  );
}

function Feld({ id, label, def }: { id: string; label: string; def?: string }) {
  return (
    <div style={{ marginBottom: 6 }}>
      <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>{label}</label>
      <input id={id} type="number" defaultValue={def} placeholder="?" />
    </div>
  );
}

function ReiheParallel({ onResult, onBump }: { onResult: (s: string) => void; onBump: () => void }) {
  const [rpMode, setRpMode] = useState<"reihe" | "parallel">("reihe");
  return (
    <div>
      <div style={{ marginBottom: 6 }}>
        <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Widerstände (kommagetrennt, Ω)</label>
        <input id="el_rpR" placeholder="z.B. 10, 20, 30" />
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
        <button onClick={() => setRpMode("reihe")} style={{ fontWeight: rpMode === "reihe" ? 800 : 400 }}>Reihenschaltung</button>
        <button onClick={() => setRpMode("parallel")} style={{ fontWeight: rpMode === "parallel" ? 800 : 400 }}>Parallelschaltung</button>
      </div>
      <div style={{ marginBottom: 6 }}>
        <label style={{ fontSize: 12, color: "var(--muted-c)", marginRight: 6 }}>Betriebsspannung U (V) — optional</label>
        <input id="el_rpU" type="number" placeholder="230" />
      </div>
      <button
        onClick={() => {
          const raw = (document.getElementById("el_rpR") as HTMLInputElement)?.value ?? "";
          const U = parseFloat((document.getElementById("el_rpU") as HTMLInputElement)?.value ?? "");
          const r = calcReihe(raw, U, rpMode);
          if (!r) { onResult("Widerstände eingeben!"); return; }
          onBump();
          onResult(r.details + (r.Iges !== null ? `\nI = ${r.Iges.toFixed(3)} A` : "") + (r.teilWerte ? `\n${r.teilWerte}` : ""));
        }}
      >Berechnen</button>
    </div>
  );
}

/* ===== SIMULATOR ===== */
function Simulator({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [cells, setCells] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof simValidate> | null>(null);

  const place = (i: number) => {
    setCells((prev) => {
      const next = { ...prev };
      if (!selected) {
        if (next[i]) delete next[i];
      } else if (next[i] === selected) {
        delete next[i];
      } else {
        next[i] = selected;
      }
      return next;
    });
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🔌 Schaltungssimulator</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {Object.entries(EL_SIM_COMPS).map(([k, v]) => (
          <button key={k} onClick={() => setSelected((s) => (s === k ? null : k))} style={{ fontWeight: selected === k ? 800 : 400 }}>
            {v.ico} {v.lbl}
          </button>
        ))}
        <button onClick={() => { setCells({}); setResult(null); }}>🗑️ Leeren</button>
      </div>
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>
        Bauteil wählen, dann auf Zelle tippen (gleiche Zelle = entfernen).
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 2, maxWidth: 360, marginBottom: 12 }}>
        {Array.from({ length: 48 }, (_, i) => {
          const comp = cells[i];
          const c = comp ? EL_SIM_COMPS[comp] : null;
          return (
            <div
              key={i}
              onClick={() => place(i)}
              style={{
                aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center",
                border: `1px solid ${c ? c.color : "var(--border-c)"}`, background: c ? c.color + "33" : undefined,
                borderRadius: 4, cursor: "pointer", fontSize: 14,
              }}
            >
              {c ? c.ico : ""}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button onClick={() => { setResult(simValidate(cells)); update(bumpSchaltung()); }}>✅ Schaltung prüfen</button>
        <button onClick={() => { setCells({ ...SIM_EXAMPLE }); setResult(null); }}>📖 Beispiel laden</button>
      </div>
      {result && (
        <div style={{ padding: 12, borderRadius: 8, background: result.leer ? "rgba(229,83,75,.18)" : result.ok ? "rgba(63,185,80,.18)" : "rgba(245,158,11,.16)" }}>
          {result.leer ? (
            "❌ Keine Bauteile platziert."
          ) : (
            <>
              <strong>{result.ok ? "✅ Schaltung sieht gut aus!" : "⚠️ Hinweise zur Schaltung"}</strong>
              {result.tipps.map((t, i) => <div key={i}>▸ {t}</div>)}
              <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 6 }}>{result.count} Bauteile: {result.bauteile}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ===== WERKZEUGE ===== */
function Werkzeuge({ onZurueck }: { onZurueck: () => void }) {
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🔧 Werkzeuge</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {EL_WERKZEUGE.map((w) => (
          <div key={w.id} style={{ border: "1px solid var(--border-c)", borderRadius: 8, padding: 12 }}>
            <strong>{w.ico} {w.name}</strong> <span style={{ fontSize: 12, color: "var(--muted-c)" }}>({w.typ})</span>
            <p>{w.beschr}</p>
            <div><strong>Anwendung:</strong> {w.anwendung}</div>
            <div style={{ marginTop: 6 }}>
              <strong>⚠️ Sicherheitshinweise:</strong>
              <ul>{w.sicherheit.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ===== VORSCHRIFTEN ===== */
function Vorschriften({ onZurueck }: { onZurueck: () => void }) {
  const [suche, setSuche] = useState("");
  const such = suche.toLowerCase();
  const gefiltert = EL_VORSCHRIFTEN.filter((v) => !such || v.titel.toLowerCase().includes(such) || v.inhalt.toLowerCase().includes(such));
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📋 Vorschriften & NIN</h2>
      <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder="🔍 Vorschriften durchsuchen..." style={{ width: "100%", marginBottom: 12 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {gefiltert.length ? gefiltert.map((v) => (
          <div key={v.id} style={{ border: "1px solid var(--border-c)", borderRadius: 8, padding: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--muted-c)" }}>{v.kat}</span>
            <div><strong>{v.titel}</strong></div>
            <div>{v.inhalt}</div>
          </div>
        )) : <div style={{ color: "var(--muted-c)" }}>Keine Vorschriften gefunden.</div>}
      </div>
    </div>
  );
}

/* ===== PRÜFUNGEN ===== */
function Pruefungen({ onZurueck }: { onZurueck: () => void }) {
  const [db] = useDB();
  const d = elDB(db);
  const [aktiv, setAktiv] = useState<{ fragen: ElPruefungFrage[]; typ: string; sekProFrage?: number } | null>(null);

  if (aktiv) {
    return <PruefungAktiv fragen={aktiv.fragen} typ={aktiv.typ} sekProFrage={aktiv.sekProFrage} onFertig={() => setAktiv(null)} onAbbruch={() => setAktiv(null)} />;
  }

  const letzteP = (d.pruefungen || []).slice(-5).reverse();
  const pool = fragenPool().length;
  const start = (count: number, typ: string, sekProFrage?: number) => setAktiv({ fragen: buildPruefung(count), typ, sekProFrage });

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📝 Prüfungen</h2>
      <p style={{ color: "var(--muted-c)", fontSize: 13 }}>Fragenpool: {pool} Fragen aus {EL_THEMEN.length} Themen.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
        <button onClick={() => start(5, "mini")}>⚡ Mini-Quiz — 5 Fragen</button>
        <button onClick={() => start(10, "theorie")}>📚 Theorieprüfung — 10 Fragen</button>
        <button onClick={() => start(10, "blitz", 20)}>⏱️ Blitz-Prüfung — 10 Fragen · 20 s pro Frage</button>
        <button onClick={() => start(20, "gross")}>🏆 Grosse Prüfung — 20 Fragen quer durch alle Themen</button>
        <button
          onClick={() => setAktiv({ fragen: buildSchwachstellenPruefung(d, 10), typ: "schwachstellen" })}
          disabled={!(d.fehler || []).length}
        >
          🎯 Schwachstellen-Training — 10 Fragen aus deinen Fehler-Themen
        </button>
        {(d.fehler || []).length
          ? <p style={{ color: "var(--muted-c)", fontSize: 12, margin: 0 }}>
              Deine Fehler-Themen: {schwachThemen(d).slice(0, 3).map(([t, n]) => `${t} (${n}×)`).join(" · ")}
            </p>
          : <p style={{ color: "var(--muted-c)", fontSize: 12, margin: 0 }}>
              🎯 Schwachstellen-Training schaltet sich frei, sobald erste falsche Antworten protokolliert sind.
            </p>}
      </div>
      {letzteP.length > 0 && (
        <div>
          <h4>📊 Letzte Prüfungen</h4>
          {letzteP.map((p, i) => {
            const pct = Math.round((p.richtig / p.total) * 100);
            return (
              <div key={i}>
                {pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖"} {p.typ} — {p.datum}: {p.richtig}/{p.total} ({pct}%)
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PruefungAktiv({ fragen, typ, sekProFrage, onFertig, onAbbruch }: { fragen: ElPruefungFrage[]; typ: string; sekProFrage?: number; onFertig: () => void; onAbbruch: () => void }) {
  const [, update] = useDB();
  const [current, setCurrent] = useState(0);
  const [richtig, setRichtig] = useState(0);
  // -1 = Zeit abgelaufen (zählt als falsch, keine Antwort markiert)
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [fertig, setFertig] = useState(false);
  const [restSek, setRestSek] = useState(sekProFrage ?? 0);

  const f = fragen[current];

  const antworten = (idx: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(idx);
    const korrekt = idx === f.richtig;
    const neuRichtig = korrekt ? richtig + 1 : richtig;
    if (korrekt) setRichtig(neuRichtig);
    else update(merkeFehler(f.thema, f.frage)); // speist das Schwachstellen-Training
    setTimeout(() => {
      if (current + 1 >= fragen.length) {
        update(pruefungAbschliessen(typ, neuRichtig, fragen.length));
        setFertig(true);
      } else {
        setCurrent((c) => c + 1);
        setGewaehlt(null);
      }
    }, 1200);
  };

  useEffect(() => {
    if (!sekProFrage || fertig || gewaehlt !== null) return;
    setRestSek(sekProFrage);
    const timer = setInterval(() => {
      setRestSek((s) => {
        if (s <= 1) {
          clearInterval(timer);
          antworten(-1);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // Neustart nur pro Frage / nach Antwort — antworten() ist stabil genug dafür.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, gewaehlt, fertig, sekProFrage]);

  if (fertig) {
    const pct = Math.round((richtig / fragen.length) * 100);
    return (
      <div style={{ textAlign: "center", padding: 30 }}>
        <div style={{ fontSize: 48 }}>{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📖"}</div>
        <div style={{ fontSize: 28, fontWeight: 800 }}>{pct}%</div>
        <div>{richtig} von {fragen.length} richtig</div>
        <div style={{ marginTop: 20 }}>
          <button onClick={onFertig}>Fertig</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={onAbbruch}>✕ Abbrechen</button>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ color: "var(--muted-c)" }}>{current + 1} / {fragen.length}</div>
        {sekProFrage ? (
          <div style={{ fontWeight: 700, fontVariantNumeric: "tabular-nums", color: restSek <= 5 ? "#fb7185" : "var(--muted-c)" }}>
            ⏱️ {restSek} s
          </div>
        ) : null}
      </div>
      <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 8 }}>{f.ico} {f.thema}</div>
      <div style={{ fontWeight: 700, margin: "8px 0" }}>{f.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {f.antworten.map((a, i) => {
          const istRichtig = i === f.richtig;
          const istGewaehlt = i === gewaehlt;
          return (
            <button
              key={i}
              onClick={() => antworten(i)}
              disabled={gewaehlt !== null}
              style={{
                textAlign: "left",
                background: gewaehlt !== null ? (istRichtig ? "rgba(63,185,80,.18)" : istGewaehlt ? "rgba(229,83,75,.18)" : undefined) : undefined,
              }}
            >
              {String.fromCharCode(65 + i)}) {a}
            </button>
          );
        })}
      </div>
      {gewaehlt !== null && (
        <div style={{ marginTop: 10, color: gewaehlt === f.richtig ? "#16a34a" : "#dc2626" }}>
          {gewaehlt === f.richtig ? "✅ Richtig! " : gewaehlt === -1 ? "⏱️ Zeit abgelaufen. " : "❌ Falsch. "}{f.erkl}
        </div>
      )}
    </div>
  );
}

/* ===== STATISTIKEN ===== */
function Statistiken({ onZurueck }: { onZurueck: () => void }) {
  const [db] = useDB();
  const d = elDB(db);
  const s = statistik(d);
  const pruefs = d.pruefungen || [];

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📊 Statistiken</h2>
      <ul>
        <li>⏱️ {s.lernzeit} Minuten gelernt</li>
        <li>📚 {s.themenGelernt}/{s.themenGesamt} Themen gelernt</li>
        <li>📝 {s.pruefungen} Prüfungen</li>
        <li>✅ {s.avgPct}% Ø Prüfungsergebnis</li>
        <li>🧮 {s.berechnungen} Berechnungen</li>
        <li>🔥 {s.streak} Tage-Streak</li>
      </ul>

      {s.themenGelernt > 0 && (
        <div>
          <h4>📚 Lernfortschritt</h4>
          {EL_THEMEN.map((t) => (
            <div key={t.id}>{t.ico} {t.titel} {d.fortschritt[t.id] ? "✅" : "○"}</div>
          ))}
        </div>
      )}

      {s.topFehler.length > 0 && (
        <div>
          <h4>❌ Häufigste Fehler</h4>
          {s.topFehler.map(([thema, n]) => <div key={thema}>{thema}: {n}×</div>)}
        </div>
      )}

      {pruefs.length > 0 && (
        <div>
          <h4>📈 Prüfungsverlauf</h4>
          {pruefs.slice(-8).map((p, i) => {
            const pct = Math.round((p.richtig / p.total) * 100);
            return <div key={i}>{p.datum}: {pct}%</div>;
          })}
        </div>
      )}
    </div>
  );
}

/* ===== FORMELTRAINER (R3) ===== */
function Formeltrainer({ onZurueck }: { onZurueck: () => void }) {
  const [, update] = useDB();
  const [aufgabe, setAufgabe] = useState<FormelAufgabe>(() => neueFormelAufgabe());
  const [eingabe, setEingabe] = useState("");
  const [ergebnis, setErgebnis] = useState<"richtig" | "falsch" | null>(null);
  const [runde, setRunde] = useState({ richtig: 0, gesamt: 0 });

  const pruefen = () => {
    if (ergebnis !== null || eingabe.trim() === "") return;
    const ok = pruefeFormelAntwort(aufgabe, parseFloat(eingabe.replace(",", ".")));
    setErgebnis(ok ? "richtig" : "falsch");
    setRunde((r) => ({ richtig: r.richtig + (ok ? 1 : 0), gesamt: r.gesamt + 1 }));
    update(bumpBerechnung());
  };

  const naechste = () => {
    setAufgabe(neueFormelAufgabe());
    setEingabe("");
    setErgebnis(null);
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>🏋️ Formeltrainer</h2>
      <p style={{ color: "var(--muted-c)", fontSize: 13 }}>
        Rechne die Aufgabe und trage dein Ergebnis ein (1 % Toleranz). Runde: {runde.richtig}/{runde.gesamt} richtig.
      </p>
      <div style={{ padding: 14, border: "1px solid var(--border-c)", borderRadius: 10 }}>
        <div style={{ fontSize: 12, color: "var(--muted-c)", marginBottom: 6 }}>{aufgabe.thema}</div>
        <div style={{ fontWeight: 700, marginBottom: 10 }}>{aufgabe.frage}</div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            value={eingabe}
            onChange={(e) => setEingabe(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (ergebnis === null ? pruefen() : naechste())}
            placeholder="Dein Ergebnis…"
            aria-label={`Ergebnis in ${aufgabe.einheit}`}
            disabled={ergebnis !== null}
            style={{ width: 160 }}
          />
          <span style={{ color: "var(--muted-c)" }}>{aufgabe.einheit}</span>
          {ergebnis === null
            ? <button onClick={pruefen}>Prüfen</button>
            : <button onClick={naechste}>Nächste Aufgabe →</button>}
        </div>
        {ergebnis !== null && (
          <div style={{ marginTop: 10, color: ergebnis === "richtig" ? "#16a34a" : "#dc2626" }}>
            {ergebnis === "richtig" ? "✅ Richtig!" : `❌ Nicht ganz — richtig wäre ${Number(aufgabe.loesung.toFixed(3))} ${aufgabe.einheit}.`}
            <div style={{ color: "var(--muted-c)", marginTop: 4 }}>Lösungsweg: {aufgabe.weg}</div>
          </div>
        )}
      </div>
    </div>
  );
}
