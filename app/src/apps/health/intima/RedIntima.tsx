import { useEffect, useMemo, useState } from "react";
import { PANIK_EVENT } from "../../../settings/panik";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import {
  THEMEN, ALLE_ARTIKEL, QUIZ, GLOSSAR, FAQ, REFLEXIONSFRAGEN, WELTVERGLEICH, PHASE_LABEL,
  type IntimaArtikel, type IntimaThema,
} from "./data/inhalte";
import {
  leseIntima, intimaStatus, bestaetigeVolljaehrig, markiereGelesen,
  speichereQuiz, addReflexion, loescheReflexion,
} from "./services/IntimaService";

/* ============================================================
 * ❤️ RED Intima — privater 18+-Bildungsbereich (Aufklärung, Beziehungen,
 * Gesundheit). Sachlich, deutsch, nicht explizit. Reflexionen bleiben lokal
 * (redOs → KI-tabu). Alters-Gate wie der Tresor-Guard.
 * ============================================================ */

const AKZENT = "#d9a89e";
const GATE_KEY = "redOs.intima.unlocked"; // pro Session

/* 🕘 #291: Zugriffs-Log NUR lokal (localStorage, nie DB/Export) — wann dieser
 * Bereich auf DIESEM Gerät geöffnet wurde. Cap 20. */
const LOG_KEY = "redOs.intima.zugriffe";
function verbucheZugriff() {
  try {
    const arr: string[] = JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    arr.unshift(new Date().toISOString());
    localStorage.setItem(LOG_KEY, JSON.stringify(arr.slice(0, 20)));
  } catch { /* Log ist Komfort */ }
}
function leseZugriffe(): string[] {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); } catch { return []; }
}

type Ansicht = "themen" | "quiz" | "kompass" | "glossar" | "faq";

export function RedIntima({ showToast, onNavigate }: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const bereits = leseIntima(db).bestaetigt || sessionStorage.getItem(GATE_KEY) === "1";
  const [entsperrt, setEntsperrt] = useState(bereits);
  // 🚨 #441: Panik-Taste sperrt die geöffnete Ansicht sofort wieder.
  useEffect(() => {
    const f = () => setEntsperrt(false);
    window.addEventListener(PANIK_EVENT, f);
    return () => window.removeEventListener(PANIK_EVENT, f);
  }, []);

  if (!entsperrt) {
    return <AltersGate onOk={() => { sessionStorage.setItem(GATE_KEY, "1"); update(bestaetigeVolljaehrig()); setEntsperrt(true); }} />;
  }
  return <IntimaInhalt db={db} update={update} showToast={showToast} onNavigate={onNavigate} />;
}

function AltersGate({ onOk }: { onOk: () => void }) {
  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-schmal)", margin: "0 auto", padding: "40px 8px" }}>
        <div className="wow-card" style={{ padding: 26, textAlign: "center" }}>
          <div style={{ fontSize: 44 }}>❤️</div>
          <h1 style={{ margin: "8px 0 0" }}>RED Intima</h1>
          <p style={{ opacity: 0.8, fontSize: 14, marginTop: 6 }}>
            Verstehen. Lernen. Gesundheit. Beziehungen.
          </p>
          <div style={{ textAlign: "left", fontSize: 13, opacity: 0.8, margin: "16px 0", lineHeight: 1.6 }}>
            Dieser Bereich richtet sich an <strong>Erwachsene (18+)</strong> und bietet
            sachliche Aufklärung zu Beziehungen, Sexualaufklärung und Gesundheit —
            keine expliziten Inhalte. Alle Inhalte dienen der Bildung und ersetzen
            <strong> keine ärztliche Beratung</strong>. Deine Notizen bleiben privat auf
            diesem Gerät.
          </div>
          <button onClick={onOk} style={{ fontWeight: 700, padding: "11px 22px", borderColor: AKZENT, color: AKZENT }}>
            Ich bin volljährig (18+) — bestätigen
          </button>
        </div>
      </div>
    </div>
  );
}

function IntimaInhalt({ db, update, showToast, onNavigate }: {
  db: ReturnType<typeof useDB>[0];
  update: ReturnType<typeof useDB>[1];
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [ansicht, setAnsicht] = useState<Ansicht>("themen");
  const [artikel, setArtikel] = useState<IntimaArtikel | null>(null);
  const [zeigeLog, setZeigeLog] = useState(false);
  useEffect(() => { verbucheZugriff(); }, []); // #291: Öffnen lokal protokollieren
  const status = useMemo(() => intimaStatus(db, ALLE_ARTIKEL.length), [db]);
  const gelesenIds = leseIntima(db).gelesen ?? [];

  const NAV: { id: Ansicht; label: string }[] = [
    { id: "themen", label: "📚 Themen" },
    { id: "quiz", label: "🎯 Quiz" },
    { id: "kompass", label: "🧭 Beziehungskompass" },
    { id: "glossar", label: "📖 Glossar" },
    { id: "faq", label: "❔ FAQ & Berater" },
  ];

  return (
    <div style={{ position: "relative", minHeight: "60vh" }}>
      <AuroraBackground accent={AKZENT} />
      <div style={{ position: "relative", maxWidth: "var(--red-b-standard)", margin: "0 auto", padding: "4px 2px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
          <GlowRing value={status.gesamt ? Math.round((status.gelesen / status.gesamt) * 100) : 0} size={54} color={AKZENT} />
          <div>
            <h1 style={{ margin: 0, fontSize: 24 }}>❤️ RED Intima</h1>
            <div style={{ fontSize: 12.5, opacity: 0.65 }}>
              Level {status.level} · {status.xp} XP · {status.gelesen}/{status.gesamt} gelesen
              {status.quizSchnitt > 0 ? ` · Quiz Ø ${status.quizSchnitt}%` : ""}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 11, opacity: 0.55, marginBottom: 12, display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span>⚕️ Bildungsinhalte — keine medizinische Beratung. Im Zweifel ärztlichen Rat einholen.</span>
          {/* 🕘 #291: Zugriffs-Log — nur dieses Gerät, nie in DB/Export */}
          <button onClick={() => setZeigeLog((z) => !z)} aria-expanded={zeigeLog}
            style={{ fontSize: 11, padding: "2px 8px" }} title="Wann dieser Bereich auf DIESEM Gerät geöffnet wurde (nur lokal)">
            🕘 Zugriffe
          </button>
        </div>
        {zeigeLog && (
          <div style={{ fontSize: 11.5, opacity: 0.75, marginBottom: 12, padding: "8px 10px", borderRadius: 8, background: "rgba(148,163,184,0.08)" }} data-e2e="intima-log">
            <strong>Zuletzt geöffnet (nur dieses Gerät, max. 20):</strong>
            <div style={{ marginTop: 4, display: "flex", flexWrap: "wrap", gap: 6 }}>
              {leseZugriffe().slice(0, 10).map((z, i) => (
                <span key={i} className="wow-chip" style={{ fontSize: 10.5 }}>{z.replace("T", " ").slice(0, 16)}</span>
              ))}
            </div>
          </div>
        )}

        {/* Interne Navigation */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }}>
          {NAV.map((n) => (
            <button key={n.id} onClick={() => { setAnsicht(n.id); setArtikel(null); }}
              className="wow-chip" aria-pressed={ansicht === n.id}
              style={{ fontSize: 12.5, opacity: ansicht === n.id ? 1 : 0.6 }}>
              {n.label}
            </button>
          ))}
        </div>

        {ansicht === "themen" && (
          artikel
            ? <ArtikelDetail artikel={artikel} gelesen={gelesenIds.includes(artikel.id)}
                onGelesen={() => { update(markiereGelesen(artikel.id)); showToast("Als gelesen markiert (+5 XP)"); }}
                onZurueck={() => setArtikel(null)} />
            : <ThemenListe gelesenIds={gelesenIds} onWaehle={setArtikel} />
        )}
        {ansicht === "quiz" && <QuizBereich onFertig={(themaId, pct) => { update(speichereQuiz(themaId, pct)); showToast(`Quiz: ${pct}% richtig`); }} />}
        {ansicht === "kompass" && <Kompass db={db} update={update} showToast={showToast} />}
        {ansicht === "glossar" && <Glossar />}
        {ansicht === "faq" && <FaqBerater onNavigate={onNavigate} />}
      </div>
    </div>
  );
}

function ThemenListe({ gelesenIds, onWaehle }: { gelesenIds: string[]; onWaehle: (a: IntimaArtikel) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {THEMEN.map((t: IntimaThema) => (
        <div key={t.id} className="wow-card" style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 22 }}>{t.icon}</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{t.titel}</div>
              <div style={{ fontSize: 12, opacity: 0.65 }}>{t.unterzeile}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
            {t.artikel.map((a) => (
              <button key={a.id} onClick={() => onWaehle(a)}
                style={{ fontSize: 13, textAlign: "left", borderColor: gelesenIds.includes(a.id) ? "#3fb950" : undefined }}>
                {gelesenIds.includes(a.id) ? "✓ " : ""}{a.titel}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ArtikelDetail({ artikel, gelesen, onGelesen, onZurueck }: {
  artikel: IntimaArtikel; gelesen: boolean; onGelesen: () => void; onZurueck: () => void;
}) {
  return (
    <div className="wow-card" style={{ padding: 20 }}>
      <button onClick={onZurueck} style={{ fontSize: 12.5, marginBottom: 10 }}>← Themen</button>
      <h2 style={{ margin: "0 0 4px" }}>{artikel.titel}</h2>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
        {artikel.phasen.map((p) => (
          <span key={p} className="wow-chip" style={{ fontSize: 11 }}>{PHASE_LABEL[p]}</span>
        ))}
      </div>
      {artikel.absaetze.map((abs, i) => (
        <p key={i} style={{ fontSize: 14.5, lineHeight: 1.65, margin: "0 0 12px" }}>{abs}</p>
      ))}
      {artikel.tipp && (
        <div style={{ background: "var(--panel-2, rgba(255,255,255,.04))", borderRadius: 12, padding: 12, fontSize: 13.5 }}>
          💡 {artikel.tipp}
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <button onClick={onGelesen} disabled={gelesen} style={{ fontWeight: 600, opacity: gelesen ? 0.5 : 1, borderColor: gelesen ? undefined : "#3fb950", color: gelesen ? undefined : "#3fb950" }}>
          {gelesen ? "✓ gelesen" : "Als gelesen markieren (+5 XP)"}
        </button>
      </div>
    </div>
  );
}

function QuizBereich({ onFertig }: { onFertig: (themaId: string, pct: number) => void }) {
  const [themaId, setThemaId] = useState<string | null>(null);
  const [idx, setIdx] = useState(0);
  const [richtig, setRichtig] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [fertig, setFertig] = useState(false);

  if (!themaId) {
    return (
      <div className="wow-card" style={{ padding: 18 }}>
        <div style={{ fontSize: 14, marginBottom: 10 }}>Wissenscheck — wähle ein Thema:</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {THEMEN.map((t) => (
            <button key={t.id} onClick={() => { setThemaId(t.id); setIdx(0); setRichtig(0); setGewaehlt(null); setFertig(false); }}>
              {t.icon} {t.titel}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const fragen = QUIZ[themaId] ?? [];
  if (fertig) {
    const pct = Math.round((richtig / Math.max(1, fragen.length)) * 100);
    return (
      <div className="wow-card" style={{ padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: 38 }}>{pct >= 67 ? "🎉" : "📘"}</div>
        <h2 style={{ marginTop: 6 }}>{richtig}/{fragen.length} richtig ({pct}%)</h2>
        <button onClick={() => setThemaId(null)} style={{ marginTop: 8 }}>Weiteres Thema</button>
      </div>
    );
  }

  const frage = fragen[idx];
  const beantworten = (i: number) => {
    setGewaehlt(i);
    const neuRichtig = richtig + (i === frage.richtig ? 1 : 0);
    setTimeout(() => {
      if (idx + 1 >= fragen.length) { setRichtig(neuRichtig); setFertig(true); onFertig(themaId, Math.round((neuRichtig / fragen.length) * 100)); }
      else { setRichtig(neuRichtig); setIdx(idx + 1); setGewaehlt(null); }
    }, 650);
  };

  return (
    <div className="wow-card" style={{ padding: 20 }}>
      <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 8 }}>Frage {idx + 1}/{fragen.length}</div>
      <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 14 }}>{frage.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {frage.optionen.map((o, i) => {
          const richtigJetzt = gewaehlt !== null && i === frage.richtig;
          const falschJetzt = gewaehlt === i && i !== frage.richtig;
          return (
            <button key={i} onClick={() => gewaehlt === null && beantworten(i)} disabled={gewaehlt !== null}
              style={{ textAlign: "left", borderColor: richtigJetzt ? "#3fb950" : falschJetzt ? "#e5534b" : undefined, color: richtigJetzt ? "#3fb950" : falschJetzt ? "#e5534b" : undefined }}>
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Kompass({ db, update, showToast }: {
  db: ReturnType<typeof useDB>[0]; update: ReturnType<typeof useDB>[1]; showToast: (m: string) => void;
}) {
  const [frageIdx, setFrageIdx] = useState(0);
  const [text, setText] = useState("");
  const reflexionen = leseIntima(db).reflexionen ?? [];
  const frage = REFLEXIONSFRAGEN[frageIdx];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="wow-card" style={{ padding: 18 }}>
        <div style={{ fontSize: 12, opacity: 0.6, marginBottom: 6 }}>🧭 Reflexionsfrage <span className="wow-chip" style={{ fontSize: 10, marginLeft: 6 }}>privat</span></div>
        <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 10 }}>{frage}</div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Deine Gedanken"
          placeholder="Deine Gedanken (bleiben nur auf diesem Gerät) …"
          style={{ width: "100%", resize: "vertical" }} />
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          <button onClick={() => { if (text.trim()) { update(addReflexion(frage, text.trim())); setText(""); showToast("Reflexion gespeichert (privat)"); } }}
            style={{ fontWeight: 600 }}>Speichern</button>
          <button onClick={() => setFrageIdx((frageIdx + 1) % REFLEXIONSFRAGEN.length)}>Nächste Frage →</button>
        </div>
      </div>

      {reflexionen.length > 0 && (
        <div className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>Deine Reflexionen ({reflexionen.length}) — privat</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {reflexionen.map((r) => (
              <div key={r.id} style={{ background: "var(--panel-2, rgba(255,255,255,.04))", borderRadius: 10, padding: 10 }}>
                <div style={{ fontSize: 11, opacity: 0.55 }}>{r.datum} · {r.frage}</div>
                <div style={{ fontSize: 13.5, marginTop: 3 }}>{r.text}</div>
                <button onClick={() => update(loescheReflexion(r.id))} style={{ fontSize: 11, marginTop: 6 }}>Löschen</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Glossar() {
  const [q, setQ] = useState("");
  const treffer = GLOSSAR.filter((g) => g.begriff.toLowerCase().includes(q.toLowerCase()) || g.erklaerung.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="wow-card" style={{ padding: 18 }}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Begriff suchen …"
        aria-label="Glossar durchsuchen" style={{ width: "100%", marginBottom: 12 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {treffer.map((g) => (
          <div key={g.begriff} style={{ borderBottom: "1px solid var(--border-c)", paddingBottom: 8 }}>
            <strong>{g.begriff}</strong>
            <div style={{ fontSize: 13.5, opacity: 0.8 }}>{g.erklaerung}</div>
          </div>
        ))}
        {treffer.length === 0 && <div role="status" style={{ opacity: 0.6, fontSize: 13 }}>Kein Treffer.</div>}
      </div>
    </div>
  );
}

function FaqBerater({ onNavigate }: { onNavigate: (t: TabId) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div className="wow-card" style={{ padding: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>🤖 KI-Berater</div>
        <div style={{ fontSize: 13.5, opacity: 0.8, lineHeight: 1.6 }}>
          Für Fragen zu Begriffen und Aufklärung kannst du die RED-KI nutzen. Sie erklärt
          sachlich, empfiehlt bei Unsicherheit ärztlichen Rat und liest <strong>keine</strong> deiner
          privaten Reflexionen.
        </div>
        <button onClick={() => onNavigate("redai")} style={{ marginTop: 10, fontWeight: 600 }}>Zur RED-KI →</button>
      </div>
      <div className="wow-card" style={{ padding: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>🌍 Weltkarte-Vergleich</div>
        {WELTVERGLEICH.map((w) => (
          <div key={w.thema} style={{ fontSize: 13, marginBottom: 6 }}>
            <strong>{w.thema}:</strong> <span style={{ opacity: 0.8 }}>{w.hinweis}</span>
          </div>
        ))}
      </div>
      <div className="wow-card" style={{ padding: 18 }}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>❔ Häufige Fragen</div>
        {FAQ.map((f) => (
          <details key={f.frage} style={{ marginBottom: 6 }}>
            <summary style={{ cursor: "pointer", fontSize: 14 }}>{f.frage}</summary>
            <div style={{ fontSize: 13.5, opacity: 0.8, marginTop: 4 }}>{f.antwort}</div>
          </details>
        ))}
      </div>
    </div>
  );
}
