import { useState } from "react";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { useDB } from "../../../hooks/useDB";
import type { Vokabel } from "../../../database/schema";
import { fmtDate } from "../../../utils/date";
import {
  SP_CONF,
  NIVEAUS,
  NIV_LABEL,
  spDB,
  initLang,
  spStreakUpdate,
  setNiveau,
  setZiel,
  addWort,
  vokabAntwort,
  alleGrammThemen,
  findGrammThema,
  checkAntwort,
  grammMarkDone,
  buildQuiz,
  quizAntwort,
  clearFehler,
  vokabSchnitt,
  type QuizFrage,
} from "../services/SprachenService";
import { GRAMM, type GrammThema } from "../data/grammatik";

type Mode = "liste" | "dashboard" | "vokabular" | "flashcard" | "grammatik" | "grammatikthema" | "quiz" | "statistiken" | "fehler";

export function SprachenView({ showToast, onLexis }: {
  showToast: (msg: string) => void;
  /** Sprung zu RED Lexis (App-Navigation) — der Nachfolger dieses Bereichs. */
  onLexis?: () => void;
}) {
  const [lang, setLang] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("liste");
  const [grammThemaId, setGrammThemaId] = useState<string | null>(null);

  const openLang = (code: string) => {
    setLang(code);
    setMode("dashboard");
  };

  if (mode === "liste" || !lang) {
    return (
      <div style={{ display: "grid", gap: 12 }}>
        {onLexis && (
          <div className="wow-card" style={{ padding: 14, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", border: "1px dashed rgba(245,158,11,0.5)" }}>
            <span style={{ fontSize: 22 }}>📖</span>
            <div style={{ flex: 1, minWidth: 240 }}>
              <strong>Dieser Bereich zieht nach RED Lexis um</strong>
              <div style={{ fontSize: 12.5, opacity: 0.75 }}>
                Deutsch (Vokabeln + Grammatik-Studio) lernst du jetzt in RED Lexis —
                mit SM-2-Training, Filtern und Tagesplan. Dieser Bereich bleibt,
                bis du die Abschaltung freigibst.
              </div>
            </div>
            <button style={{ fontWeight: 600, borderColor: "#f59e0b" }} onClick={onLexis}>
              📖 Zu RED Lexis
            </button>
          </div>
        )}
        <SprachListe onOpen={openLang} />
      </div>
    );
  }

  const back = (to: Mode) => setMode(to);

  return (
    <div className="wow-view">
      <AuroraBackground accent="#67e8f9" />
      {mode === "dashboard" && <SprachDashboard lang={lang} onZurueck={() => setMode("liste")} onGo={setMode} />}
      {mode === "vokabular" && <Vokabular lang={lang} showToast={showToast} onZurueck={() => back("dashboard")} onLernen={() => back("flashcard")} />}
      {mode === "flashcard" && <Flashcard lang={lang} onFertig={() => back("vokabular")} />}
      {mode === "grammatik" && <Grammatik lang={lang} onZurueck={() => back("dashboard")} onOpen={(id) => { setGrammThemaId(id); setMode("grammatikthema"); }} />}
      {mode === "grammatikthema" && grammThemaId && (
        <GrammThemaDetail lang={lang} themaId={grammThemaId} showToast={showToast} onZurueck={() => back("grammatik")} />
      )}
      {mode === "quiz" && <Quiz lang={lang} onFertig={() => back("dashboard")} />}
      {mode === "statistiken" && <Statistiken lang={lang} onZurueck={() => back("dashboard")} onFehler={() => back("fehler")} />}
      {mode === "fehler" && <Fehlerbuch lang={lang} showToast={showToast} onZurueck={() => back("statistiken")} />}
    </div>
  );
}

function SprachListe({ onOpen }: { onOpen: (code: string) => void }) {
  const [db, update] = useDB();
  return (
    <div className="wow-view">
      <AuroraBackground accent="#67e8f9" />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning</p>
          <h1 style={{ margin: 0 }}>🗣️ Sprachen</h1>
        </div>
      </section>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {Object.entries(SP_CONF).map(([code, conf]) => {
          const d = db.sprachen[code];
          const pct = d ? Math.round(NIVEAUS.reduce((s, n) => s + (d.niveauFortschritt[n] || 0), 0) / 600 * 100) : 0;
          return (
            <div
              key={code}
              onClick={() => {
                update(initLang(code));
                update(spStreakUpdate(code));
                onOpen(code);
              }}
              style={{ display: "flex", gap: 10, alignItems: "center", padding: 10, border: "1px solid var(--border-c)", borderRadius: 8, cursor: "pointer" }}
            >
              <span style={{ fontSize: 24 }}>{conf.flag}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>
                  {conf.name} {conf.hauptsprache && <span style={{ fontSize: 11 }}>(Hauptziel)</span>} {conf.gesprochen && <span style={{ fontSize: 11 }}>(Gesprochen)</span>}
                </div>
                {d && <div style={{ fontSize: 12, color: "#666" }}>{pct}% · 🔥 {d.streak} Tage</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SprachDashboard({ lang, onZurueck, onGo }: { lang: string; onZurueck: () => void; onGo: (m: Mode) => void }) {
  const [db, update] = useDB();
  const d = spDB(db, lang);
  const conf = SP_CONF[lang];
  const offeneThemen = alleGrammThemen().filter((t) => !d.grammatikErledigt.includes(t.id)).slice(0, 3);

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>{conf.flag} {conf.name}</h2>
      <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
        <span>🔥 {d.streak} Tage</span>
        <span>⏱ {d.lernzeitMin} Min</span>
        <span>📚 {d.stats.wörterGelernt} Wörter</span>
      </div>
      <div>
        Niveau:
        <select value={d.niveau} onChange={(e) => update(setNiveau(lang, e.target.value))}>
          {NIVEAUS.map((n) => (
            <option key={n} value={n}>{n} – {NIV_LABEL[n]}</option>
          ))}
        </select>
        Ziel:
        <select value={d.ziel} onChange={(e) => update(setZiel(lang, e.target.value))}>
          {NIVEAUS.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 16 }}>
        <button onClick={() => onGo("vokabular")}>📚 Vokabular ({d.vokabeln.length})</button>
        <button onClick={() => onGo("grammatik")}>📖 Grammatik ({d.grammatikErledigt.length}/{alleGrammThemen().length})</button>
        <button onClick={() => onGo("quiz")}>🎯 Quiz</button>
        <button onClick={() => onGo("statistiken")}>📊 Statistiken</button>
      </div>
      {offeneThemen.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 12 }}>OFFENE GRAMMATIK</div>
          {offeneThemen.map((t) => (
            <div key={t.id}>{t.ico} {t.name}</div>
          ))}
        </div>
      )}
    </div>
  );
}

function Vokabular({ lang, showToast, onZurueck, onLernen }: { lang: string; showToast: (m: string) => void; onZurueck: () => void; onLernen: () => void }) {
  const [db, update] = useDB();
  const d = spDB(db, lang);
  const [wort, setWort] = useState("");
  const [übers, setÜbers] = useState("");
  const [bsp, setBsp] = useState("");
  const [niveau, setNiv] = useState("A1");

  const submit = () => {
    if (!wort.trim() || !übers.trim()) {
      showToast("Bitte Wort und Übersetzung angeben.");
      return;
    }
    update(addWort(lang, wort.trim(), übers.trim(), bsp.trim(), niveau, "alltag"));
    setWort("");
    setÜbers("");
    setBsp("");
    showToast("Wort hinzugefügt.");
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📚 Vokabular</h2>
      <button onClick={onLernen} disabled={!d.vokabeln.length}>▶ Lernen starten</button>
      <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
        <input placeholder="Wort" value={wort} onChange={(e) => setWort(e.target.value)} />
        <input placeholder="Übersetzung" value={übers} onChange={(e) => setÜbers(e.target.value)} />
        <input placeholder="Beispiel" value={bsp} onChange={(e) => setBsp(e.target.value)} />
        <select value={niveau} onChange={(e) => setNiv(e.target.value)}>
          {NIVEAUS.map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <button onClick={submit}>＋ Eintragen</button>
      </div>
      <div style={{ marginTop: 16 }}>
        {d.vokabeln.map((v) => (
          <div key={v.id} style={{ display: "flex", gap: 10, padding: 6, borderBottom: "1px solid var(--border-c)" }}>
            <span style={{ flex: 1 }}>{v.wort} → {v.übers}</span>
            <span style={{ fontSize: 12, color: "#666" }}>{v.niveau} · {vokabSchnitt(v)}%</span>
          </div>
        ))}
        {!d.vokabeln.length && <div>Keine Vokabeln vorhanden.</div>}
      </div>
    </div>
  );
}

function Flashcard({ lang, onFertig }: { lang: string; onFertig: () => void }) {
  const [db, update] = useDB();
  const d = spDB(db, lang);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sess, setSess] = useState({ r: 0, f: 0 });
  const liste = d.vokabeln;

  if (idx >= liste.length || !liste.length) {
    return (
      <div style={{ textAlign: "center", padding: 32 }}>
        <h2>Fertig!</h2>
        <div>✅ {sess.r} richtig · ❌ {sess.f} falsch</div>
        <button onClick={onFertig}>← Zurück</button>
      </div>
    );
  }

  const v: Vokabel = liste[idx];

  const antwort = (richtig: boolean) => {
    update(vokabAntwort(lang, v.id, richtig));
    setSess((s) => (richtig ? { ...s, r: s.r + 1 } : { ...s, f: s.f + 1 }));
    setFlipped(false);
    setIdx((i) => i + 1);
  };

  return (
    <div>
      <button onClick={onFertig}>✕ Beenden</button>
      <div style={{ fontSize: 12, color: "#666" }}>{idx + 1} / {liste.length} · ✅ {sess.r} · ❌ {sess.f}</div>
      <div
        onClick={() => setFlipped((f) => !f)}
        style={{ marginTop: 16, padding: 40, textAlign: "center", border: "1px solid var(--border-c)", borderRadius: 12, cursor: "pointer", minHeight: 100 }}
      >
        <div style={{ fontSize: 22, fontWeight: 700 }}>{flipped ? v.übers : v.wort}</div>
        {v.bsp && flipped && <div style={{ fontSize: 13, color: "#666", marginTop: 8 }}>{v.bsp}</div>}
        {!flipped && <div style={{ fontSize: 12, color: "#999", marginTop: 8 }}>(Tippen zum Umdrehen)</div>}
      </div>
      {flipped && (
        <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "center" }}>
          <button onClick={() => antwort(false)}>❌ Falsch</button>
          <button onClick={() => antwort(true)}>✅ Richtig</button>
        </div>
      )}
    </div>
  );
}

function Grammatik({ lang, onZurueck, onOpen }: { lang: string; onZurueck: () => void; onOpen: (id: string) => void }) {
  const [db] = useDB();
  const d = spDB(db, lang);
  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📖 Grammatik</h2>
      {NIVEAUS.map((n) => {
        const themen = GRAMM[n] || [];
        if (!themen.length) return null;
        return (
          <div key={n} style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700 }}>
              {n} – {NIV_LABEL[n]} ({themen.filter((t) => d.grammatikErledigt.includes(t.id)).length}/{themen.length})
            </div>
            {themen.map((t) => {
              const done = d.grammatikErledigt.includes(t.id);
              return (
                <div
                  key={t.id}
                  onClick={() => onOpen(t.id)}
                  style={{ display: "flex", gap: 8, padding: 8, cursor: "pointer", background: done ? "#eaffea" : "transparent" }}
                >
                  <span>{t.ico}</span>
                  <span style={{ flex: 1 }}>{t.name}</span>
                  {done && <span>✓</span>}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function GrammThemaDetail({ lang, themaId, showToast, onZurueck }: { lang: string; themaId: string; showToast: (m: string) => void; onZurueck: () => void }) {
  const [db, update] = useDB();
  const d = spDB(db, lang);
  const t: GrammThema | undefined = findGrammThema(themaId);
  const [antworten, setAntworten] = useState<Record<number, number>>({});

  if (!t) return null;
  const done = d.grammatikErledigt.includes(t.id);

  const beantworten = (uIdx: number, aIdx: number, richtig: number) => {
    if (antworten[uIdx] !== undefined) return;
    setAntworten((a) => ({ ...a, [uIdx]: aIdx }));
    update(checkAntwort(lang, t, uIdx, aIdx === richtig));
  };

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>{t.ico} {t.name}</h2>
      <div className="card" style={{ marginBottom: 12 }} dangerouslySetInnerHTML={{ __html: t.erkl }} />
      <div style={{ marginBottom: 12 }}>
        {t.bsp.map((b, i) => (
          <div key={i} dangerouslySetInnerHTML={{ __html: b }} />
        ))}
      </div>
      <div>
        {t.übung.map((u, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div>{i + 1}. {u.f}</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {u.a.map((a, j) => {
                const beantwortet = antworten[i];
                const istRichtig = j === u.r;
                const istGewählt = j === beantwortet;
                return (
                  <button
                    key={j}
                    onClick={() => beantworten(i, j, u.r)}
                    disabled={beantwortet !== undefined}
                    style={{
                      background: beantwortet !== undefined ? (istRichtig ? "rgba(63,185,80,.18)" : istGewählt ? "rgba(229,83,75,.18)" : undefined) : undefined,
                    }}
                  >
                    {a}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={() => {
          update(grammMarkDone(lang, t.id));
          showToast("✅ Grammatikthema abgeschlossen!");
          onZurueck();
        }}
        disabled={done}
      >
        {done ? "✓ Bereits abgeschlossen" : "✅ Als abgeschlossen markieren"}
      </button>
    </div>
  );
}

function Quiz({ lang, onFertig }: { lang: string; onFertig: () => void }) {
  const [db, update] = useDB();
  const d = spDB(db, lang);
  const [fragen] = useState<QuizFrage[]>(() => buildQuiz(d));
  const [idx, setIdx] = useState(0);
  const [sess, setSess] = useState({ r: 0, f: 0 });
  const [gewählt, setGewählt] = useState<number | null>(null);

  if (!fragen.length) {
    return (
      <div>
        <div>Keine Quizfragen verfügbar. Füge zuerst Vokabeln hinzu.</div>
        <button onClick={onFertig}>← Zurück</button>
      </div>
    );
  }

  if (idx >= fragen.length) {
    const total = sess.r + sess.f;
    const pct = total ? Math.round((sess.r / total) * 100) : 0;
    return (
      <div style={{ textAlign: "center", padding: 32 }}>
        <h2>{pct >= 80 ? "Ausgezeichnet!" : pct >= 60 ? "Gut gemacht!" : "Weiter üben!"}</h2>
        <div style={{ fontSize: 36, fontWeight: 800 }}>{pct}%</div>
        <div>✅ {sess.r} richtig · ❌ {sess.f} falsch</div>
        <button onClick={onFertig}>← Dashboard</button>
      </div>
    );
  }

  const q = fragen[idx];

  const antwort = (aIdx: number) => {
    if (gewählt !== null) return;
    setGewählt(aIdx);
    const richtig = aIdx === q.richtig;
    update(quizAntwort(lang, richtig, q.frage));
    setSess((s) => (richtig ? { ...s, r: s.r + 1 } : { ...s, f: s.f + 1 }));
    setTimeout(() => {
      setGewählt(null);
      setIdx((i) => i + 1);
    }, 900);
  };

  return (
    <div>
      <button onClick={onFertig}>✕ Beenden</button>
      <div style={{ fontSize: 12, color: "#666" }}>{idx + 1} / {fragen.length} · ✅ {sess.r} · ❌ {sess.f}</div>
      <div style={{ fontSize: 12, color: "#666" }}>{q.typ === "vokabel" ? "📚 Vokabular" : "📖 " + q.thema}</div>
      <div style={{ fontWeight: 700, fontSize: 18, margin: "12px 0" }}>{q.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {q.antworten.map((a, i) => (
          <button
            key={i}
            onClick={() => antwort(i)}
            disabled={gewählt !== null}
            style={{ background: gewählt !== null ? (i === q.richtig ? "rgba(63,185,80,.18)" : i === gewählt ? "rgba(229,83,75,.18)" : undefined) : undefined }}
          >
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

function Statistiken({ lang, onZurueck, onFehler }: { lang: string; onZurueck: () => void; onFehler: () => void }) {
  const [db] = useDB();
  const d = spDB(db, lang);
  const conf = SP_CONF[lang];
  const gesamtPct = Math.round(NIVEAUS.reduce((s, n) => s + (d.niveauFortschritt[n] || 0), 0) / 600 * 100);
  const fehler = [...d.fehler].reverse().slice(0, 5);
  const alleThemen = alleGrammThemen();

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <h2>📊 Statistiken {conf.flag}</h2>
      <div style={{ fontSize: 36, fontWeight: 800 }}>{gesamtPct}%</div>
      <div>{d.niveau} → {d.ziel}</div>
      <div style={{ display: "flex", gap: 12, margin: "12px 0" }}>
        <span>🔥 {d.streak}</span>
        <span>⏱ {d.lernzeitMin} Min</span>
        <span>📚 {d.stats.wörterGelernt}</span>
        <span>🎯 {d.stats.quizTotal ? Math.round((d.stats.quizRichtig / d.stats.quizTotal) * 100) : 0}%</span>
      </div>
      <div>
        {NIVEAUS.map((n) => (
          <div key={n} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{n} {NIV_LABEL[n]}</span>
            <span>{d.niveauFortschritt[n] || 0}%</span>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12 }}>
        Grammatik: {d.grammatikErledigt.length} / {alleThemen.length} Themen
      </div>
      {fehler.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontWeight: 700, fontSize: 12 }}>LETZTE FEHLER</span>
            <span onClick={onFehler} style={{ cursor: "pointer", color: "#22c55e" }}>Alle →</span>
          </div>
          {fehler.map((f) => (
            <div key={f.id}>{f.typ}: {f.inhalt} ({fmtDate(f.datum)})</div>
          ))}
        </div>
      )}
    </div>
  );
}

function Fehlerbuch({ lang, showToast, onZurueck }: { lang: string; showToast: (m: string) => void; onZurueck: () => void }) {
  const [db, update] = useDB();
  const d = spDB(db, lang);
  const fehler = [...d.fehler].reverse();

  return (
    <div>
      <button onClick={onZurueck}>← Zurück</button>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>❌ Fehlerbuch</h2>
        {fehler.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm("Alle Fehler löschen?")) {
                update(clearFehler(lang));
                showToast("Fehlerbuch geleert.");
              }
            }}
          >
            Leeren
          </button>
        )}
      </div>
      {fehler.length ? (
        fehler.map((f) => (
          <div key={f.id} style={{ padding: 8, borderBottom: "1px solid var(--border-c)" }}>
            <div style={{ fontSize: 11, color: "#666" }}>{f.typ}</div>
            <div>{f.inhalt}</div>
            <div style={{ fontSize: 11, color: "#666" }}>{fmtDate(f.datum)}</div>
          </div>
        ))
      ) : (
        <div>Keine Fehler gespeichert.</div>
      )}
    </div>
  );
}
