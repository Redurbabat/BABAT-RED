import { useEffect, useState } from "react";
import type { LexisWort } from "../../../../database/schema";
import { useDB } from "../../../../hooks/useDB";
import type { SrsBewertung } from "../../lernen/services/LernenService";
import { heutePlan, leseLernConfig, wortAntwort } from "../services/LexisService";
import { verbucheItemAntwort } from "../services/LernItemService";
import { SESSION_MODI, planeZeitSession } from "../services/SessionPlanerService";
import { SpeakButton } from "../../../ai/voice/SpeakButton";
import { iso } from "../../../../utils/date";
import { getNextRecommendedNodes } from "../../lexisgraph/services/LexisGraphService";

/* 🎯 SM-2-Training: erst fällige Wiederholungen, dann neue Wörter bis zum
 * Tagesziel. Richtung wechselt deterministisch (Kurmancî→Deutsch und
 * zurück), bewertet wird wie bei den Lernkarten (Nochmal/Schwer/Gut/Einfach). */

const SESSION_KEY = "redOs.lexisSession";

const BEWERTUNGEN: { b: SrsBewertung; label: string; farbe: string }[] = [
  { b: 0, label: "Nochmal", farbe: "#f87171" },
  { b: 1, label: "Schwer", farbe: "#fbbf24" },
  { b: 2, label: "Gut", farbe: "#4ade80" },
  { b: 3, label: "Einfach", farbe: "#34d399" },
];

export function LexisTraining({ startWortId, onFertig, onZumNetz }: {
  /** Optional: mit einem bestimmten Wort starten (aus der Wortseite). */
  startWortId?: string | null;
  onFertig: () => void;
  /** 500er #88: Sprung ins Lern-Netz („Nächster Baustein") am Session-Ende. */
  onZumNetz?: () => void;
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
  const [start, setStart] = useState(() => Date.now()); // LX-079: Sitzungs-Timer

  // P0.6 (LEXIS-AUFTRAG): unterbrochene Sitzung überlebt Reload/Tab-Wechsel.
  // Nur HEUTIGE Sitzungen derselben Sprache werden angeboten — SRS-Fälligkeiten
  // von gestern gehören in einen frischen Plan.
  const sprache = db.redOs?.lexis?.aktiv ?? "kurmanci";
  useEffect(() => {
    try {
      if (reihe && idx < reihe.length) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ sprache, reihe, idx, richtig, falsche, datum: iso(new Date()) }));
      } else if (reihe && idx >= reihe.length) {
        localStorage.removeItem(SESSION_KEY); // fertig = nichts fortzusetzen
      }
    } catch { /* lokale Bequemlichkeit, kein harter Zustand */ }
  }, [reihe, idx, richtig, falsche, sprache]);
  const gespeicherteSession = (): { reihe: string[]; idx: number; richtig: number; falsche: string[] } | null => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (s.datum !== iso(new Date()) || s.sprache !== sprache) return null;
      if (!Array.isArray(s.reihe) || typeof s.idx !== "number" || s.idx >= s.reihe.length) return null;
      // Nur anbieten, wenn vom Rest mindestens ein Wort noch existiert (Löschungen/Sprachwechsel).
      if (!s.reihe.slice(s.idx).some((id: string) => woerter.some((w) => w.id === id))) return null;
      return { reihe: s.reihe, idx: s.idx, richtig: s.richtig || 0, falsche: Array.isArray(s.falsche) ? s.falsche : [] };
    } catch { return null; }
  };
  const dauerMin = () => Math.max(1, Math.round((Date.now() - start) / 60_000));

  const l = db.redOs?.lexis;
  const woerter: LexisWort[] = l?.sprachen[l.aktiv]?.woerter ?? [];
  const gesamtPlan = heutePlan(db);

  // 🎛 Vorwahl: Session-Länge + Nur-Fällige (500er #77/#78)
  if (reihe === null) {
    const faellig = gesamtPlan.wdh.length;
    const gesamt = gesamtPlan.wdh.length + gesamtPlan.neu.length;
    // P0.6: Fortsetzen kommt VOR dem „Nichts fällig"-Ausstieg — mitten in der
    // Sitzung beantwortete Wörter sind nicht mehr fällig, der Restplan kann
    // also leer sein, obwohl die Sitzung noch offen ist.
    const fortsetzbar = gespeicherteSession();
    const fortsetzenKnopf = fortsetzbar && (
      <button className="wow-btn primary" data-e2e="session-fortsetzen" style={{ marginBottom: 12 }}
        onClick={() => { setReihe(fortsetzbar.reihe); setIdx(fortsetzbar.idx); setRichtig(fortsetzbar.richtig); setFalsche(fortsetzbar.falsche); setStart(Date.now()); }}>
        ▶ Sitzung fortsetzen ({fortsetzbar.idx}/{fortsetzbar.reihe.length} geschafft)
      </button>
    );
    if (!gesamt) {
      return (
        <div className="wow-card" style={{ padding: 20, textAlign: "center" }}>
          {fortsetzenKnopf}
          <p style={{ margin: 0 }}>🎉 Nichts fällig — importiere das Starter-Lexikon oder komm morgen wieder.</p>
        </div>
      );
    }
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="session-wahl">
        {fortsetzenKnopf}
        <h3 style={{ margin: "0 0 4px" }}>🎯 Wie viel Zeit heute?</h3>
        <p style={{ margin: "0 0 12px", fontSize: 12.5, opacity: 0.7 }}>{gesamt} im Tagesplan · davon {faellig} Wiederholungen</p>
        {/* P1 (§8): Rückstandsmodus ehrlich ankündigen statt Riesen-Session */}
        {(() => {
          const probe = planeZeitSession(db, SESSION_MODI[1].minuten);
          return probe.rueckstandsModus ? (
            <p className="wow-card" style={{ padding: "8px 12px", margin: "0 0 12px", fontSize: 12.5 }} data-e2e="rueckstand-hinweis">
              📚 Du hast <strong>{probe.faelligGesamt} Wiederholungen</strong> offen. Jede Sitzung nimmt
              die wichtigsten zuerst — neue Wörter sind vorübergehend reduziert.
            </p>
          ) : null;
        })()}
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          {SESSION_MODI.map((m) => {
            const p = planeZeitSession(db, m.minuten);
            return (
              <button key={m.id} className="wow-btn" disabled={!p.wortIds.length}
                onClick={() => { setReihe(p.wortIds); setStart(Date.now()); }}>
                {m.label} · ~{m.minuten} Min ({p.wortIds.length})
              </button>
            );
          })}
          <button className="wow-btn primary" onClick={() => { setReihe(planeReihe(null, false)); setStart(Date.now()); }}>Ganzer Plan ({gesamt})</button>
        </div>
        {faellig > 0 && (
          <button className="wow-chip" style={{ marginTop: 10, cursor: "pointer" }} data-e2e="nur-faellige"
            onClick={() => { setReihe(planeReihe(null, true)); setStart(Date.now()); }}>
            🔁 Nur Wiederholungen ({faellig}) — ohne neue Wörter
          </button>
        )}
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
        {/* 🕸 500er #88: Nächster Baustein im Lern-Netz — Empfehlung verlinkt */}
        {onZumNetz && (() => {
          const empf = getNextRecommendedNodes(db, 1)[0];
          return empf ? (
            <div style={{ marginTop: 10, fontSize: 12.5 }} data-e2e="netz-empfehlung">
              <button className="wow-chip" onClick={onZumNetz} title="Öffnet das Lern-Netz mit deinem Lernpfad">
                🕸 Nächster Baustein: {empf.node.title}
              </button>
            </div>
          ) : null;
        })()}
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
    // P1: zusätzlich den fertigkeits-spezifischen Lernzustand führen —
    // KU→DE ist Erkennen (recognition), DE→KU aktiver Abruf (recall).
    update(verbucheItemAntwort(
      aktuelles.id,
      vorwaerts ? "recognition" : "recall",
      vorwaerts ? "ziel-basis" : "basis-ziel",
      b, "training",
    ));
    if (b >= 2) setRichtig((r) => r + 1);
    else setFalsche((f) => (f.includes(aktuelles.id) ? f : [...f, aktuelles.id])); // #79
    setOffen(false);
    setIdx((i) => i + 1);
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {/* LX-019: Tastatur — Space/Enter deckt auf, 1–4 bewertet (bewusst ohne
       * Dep-Array: Handler sieht so immer den frischen Karten-Zustand). */}
      <TastaturKuerzel offen={offen} aufdecken={() => setOffen((v) => !v)} antworten={antworten} />
      <div style={{ fontSize: 12, opacity: 0.65, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <span>Karte {idx + 1} / {reihe.length} · {vorwaerts ? "Kurmancî → Deutsch" : "Deutsch → Kurmancî"}</span>
        {/* 500er #90: Richtung direkt in der Session wechseln */}
        <button className="wow-chip" data-e2e="richtung-chip" style={{ fontSize: 11, cursor: "pointer" }}
          title="Lernrichtung dieser Session wechseln"
          onClick={() => setRichtungOverride((r) => (r === "cfg" ? "de-ku" : r === "de-ku" ? "ku-de" : "cfg"))}>
          🔄 {richtungOverride === "cfg" ? "wie eingestellt" : richtungOverride === "de-ku" ? "DE→KU" : "KU→DE"}
        </button>
        <span style={{ opacity: 0.7 }}>⌨️ Space = aufdecken · 1–4 = bewerten</span>
        {/* 500er #93: sanfter Pausen-Hinweis nach 20 min */}
        {Date.now() - start > 20 * 60_000 && <span style={{ color: "var(--red-ink-warn)" }}>🧘 20 min — kurz strecken?</span>}
      </div>
      <button className="wow-card"
        onClick={() => setOffen((v) => !v)}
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
      <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center" }}>
        <SpeakButton text={aktuelles.wort + (offen && aktuelles.bsp ? ". " + aktuelles.bsp : "")} label="Anhören" className="wow-chip" />
        <button onClick={onFertig} style={{ fontSize: 12, opacity: 0.6 }}>
          Session beenden
        </button>
      </div>
    </div>
  );
}

/** LX-019: globale Tastatur-Kürzel — nur solange das Training gemountet ist,
 * Eingabefelder bleiben unberührt. */
function TastaturKuerzel({ offen, aufdecken, antworten }: {
  offen: boolean;
  aufdecken: () => void;
  antworten: (b: SrsBewertung) => void;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); aufdecken(); return; }
      if (offen && ["1", "2", "3", "4"].includes(e.key)) antworten((Number(e.key) - 1) as SrsBewertung);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return null;
}
