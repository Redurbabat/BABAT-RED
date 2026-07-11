import { useEffect, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import type { SrsBewertung } from "../../lernen/services/LernenService";
import { heutePlan, leseLernConfig, wortAntwort } from "../services/LexisService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";
import { sprich } from "../../../ai/voice/VoiceService";
import { neueNotiz } from "../../../brain/wissen/services/WissenService";
import { GlowRing } from "../../../../components/wow/WowBits";
import { iso } from "../../../../utils/date";

// 500er #80: Audio-first-Modus (Karte spricht beim Aufdecken) — geräte-lokal
const AUDIO_KEY = "redOs.lexisAudioFirst";

// 500er #96: Trainings-Verlauf (letzte 10 Sessions, geräte-lokal)
const SESSION_KEY = "redOs.lexisSessions";
type SessionLog = { datum: string; geuebt: number; quote: number };
function leseSessions(): SessionLog[] {
  try { return (JSON.parse(localStorage.getItem(SESSION_KEY) ?? "[]") as SessionLog[]).slice(0, 10); } catch { return []; }
}
function loggeSession(s: SessionLog) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify([s, ...leseSessions()].slice(0, 10))); } catch { /* voll */ }
}

/* 🎯 SM-2-Training: erst fällige Wiederholungen, dann neue Wörter bis zum
 * Tagesziel. Richtung wechselt deterministisch (Kurmancî→Deutsch und
 * zurück), bewertet wird wie bei den Lernkarten (Nochmal/Schwer/Gut/Einfach). */

const BEWERTUNGEN: { b: SrsBewertung; label: string; farbe: string }[] = [
  { b: 0, label: "Nochmal", farbe: "#f87171" },
  { b: 1, label: "Schwer", farbe: "#fbbf24" },
  { b: 2, label: "Gut", farbe: "#4ade80" },
  { b: 3, label: "Einfach", farbe: "#34d399" },
];

export function LexisTraining({ startWortId, onFertig }: {
  /** Optional: mit einem bestimmten Wort starten (aus der Wortseite). */
  startWortId?: string | null;
  onFertig: () => void;
}) {
  const [db, update] = useDB();
  // Session-Plan beim Start einfrieren (IDs) — der Store mutiert in place,
  // sonst würde die Warteschlange während der Session springen.
  // null = Vorwahl-Bildschirm (500er #77/#78); mit startWortId direkt los.
  const planeReihe = (limit: number | null, nurFaellige: boolean): string[] => {
    const { neu, wdh } = heutePlan(db);
    const ids = (nurFaellige ? wdh : [...wdh, ...neu]).map((w) => w.id);
    const geordnet = startWortId ? [startWortId, ...ids.filter((id) => id !== startWortId)] : ids;
    return limit ? geordnet.slice(0, limit) : geordnet;
  };
  const [reihe, setReihe] = useState<string[] | null>(() => (startWortId ? planeReihe(null, false) : null));
  const [idx, setIdx] = useState(0);
  const [offen, setOffen] = useState(false);
  const [richtig, setRichtig] = useState(0);
  const [falsche, setFalsche] = useState<string[]>([]); // 500er #79: Fehler-Schleife
  const [richtungOverride, setRichtungOverride] = useState<"cfg" | "ku-de" | "de-ku">("cfg"); // 500er #90
  const [audioFirst, setAudioFirst] = useState(() => { try { return localStorage.getItem(AUDIO_KEY) === "1"; } catch { return false; } }); // 500er #80
  const [gemeldet, setGemeldet] = useState<string[]>([]); // 500er #91
  const [geloggt, setGeloggt] = useState(false); // 500er #96
  const [start, setStart] = useState(() => Date.now()); // LX-079: Sitzungs-Timer
  const [fokus, setFokus] = useState(false); // TL-Feature: ablenkungsfreier Vollbild-Fokus (SM-2 bleibt)
  const dauerMin = () => Math.max(1, Math.round((Date.now() - start) / 60_000));

  const l = db.redOs?.lexis;
  const woerter: LexisWort[] = l?.sprachen[l.aktiv]?.woerter ?? [];
  const gesamtPlan = heutePlan(db);

  // 🎛 Vorwahl: Session-Länge + Nur-Fällige (500er #77/#78)
  if (reihe === null) {
    const faellig = gesamtPlan.wdh.length;
    const gesamt = gesamtPlan.wdh.length + gesamtPlan.neu.length;
    if (!gesamt) {
      return (
        <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
          <p style={{ margin: 0 }}>🎉 Nichts fällig — importiere das Starter-Lexikon oder komm morgen wieder.</p>
        </div>
      );
    }
    // 500er #76: Streak-Ring — heutiges Soll (Tagesziel) vs. verbleibende neue Wörter
    const ziel = l?.tagesziel ?? 10;
    const heuteGemacht = Math.max(0, ziel - gesamtPlan.neu.length);
    const streak = l?.sprachen[l.aktiv]?.streak ?? 0;
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="session-wahl">
        <div style={{ display: "flex", gap: 14, alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
          <GlowRing value={heuteGemacht} max={Math.max(1, ziel)} size={64} color="#f59e0b" label={`${heuteGemacht}/${ziel}`} sub="heute" />
          <div style={{ textAlign: "left" }}>
            <h3 style={{ margin: "0 0 4px" }}>🎯 Wie viel heute?</h3>
            <p style={{ margin: 0, fontSize: 12.5, opacity: 0.7 }}>{gesamt} im Tagesplan · {faellig} Wiederholungen</p>
            {streak > 0 && <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "#fbbf24" }}>🔥 {streak} Tage Serie</p>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {[5, 10, 20].map((n) => (
            <button key={n} className="wow-btn" onClick={() => { setReihe(planeReihe(n, false)); setStart(Date.now()); }}>{n} Wörter</button>
          ))}
          <button className="wow-btn primary" onClick={() => { setReihe(planeReihe(null, false)); setStart(Date.now()); }}>Ganzer Plan ({gesamt})</button>
        </div>
        {faellig > 0 && (
          <button className="wow-chip" style={{ marginTop: 10, cursor: "pointer" }} data-e2e="nur-faellige"
            onClick={() => { setReihe(planeReihe(null, true)); setStart(Date.now()); }}>
            🔁 Nur Wiederholungen ({faellig}) — ohne neue Wörter
          </button>
        )}
        {/* 500er #96: Verlauf der letzten Sessions */}
        {(() => {
          const sessions = leseSessions();
          if (sessions.length === 0) return null;
          return (
            <div style={{ marginTop: 14, fontSize: 11.5, opacity: 0.7 }} data-e2e="session-verlauf">
              <div style={{ opacity: 0.6, marginBottom: 4 }}>📊 Letzte Sessions</div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center" }}>
                {sessions.map((s, i) => (
                  <span key={i} className="wow-chip" title={`${s.geuebt} Wörter · ${s.quote}% gewusst`} style={{ fontSize: 10.5 }}>
                    {s.datum.slice(5)} · {s.quote}%
                  </span>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    );
  }

  const aktuelles = woerter.find((w) => w.id === reihe[idx]);

  if (!reihe.length) {
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
        <p style={{ margin: 0 }}>🎉 Nichts fällig — importiere das Starter-Lexikon oder komm morgen wieder.</p>
      </div>
    );
  }

  if (idx >= reihe.length || !aktuelles) {
    // LX-023: ehrliche Tages-Zusammenfassung nach der letzten Karte
    const morgen = iso(new Date(Date.now() + 86_400_000));
    const morgenFaellig = woerter.filter((w) => w.srsFaellig && w.srsFaellig <= morgen && !reihe.includes(w.id)).length;
    const quote = reihe.length ? Math.round((richtig / reihe.length) * 100) : 0;
    // 500er #96: Session einmalig protokollieren
    if (!geloggt && reihe.length > 0) { loggeSession({ datum: iso(new Date()), geuebt: reihe.length, quote }); setGeloggt(true); }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="abschluss">
        <h3 style={{ margin: 0 }}>✅ Session fertig!</h3>
        <p style={{ margin: "8px 0 0" }}>
          {reihe.length} Wörter geübt · {richtig} gleich gewusst ({quote} %) · ⏱ {dauerMin()} min · +XP gesammelt.
        </p>
        <p style={{ margin: "6px 0 0", fontSize: 12.5, opacity: 0.7 }}>
          {morgenFaellig > 0 ? `⏳ Morgen warten ${morgenFaellig} Wiederholungen.` : "🌤 Für morgen ist nichts vorgemerkt."}
        </p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 12, flexWrap: "wrap" }}>
          {/* 500er #79: falsche Wörter der Session sofort nochmal */}
          {falsche.length > 0 && (
            <button className="wow-btn" data-e2e="fehler-schleife" style={{ fontWeight: 600, borderColor: "#f87171" }}
              onClick={() => { setReihe([...falsche]); setFalsche([]); setIdx(0); setRichtig(0); setOffen(false); setStart(Date.now()); }}>
              🔁 Falsche nochmal ({falsche.length})
            </button>
          )}
          <button onClick={onFertig} style={{ fontWeight: 600 }}>Zurück zur Übersicht</button>
        </div>
      </div>
    );
  }

  // Richtung: 🎛 Lern-Konfiguration entscheidet (gemischt = alternierend);
  // 500er #90: Session-Chip kann sie temporär übersteuern.
  const richtungCfg = richtungOverride === "cfg" ? leseLernConfig(db).richtung : richtungOverride;
  const vorwaerts = richtungCfg === "ku-de" ? true : richtungCfg === "de-ku" ? false : idx % 2 === 0;
  const front = vorwaerts ? aktuelles.wort : aktuelles.uebers;
  const back = vorwaerts ? aktuelles.uebers : aktuelles.wort;

  const antworten = (b: SrsBewertung) => {
    update(wortAntwort(aktuelles.id, b));
    if (b >= 2) setRichtig((r) => r + 1);
    else setFalsche((f) => (f.includes(aktuelles.id) ? f : [...f, aktuelles.id])); // #79
    setOffen(false);
    setIdx((i) => i + 1);
  };

  // 500er #80: beim Aufdecken automatisch das Zielwort sprechen (wenn aktiv)
  const aufdecken = () => {
    const neu = !offen;
    setOffen(neu);
    if (neu && audioFirst) sprich(aktuelles.wort);
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {/* LX-019: Tastatur — Space/Enter deckt auf, 1–4 bewertet (bewusst ohne
       * Dep-Array: Handler sieht so immer den frischen Karten-Zustand). */}
      <TastaturKuerzel offen={offen} aufdecken={aufdecken} antworten={antworten} onEsc={() => setFokus(false)} />
      {/* TL-Feature: ablenkungsfreier Vollbild-Fokus — reuse derselben SM-2-Logik
          (front/back/offen/aufdecken/antworten), nur andere Präsentation. */}
      {fokus && (
        <div data-e2e="lexis-fokus-overlay" role="dialog" aria-label="Fokus-Training"
          style={{ position: "fixed", inset: 0, zIndex: 9999, background: "#0b0d12",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "24px 16px" }}>
          <button onClick={() => setFokus(false)} aria-label="Fokus verlassen (Esc)" data-e2e="lexis-fokus-exit"
            style={{ position: "absolute", top: 16, right: 16, background: "none", border: "1px solid rgba(255,255,255,0.2)", color: "inherit", borderRadius: 10, padding: "6px 12px", cursor: "pointer", fontSize: 13 }}>✕ Esc</button>
          <div style={{ position: "absolute", top: 20, left: 0, right: 0, textAlign: "center", fontSize: 12.5, opacity: 0.7 }}>
            Karte {idx + 1} / {reihe.length} · {vorwaerts ? "Kurmancî → Deutsch" : "Deutsch → Kurmancî"}
          </div>
          <div className="wow-card" onClick={aufdecken}
            style={{ width: "min(640px, 92vw)", minHeight: 220, padding: "32px 28px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", cursor: "pointer" }}>
            <div lang={vorwaerts ? "ku" : "de"} style={{ fontSize: 30, fontWeight: 800 }}>{aktuelles.emoji ? aktuelles.emoji + " " : ""}{front}</div>
            {offen && (
              <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
                <div lang={vorwaerts ? "de" : "ku"} style={{ fontSize: 24, color: "#a78bfa" }}>{back}</div>
                {aktuelles.bsp && <div lang="ku" style={{ fontSize: 14, opacity: 0.7, marginTop: 10, fontStyle: "italic" }}>„{aktuelles.bsp}“</div>}
              </div>
            )}
          </div>
          <div style={{ marginTop: 22, width: "min(640px, 92vw)" }}>
            {!offen ? (
              <button onClick={aufdecken} data-e2e="lexis-fokus-aufdecken" style={{ width: "100%", padding: "14px 0", fontWeight: 700, fontSize: 15 }}>
                Aufdecken <span style={{ opacity: 0.55, fontWeight: 400, fontSize: 12.5 }}>(Leertaste)</span>
              </button>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                {BEWERTUNGEN.map((x, i) => (
                  <button key={x.b} onClick={() => antworten(x.b)} data-e2e="lexis-fokus-bewerte"
                    style={{ padding: "14px 4px", fontWeight: 600, fontSize: 13, borderColor: x.farbe, color: x.farbe }}>
                    <span style={{ opacity: 0.5, fontSize: 11 }}>{i + 1}</span><br />{x.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      <div style={{ fontSize: 12, opacity: 0.65, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span>Karte {idx + 1} / {reihe.length} · {vorwaerts ? "Kurmancî → Deutsch" : "Deutsch → Kurmancî"}</span>
        {/* 500er #90: Richtung direkt in der Session wechseln */}
        <button className="wow-chip" data-e2e="richtung-chip" style={{ fontSize: 11, cursor: "pointer" }}
          title="Lernrichtung dieser Session wechseln"
          onClick={() => setRichtungOverride((r) => (r === "cfg" ? "de-ku" : r === "de-ku" ? "ku-de" : "cfg"))}>
          🔄 {richtungOverride === "cfg" ? "wie eingestellt" : richtungOverride === "de-ku" ? "DE→KU" : "KU→DE"}
        </button>
        <span style={{ opacity: 0.7 }}>⌨️ Space = aufdecken · 1–4 = bewerten</span>
        {/* TL-Feature: ablenkungsfreier Vollbild-Fokus (reuse derselben Logik) */}
        <button className="wow-chip" data-e2e="lexis-fokus-start" style={{ fontSize: 11, cursor: "pointer", borderColor: "#a78bfa", color: "#a78bfa" }}
          title="Ablenkungsfrei im Vollbild — Space aufdecken, 1–4 bewerten, Esc verlassen"
          onClick={() => setFokus(true)}>🎯 Fokus</button>
        {/* 500er #80: Audio-first-Toggle */}
        <button className="wow-chip" data-e2e="audio-first" aria-pressed={audioFirst} style={{ fontSize: 11, cursor: "pointer" }}
          title="Beim Aufdecken automatisch vorlesen"
          onClick={() => { const n = !audioFirst; setAudioFirst(n); try { localStorage.setItem(AUDIO_KEY, n ? "1" : "0"); } catch { /* voll */ } }}>
          {audioFirst ? "🔊 Audio-first AN" : "🔇 Audio-first"}
        </button>
        {/* 500er #93: sanfter Pausen-Hinweis nach 20 min */}
        {Date.now() - start > 20 * 60_000 && <span style={{ color: "#fbbf24" }}>🧘 20 min — kurz strecken?</span>}
      </div>
      <button className="wow-card"
        onClick={aufdecken}
        style={{ padding: 28, textAlign: "center", cursor: "pointer", minHeight: 150 }}>
        <div style={{ fontSize: 26, fontWeight: 700 }}>{aktuelles.emoji ? aktuelles.emoji + " " : ""}{front}</div>
        {offen ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 20, color: "var(--wow-accent, #f59e0b)" }}>{back}</div>
            {aktuelles.bsp && (
              <div style={{ fontSize: 13, opacity: 0.7, marginTop: 8, fontStyle: "italic" }}>
                „{aktuelles.bsp}“ — {aktuelles.bspUebers}
              </div>
            )}
            {aktuelles.aussprache && (
              <div style={{ fontSize: 12, opacity: 0.6, marginTop: 4 }}>🗣 {aktuelles.aussprache}</div>
            )}
          </div>
        ) : (
          <div style={{ fontSize: 12, opacity: 0.5, marginTop: 10 }}>Tippen zum Aufdecken</div>
        )}
      </button>
      {offen && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {BEWERTUNGEN.map((x) => (
            <button key={x.b} onClick={() => antworten(x.b)}
              style={{ padding: "10px 0", fontWeight: 600, borderColor: x.farbe, color: x.farbe }}>
              {x.label}
            </button>
          ))}
        </div>
      )}
      <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
        <SpeakButton text={aktuelles.wort + (offen && aktuelles.bsp ? ". " + aktuelles.bsp : "")} label="Anhören" className="wow-chip" />
        {/* 500er #91: Fehler im Eintrag melden → Notiz mit #lexis-fix */}
        <button className="wow-chip" data-e2e="karte-melden" style={{ fontSize: 11.5, cursor: "pointer" }}
          disabled={gemeldet.includes(aktuelles.id)}
          title="Fehler in diesem Eintrag als Notiz festhalten (#lexis-fix)"
          onClick={() => {
            const { mutator } = neueNotiz(`Lexis-Korrektur: ${aktuelles.wort}`, "inbox",
              `Möglicher Fehler im Wörterbuch-Eintrag:\n\n- Wort: ${aktuelles.wort}\n- Übersetzung: ${aktuelles.uebers}\n${aktuelles.bsp ? `- Beispiel: ${aktuelles.bsp}\n` : ""}\n#lexis-fix`);
            update(mutator);
            setGemeldet((g) => [...g, aktuelles.id]);
          }}>
          {gemeldet.includes(aktuelles.id) ? "✓ gemeldet" : "🚩 Fehler melden"}
        </button>
        <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6 }}>
          Session beenden
        </button>
      </div>
    </div>
  );
}

/** LX-019: globale Tastatur-Kürzel — nur solange das Training gemountet ist,
 * Eingabefelder bleiben unberührt. */
function TastaturKuerzel({ offen, aufdecken, antworten, onEsc }: {
  offen: boolean;
  aufdecken: () => void;
  antworten: (b: SrsBewertung) => void;
  onEsc?: () => void;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "Escape") { onEsc?.(); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); aufdecken(); return; }
      if (offen && ["1", "2", "3", "4"].includes(e.key)) antworten((Number(e.key) - 1) as SrsBewertung);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return null;
}
