import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import type { Flashcard } from "../../../../database/schema";
import { gradeColor } from "../../schule/services/SchuleService";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { regelVorschlaege, kiVorschlaege, addKartenAusVorschlaegen, type KartenVorschlag } from "../services/KartenVorschlagService";
import { dbStore } from "../../../../database/store";
import {
  WOCHENTAGE,
  notizPaare,
  baueNotizQuiz,
  srsFaelligeKarten,
  bewerteKarte,
  addLernplan,
  delLernplan,
  lernplanHeute,
  kiZielPlan,
  baueQuiz,
  speichereQuizErgebnis,
  anstehendePruefungen,
  noteSechsFortschritt,
  lernStatistik,
  type QuizFrage,
  type SrsBewertung,
} from "../services/LernenService";
import { AuroraBackground } from "../../../../components/wow/AuroraBackground";
import { TiltCard } from "../../../../components/wow/TiltCard";
import { GlowRing } from "../../../../components/wow/WowBits";
import { berechneGami } from "../services/GamificationService";
import type { DB } from "../../../../database/schema";

const panel: React.CSSProperties = { background: "var(--panel)", border: "1px solid var(--border-c)", borderRadius: 16, padding: 16, boxShadow: "0 8px 24px rgba(0,0,0,.18)", backdropFilter: "blur(8px)" };
const panelTitle: React.CSSProperties = { fontSize: 11, fontWeight: 600, color: "var(--muted-c)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 };

type Modus = "dashboard" | "wiederholen" | "quiz";

export function LernenView({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const [modus, setModus] = useState<Modus>("dashboard");
  const [quizFach, setQuizFach] = useState<string>("");
  const [quizQuelle, setQuizQuelle] = useState<"karten" | "notizen">("karten");

  const stat = lernStatistik(db);
  const pruefungen = anstehendePruefungen(db).slice(0, 4);
  const fortschritt = noteSechsFortschritt(db);
  const plan = leseRedOs(db).lernplan;
  const heute = lernplanHeute(plan);
  const fachName = (id: string) => (db.faecher || []).find((f) => f.id === id)?.name || "—";
  const anzahlNotizPaare = notizPaare(leseRedOs(db).notizen).length;

  if (modus === "wiederholen") {
    return <Wiederholen onFertig={() => setModus("dashboard")} showToast={showToast} />;
  }
  if (modus === "quiz") {
    return <Quiz fachId={quizFach || null} quelle={quizQuelle} onFertig={() => setModus("dashboard")} showToast={showToast} />;
  }

  return (
    <div className="wow-view">
      <AuroraBackground accent="#67e8f9" />

      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">Learning · Grade 6</p>
          <h1>🎒 Lernen</h1>
          <p>Ziel: <b>alle Fächer auf Note 6</b> — mit Wiederholung (SM-2), Lernplan und Quiz.</p>
        </div>
      </section>

      {/* Gamification: Level, XP, Streak, Note-6-Ring */}
      <GamiLeiste db={db} />

      {/* Kennzahlen als 3D-Karten */}
      <div className="wow-grid cols-3 wow-scene" style={{ margin: "16px 0" }}>
        <TiltCard className="wow-stat" style={{ ["--wow-card-accent" as string]: stat.heuteFaellig ? "#e8b339" : "#3fb950" } as React.CSSProperties}>
          <span className="wow-stat-spark" aria-hidden="true">🔁</span>
          <span className="wow-stat-value" style={{ ["--wow-card-accent" as string]: stat.heuteFaellig ? "#e8b339" : "#3fb950" } as React.CSSProperties}>{stat.heuteFaellig}</span>
          <span className="wow-stat-detail">Karten heute fällig</span>
        </TiltCard>
        <TiltCard className="wow-stat" style={{ ["--wow-card-accent" as string]: "#67e8f9" } as React.CSSProperties}>
          <span className="wow-stat-spark" aria-hidden="true">🃏</span>
          <span className="wow-stat-value">{stat.kartenGelernt}/{stat.kartenGesamt}</span>
          <span className="wow-stat-detail">Karten im Training</span>
        </TiltCard>
        <TiltCard className="wow-stat" style={{ ["--wow-card-accent" as string]: "#a78bfa" } as React.CSSProperties}>
          <span className="wow-stat-spark" aria-hidden="true">❓</span>
          <span className="wow-stat-value">{stat.quizSchnitt}%</span>
          <span className="wow-stat-detail">Quiz-Schnitt (letzte 10)</span>
        </TiltCard>
      </div>

      <div className="wow-scene" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
        {/* Wiederholen */}
        <div style={panel}>
          <div style={panelTitle}>🔁 Wiederholung (SM-2)</div>
          {stat.heuteFaellig ? (
            <>
              <p style={{ fontSize: 13, margin: "0 0 10px" }}>{stat.heuteFaellig} Karten warten auf dich.</p>
              <button onClick={() => setModus("wiederholen")} style={{ background: "var(--accent-c)", color: "#fff" }}>▶ Jetzt wiederholen</button>
            </>
          ) : stat.kartenGesamt ? (
            <p style={{ fontSize: 13, color: "#3fb950", margin: 0 }}>✅ Alles wiederholt — stark!</p>
          ) : (
            <p style={{ fontSize: 13, color: "var(--muted-c)", margin: 0 }}>Lege zuerst Lernkarten an (Bereich 🃏 Lernkarten).</p>
          )}
        </div>

        {/* Quiz */}
        <div style={panel}>
          <div style={panelTitle}>❓ Quiz</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select value={quizFach} onChange={(e) => setQuizFach(e.target.value)} style={{ width: "auto", flex: 1, minWidth: 130 }} aria-label="Fach für Quiz">
              <option value="">Alle Fächer</option>
              {(db.faecher || []).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <button onClick={() => { setQuizQuelle("karten"); setModus("quiz"); }} disabled={stat.kartenGesamt < 4}>▶ Aus Karten</button>
            <button onClick={() => { setQuizQuelle("notizen"); setModus("quiz"); }} disabled={anzahlNotizPaare < 2}>▶ Aus 🧠 Notizen ({anzahlNotizPaare})</button>
          </div>
          {stat.kartenGesamt < 4 && <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 8 }}>Karten-Quiz: mindestens 4 Karten nötig.</div>}
          <div style={{ fontSize: 12, color: "var(--muted-c)", marginTop: 6 }}>
            Notiz-Quiz nutzt Zeilen wie <code>- Begriff: Erklärung</code> aus deinem Wissens-Space.
          </div>
        </div>

        {/* Prüfungen */}
        <div style={panel}>
          <div style={panelTitle}>✏️ Prüfungsvorbereitung</div>
          {pruefungen.length ? pruefungen.map((p) => (
            <div key={p.id} style={{ padding: "7px 0", borderBottom: "1px solid var(--border-c)", fontSize: 13 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span>{p.titel} <span style={{ color: "var(--muted-c)", fontSize: 12 }}>· {p.fachName}</span></span>
                <b style={{ color: p.inTagen <= 3 ? "#e5534b" : p.inTagen <= 7 ? "#e8b339" : "var(--muted-c)" }}>
                  {p.inTagen === 0 ? "Heute!" : p.inTagen === 1 ? "Morgen" : `in ${p.inTagen} Tagen`}
                </b>
              </div>
              <div style={{ fontSize: 11, color: "var(--muted-c)", marginTop: 2 }}>
                {p.kartenImFach ? `${p.faelligImFach}/${p.kartenImFach} Karten fällig` : "⚠️ Noch keine Karten in diesem Fach"}
              </div>
            </div>
          )) : (
            <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Keine Prüfungen eingetragen (Bereich 🎓 Schule).</div>
          )}
        </div>

        {/* Note-6-Ziel */}
        <div style={panel}>
          <div style={panelTitle}>🎯 Weg zur Note 6</div>
          {fortschritt.length ? fortschritt.map((f) => (
            <div key={f.fachId} style={{ marginBottom: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3 }}>
                <span>{f.name}</span>
                <span style={{ color: f.schnitt ? gradeColor(f.schnitt) : "var(--muted-c)", fontWeight: 600 }}>
                  {f.schnitt ? f.schnitt.toFixed(2) : "—"}
                </span>
              </div>
              <div style={{ height: 5, background: "var(--panel-2)", borderRadius: 99 }}>
                <div style={{ height: 5, width: `${Math.min(100, (f.schnitt / 6) * 100)}%`, background: f.schnitt >= 5.5 ? "#3fb950" : f.schnitt >= 4.5 ? "#e8b339" : "#e5534b", borderRadius: 99 }} />
              </div>
            </div>
          )) : (
            <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Lege Fächer + Noten im Bereich 🎓 Schule an.</div>
          )}
        </div>

        {/* Lernplan */}
        <div style={{ ...panel, gridColumn: "1 / -1" }}>
          <div style={panelTitle}>🗓️ Wochen-Lernplan {heute.length ? `— heute: ${heute.map((e) => e.thema).join(", ")}` : ""}</div>
          {plan.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
              {[1, 2, 3, 4, 5, 6, 0].map((tag) => {
                const eintraege = plan.filter((e) => e.wochentag === tag);
                if (!eintraege.length) return null;
                const istHeute = new Date().getDay() === tag;
                return (
                  <div key={tag} style={{ background: istHeute ? "rgba(94,106,210,.15)" : "var(--panel-2)", border: istHeute ? "1px solid var(--accent-c)" : "1px solid transparent", borderRadius: 8, padding: "6px 10px", fontSize: 12 }}>
                    <b>{WOCHENTAGE[tag]}</b>{" "}
                    {eintraege.map((e) => (
                      <span key={e.id} style={{ marginRight: 6 }}>
                        {fachName(e.fachId)}: {e.thema} ({e.minuten}′)
                        <button onClick={() => update(delLernplan(e.id))} style={{ border: "none", background: "transparent", color: "var(--muted-c)", padding: "0 2px", fontSize: 11 }} aria-label="Entfernen">✕</button>
                      </span>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
          <ZielPlanForm update={update} showToast={showToast} />
          <LernplanForm faecher={db.faecher || []} onAdd={(fachId, thema, tag, min) => { update(addLernplan(fachId, thema, tag, min)); showToast("✅ Lernplan-Eintrag angelegt."); }} />
        </div>

        {/* Karten-Vorschläge vom RED Teacher */}
        <div style={{ gridColumn: "1 / -1" }}>
          <TeacherKarten showToast={showToast} />
        </div>
      </div>
    </div>
  );
}

function TeacherKarten({ showToast }: { showToast: (m: string) => void }) {
  const [db, update] = useDB();
  // Daily/Weekly-Notizen ans Ende sortieren — Inhalts-Notizen zuerst (bessere Default-Auswahl)
  const istTagesnotiz = (t: string) => /^(Daily|Weekly) /.test(t);
  const notizen = leseRedOs(db).notizen
    .filter((n) => !n.vorlage && n.ordner !== "archive")
    .sort((a, b) => Number(istTagesnotiz(a.titel)) - Number(istTagesnotiz(b.titel)));
  const faecher = db.faecher || [];
  const [fachId, setFachId] = useState(faecher[0]?.id || "");
  const [notizId, setNotizId] = useState<string>(notizen[0]?.id || "");
  const [vorschlaege, setVorschlaege] = useState<KartenVorschlag[] | null>(null);
  const [gewaehlt, setGewaehlt] = useState<Set<number>>(new Set());
  const [laedt, setLaedt] = useState(false);
  const [kiGenutzt, setKiGenutzt] = useState(false);

  const holen = async () => {
    setLaedt(true);
    setVorschlaege(null);
    try {
      const notiz = notizen.find((n) => n.id === notizId);
      let out: KartenVorschlag[] = [];
      let ki = false;
      if (notiz) {
        try {
          out = await kiVorschlaege(dbStore.getSnapshot(), notiz.titel, notiz.inhalt);
          ki = true;
        } catch {
          out = regelVorschlaege([notiz]);
        }
      } else {
        out = regelVorschlaege(notizen);
      }
      setKiGenutzt(ki);
      setVorschlaege(out);
      setGewaehlt(new Set(out.map((_, i) => i)));
      if (!out.length) showToast("Keine Vorschläge — schreibe in der Notiz Zeilen wie „- Begriff: Erklärung“ oder verbinde die KI.");
      else showToast(ki ? "🎓 RED Teacher hat Karten erstellt." : "🎓 Vorschläge aus deinen Notizen (ohne KI).");
    } finally {
      setLaedt(false);
    }
  };

  const speichern = () => {
    if (!fachId || !vorschlaege) return;
    const auswahl = vorschlaege.filter((_, i) => gewaehlt.has(i));
    if (!auswahl.length) { showToast("Nichts ausgewählt."); return; }
    update(addKartenAusVorschlaegen(fachId, auswahl));
    showToast(`✅ ${auswahl.length} Karte${auswahl.length === 1 ? "" : "n"} gespeichert.`);
    setVorschlaege(null);
  };

  const toggle = (i: number) => setGewaehlt((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  return (
    <div style={panel}>
      <div style={panelTitle}>🎓 Karten-Vorschläge vom RED Teacher</div>
      {!faecher.length ? (
        <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Zuerst Fächer im Bereich 🎓 Schule anlegen.</div>
      ) : !notizen.length ? (
        <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Schreibe zuerst Notizen im Bereich 🧠 Wissen.</div>
      ) : (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <select value={notizId} onChange={(e) => setNotizId(e.target.value)} style={{ flex: 1, minWidth: 160 }} aria-label="Notiz wählen">
              {notizen.map((n) => <option key={n.id} value={n.id}>📄 {n.titel}</option>)}
            </select>
            <span style={{ fontSize: 12, color: "var(--muted-c)" }}>→ Fach:</span>
            <select value={fachId} onChange={(e) => setFachId(e.target.value)} style={{ width: "auto" }} aria-label="Zielfach">
              {faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
            <button onClick={holen} disabled={laedt} style={{ background: "var(--accent-c)", color: "#fff" }}>
              {laedt ? "⏳ Teacher denkt…" : "✨ Vorschläge holen"}
            </button>
          </div>

          {vorschlaege && vorschlaege.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontSize: 11.5, color: "var(--muted-c)", marginBottom: 8 }}>
                {kiGenutzt ? "Von der KI erstellt" : "Aus deinen Notizen (ohne KI)"} · {gewaehlt.size}/{vorschlaege.length} ausgewählt
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 320, overflowY: "auto" }}>
                {vorschlaege.map((v, i) => (
                  <label key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start", padding: "7px 9px", background: "var(--panel-2)", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>
                    <input type="checkbox" checked={gewaehlt.has(i)} onChange={() => toggle(i)} style={{ marginTop: 3 }} />
                    <span style={{ flex: 1 }}>
                      <b>{v.front}</b>
                      <span style={{ color: "var(--muted-c)" }}> → {v.back}</span>
                    </span>
                  </label>
                ))}
              </div>
              <button onClick={speichern} style={{ marginTop: 10, background: "var(--accent-c)", color: "#fff" }}>
                💾 {gewaehlt.size} als Lernkarten speichern
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function LernplanForm({ faecher, onAdd }: { faecher: { id: string; name: string }[]; onAdd: (fachId: string, thema: string, tag: number, min: number) => void }) {
  const [fachId, setFachId] = useState(faecher[0]?.id || "");
  const [thema, setThema] = useState("");
  const [tag, setTag] = useState(1);
  const [minuten, setMinuten] = useState(30);
  if (!faecher.length) return <div style={{ fontSize: 13, color: "var(--muted-c)" }}>Zuerst Fächer im Bereich 🎓 Schule anlegen.</div>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <select value={fachId} onChange={(e) => setFachId(e.target.value)} style={{ width: "auto" }} aria-label="Fach">
        {faecher.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
      <input placeholder="Thema (z.B. Bruchrechnen)" value={thema} onChange={(e) => setThema(e.target.value)} style={{ flex: 1, minWidth: 150 }} />
      <select value={tag} onChange={(e) => setTag(parseInt(e.target.value))} style={{ width: "auto" }} aria-label="Wochentag">
        {[1, 2, 3, 4, 5, 6, 0].map((t) => <option key={t} value={t}>{WOCHENTAGE[t]}</option>)}
      </select>
      <input type="number" min={5} step={5} value={minuten} onChange={(e) => setMinuten(parseInt(e.target.value) || 30)} style={{ width: 70 }} aria-label="Minuten" />
      <button onClick={() => { if (fachId && thema.trim()) { onAdd(fachId, thema.trim(), tag, minuten); setThema(""); } }} aria-label="Lernplan-Eintrag hinzufügen" style={{ background: "var(--accent-c)", color: "#fff" }}>＋</button>
    </div>
  );
}

/** #1: KI erzeugt aus einem freien Ziel einen Wochen-Lernplan (fügt Einträge hinzu). */
function ZielPlanForm({ update, showToast }: { update: (m: (db: DB) => void) => void; showToast: (m: string) => void }) {
  const [ziel, setZiel] = useState("");
  const [busy, setBusy] = useState(false);
  const generieren = async () => {
    setBusy(true);
    try {
      const plan = await kiZielPlan(dbStore.getSnapshot(), ziel);
      plan.forEach((e) => update(addLernplan("", e.thema, e.wochentag, e.minuten)));
      showToast(`🎯 ${plan.length} Lernplan-Einträge aus deinem Ziel erstellt.`);
      setZiel("");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "KI-Plan fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
      <input placeholder="🎯 Ziel (z.B. In 4 Wochen fit für die Mathe-Prüfung)" value={ziel}
        onChange={(e) => setZiel(e.target.value)} style={{ flex: 1, minWidth: 220 }} />
      <button onClick={generieren} disabled={busy || ziel.trim().length < 4} style={{ background: "var(--accent-c)", color: "#fff" }}>
        {busy ? "… KI plant" : "🎯 KI-Plan erstellen"}
      </button>
    </div>
  );
}

/* ===== Wiederholungs-Modus (SM-2) ===== */
function Wiederholen({ onFertig, showToast }: { onFertig: () => void; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const [zeigeAntwort, setZeigeAntwort] = useState(false);
  const [gelernt, setGelernt] = useState(0);
  const faellig = srsFaelligeKarten(db.flashcards || []);
  const karte: Flashcard | undefined = faellig[0];
  const fachName = (id: string) => (db.faecher || []).find((f) => f.id === id)?.name || "";

  if (!karte) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <div style={{ fontSize: 40 }}>🎉</div>
        <h2>Fertig für heute!</h2>
        <p style={{ color: "var(--muted-c)" }}>{gelernt} Karten wiederholt.</p>
        <button onClick={onFertig} style={{ background: "var(--accent-c)", color: "#fff" }}>Zurück</button>
      </div>
    );
  }

  const bewerte = (b: SrsBewertung) => {
    update(bewerteKarte(karte.id, b));
    setZeigeAntwort(false);
    setGelernt((g) => g + 1);
    if (faellig.length === 1) showToast("🎉 Alle fälligen Karten wiederholt!");
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      {/* Tastatur: Space/Enter deckt auf, 1–4 bewertet (ohne Dep-Array → immer frischer Zustand) */}
      <ReviewTasten offen={zeigeAntwort} aufdecken={() => setZeigeAntwort(true)} bewerte={bewerte} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>🔁 Wiederholen</h2>
        <span style={{ fontSize: 12, color: "var(--muted-c)" }}>{faellig.length} übrig · {fachName(karte.fachId)}</span>
      </div>
      <div style={{ ...panel, minHeight: 180, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 17, padding: 28 }}>
        <div>
          <div>{karte.front}</div>
          {zeigeAntwort && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border-c)", color: "var(--accent-c)", fontWeight: 600 }}>
              {karte.back}
            </div>
          )}
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 14, flexWrap: "wrap" }}>
        {!zeigeAntwort ? (
          <button onClick={() => setZeigeAntwort(true)} style={{ background: "var(--accent-c)", color: "#fff", padding: "10px 24px" }}>Antwort zeigen</button>
        ) : (
          <>
            <button onClick={() => bewerte(0)} style={{ borderColor: "#e5534b", color: "#e5534b" }}>✖ Nochmal</button>
            <button onClick={() => bewerte(1)} style={{ color: "#e8b339" }}>😅 Schwer</button>
            <button onClick={() => bewerte(2)} style={{ color: "#3fb950" }}>👍 Gut</button>
            <button onClick={() => bewerte(3)} style={{ color: "#38bdf8" }}>⚡ Einfach</button>
          </>
        )}
      </div>
      <div style={{ textAlign: "center", marginTop: 16 }}>
        <span style={{ fontSize: 11, opacity: 0.5, marginRight: 10 }}>⌨️ Leertaste = aufdecken · 1–4 = bewerten</span>
        <button onClick={onFertig} style={{ fontSize: 12, color: "var(--muted-c)", background: "transparent", border: "none" }}>Abbrechen</button>
      </div>
    </div>
  );
}

/** Tastatur-Kürzel für die Karten-Wiederholung — nur solange gemountet,
 * Eingabefelder bleiben unberührt (Muster: LexisTraining/TastaturKuerzel). */
function ReviewTasten({ offen, aufdecken, bewerte }: {
  offen: boolean; aufdecken: () => void; bewerte: (b: SrsBewertung) => void;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (!offen && (e.key === " " || e.key === "Enter")) { e.preventDefault(); aufdecken(); return; }
      if (offen && ["1", "2", "3", "4"].includes(e.key)) bewerte((Number(e.key) - 1) as SrsBewertung);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return null;
}

/* ===== Quiz-Modus ===== */
function Quiz({ fachId, quelle, onFertig, showToast }: { fachId: string | null; quelle: "karten" | "notizen"; onFertig: () => void; showToast: (m: string) => void }) {
  const [db, update] = useDB();
  const notizen = leseRedOs(db).notizen;
  // Dep [db] statt [db.flashcards, notizen]: beide Arrays werden in place
  // mutiert (Referenz stabil) → sonst stale Fragen-Set. baueQuiz mischt bewusst
  // einmalig, deshalb bleibt der Frage-Satz während der Session eingefroren.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fragen = useMemo(
    () => (quelle === "notizen" ? baueNotizQuiz(notizPaare(notizen)) : baueQuiz(db.flashcards || [], fachId)),
    [db, fachId, quelle]
  );
  const [index, setIndex] = useState(0);
  const [antwort, setAntwort] = useState<number | null>(null);
  const [richtig, setRichtig] = useState(0);

  if (!fragen.length) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <p style={{ color: "var(--muted-c)" }}>Nicht genug Karten für ein Quiz.</p>
        <button onClick={onFertig}>Zurück</button>
      </div>
    );
  }

  if (index >= fragen.length) {
    const prozent = Math.round((richtig / fragen.length) * 100);
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        <div style={{ fontSize: 40 }}>{prozent >= 80 ? "🏆" : prozent >= 50 ? "💪" : "📚"}</div>
        <h2>{richtig}/{fragen.length} richtig ({prozent}%)</h2>
        <p style={{ color: "var(--muted-c)" }}>{prozent >= 80 ? "Note-6-Kurs gehalten!" : prozent >= 50 ? "Gut — die Fehler nochmal wiederholen." : "Dranbleiben: Karten wiederholen, dann nochmal."}</p>
        <button onClick={onFertig} style={{ background: "var(--accent-c)", color: "#fff" }}>Zurück</button>
      </div>
    );
  }

  const f: QuizFrage = fragen[index];
  const weiter = () => {
    if (antwort === f.richtig) setRichtig((r) => r + 1);
    if (index + 1 >= fragen.length) {
      const endRichtig = richtig + (antwort === f.richtig ? 1 : 0);
      update(speichereQuizErgebnis(quelle === "notizen" ? "notizen" : fachId || "alle", endRichtig, fragen.length));
      showToast(`📊 Quiz gespeichert: ${endRichtig}/${fragen.length}`);
    }
    setAntwort(null);
    setIndex((i) => i + 1);
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>❓ Quiz</h2>
        <span style={{ fontSize: 12, color: "var(--muted-c)" }}>Frage {index + 1}/{fragen.length}</span>
      </div>
      <div style={{ ...panel, fontSize: 16, marginBottom: 12 }}>{f.frage}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {f.optionen.map((o, i) => {
          let farbe: string | undefined;
          if (antwort !== null) {
            if (i === f.richtig) farbe = "#3fb950";
            else if (i === antwort) farbe = "#e5534b";
          }
          return (
            <button
              key={i}
              onClick={() => antwort === null && setAntwort(i)}
              style={{ textAlign: "left", padding: "10px 14px", borderColor: farbe, color: farbe, fontWeight: farbe ? 650 : 400 }}
            >
              {String.fromCharCode(65 + i)}) {o}
            </button>
          );
        })}
      </div>
      {antwort !== null && (
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <button onClick={weiter} style={{ background: "var(--accent-c)", color: "#fff", padding: "9px 26px" }}>
            {index + 1 >= fragen.length ? "Ergebnis" : "Weiter →"}
          </button>
        </div>
      )}
      <div style={{ textAlign: "center", marginTop: 12 }}>
        <button onClick={onFertig} style={{ fontSize: 12, color: "var(--muted-c)", background: "transparent", border: "none" }}>Abbrechen</button>
      </div>
    </div>
  );
}

/* ===== Gamification-Leiste: Note-6-Ring + Level/XP/Streak ===== */
function GamiLeiste({ db }: { db: DB }) {
  const g = berechneGami(db);
  return (
    <div className="wow-grid cols-2 wow-scene" style={{ margin: "16px 0" }}>
      <TiltCard intensity={10}>
        <div style={{ display: "grid", placeItems: "center", padding: 6 }}>
          <GlowRing
            value={g.note6Prozent}
            color={g.avg && g.avg >= 5.5 ? "#3fb950" : g.avg && g.avg >= 4.5 ? "#e8b339" : "#67e8f9"}
            size={140}
            label={g.avg ? g.avg.toFixed(2) : "—"}
            sub="Richtung Note 6"
          />
        </div>
      </TiltCard>
      <TiltCard intensity={6} glow={false}>
        <h3 className="wow-section-title" style={{ margin: "0 0 4px" }}>🏅 Lern-Level</h3>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em" }}>Lv {g.level}</span>
          <span style={{ color: "var(--wow-muted, var(--muted-c))", fontWeight: 600 }}>{g.titel}</span>
        </div>
        {/* XP-Balken bis zum nächsten Level */}
        <div style={{ height: 10, background: "var(--panel-2)", borderRadius: 99, overflow: "hidden" }}>
          <div style={{ height: 10, width: `${g.levelProzent}%`, background: "linear-gradient(90deg,#67e8f9,#a78bfa)", borderRadius: 99, transition: "width .5s ease" }} />
        </div>
        <div style={{ fontSize: 12, color: "var(--wow-muted, var(--muted-c))", marginTop: 4 }}>
          {g.xpImLevel} / {g.xpProLevel} XP bis Level {g.level + 1} · gesamt {g.xp} XP
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          <span className="wow-chip">🔥 {g.streak} Tag{g.streak === 1 ? "" : "e"} Streak</span>
          <span className="wow-chip">⭐ {g.xp} XP</span>
        </div>
        <p style={{ fontSize: 12, color: "var(--wow-muted, var(--muted-c))", marginTop: 10, lineHeight: 1.5 }}>
          XP sammelst du durchs Wiederholen von Karten, Quiz-Antworten und eingetragene Noten. Streak = Tage in Folge mit Quiz.
        </p>
      </TiltCard>
    </div>
  );
}
